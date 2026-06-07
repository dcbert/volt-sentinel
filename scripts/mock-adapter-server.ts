import dgram from 'node:dgram';
import {packPandaAck, packPandaBatch} from '../src/mock/packPandaFrame';
import {
  generateMockFrames,
  type MockScenario,
} from '../src/mock/vehicleSimulator';

const HOST = process.env.MOCK_ADAPTER_HOST ?? '0.0.0.0';
const PORT = Number(process.env.MOCK_ADAPTER_PORT ?? 1338);
const STREAM_INTERVAL_MS = Number(process.env.MOCK_ADAPTER_INTERVAL_MS ?? 100);
const DEFAULT_SCENARIO = (process.env.MOCK_SCENARIO ?? 'driving') as MockScenario;

interface ClientState {
  address: string;
  port: number;
  subscribed: boolean;
  lastSeen: number;
}

const clients = new Map<string, ClientState>();
let tick = 0;

const socket = dgram.createSocket('udp4');

function clientKey(address: string, port: number): string {
  return `${address}:${port}`;
}

function sendToClient(client: ClientState, payload: Uint8Array) {
  socket.send(payload, client.port, client.address, error => {
    if (error) {
      console.error(`Send error to ${client.address}:${client.port}`, error);
    }
  });
}

function isKeepAlive(message: Buffer): boolean {
  return message.toString('utf8') === 'ehllo';
}

function isSubscribe(message: Buffer): boolean {
  return message.length > 0 && message[0] === 0x0f;
}

function upsertClient(address: string, port: number): ClientState {
  const key = clientKey(address, port);
  const existing = clients.get(key);
  if (existing) {
    existing.lastSeen = Date.now();
    return existing;
  }

  const created: ClientState = {
    address,
    port,
    subscribed: false,
    lastSeen: Date.now(),
  };
  clients.set(key, created);
  return created;
}

socket.on('message', (message, remote) => {
  const client = upsertClient(remote.address, remote.port);

  if (isKeepAlive(message)) {
    console.log(`[mock-adapter] keepalive from ${client.address}:${client.port}`);
    sendToClient(client, packPandaAck());
    return;
  }

  if (isSubscribe(message)) {
    client.subscribed = true;
    console.log(
      `[mock-adapter] subscribed ${client.address}:${client.port} (${message.length} bytes)`,
    );
  }
});

socket.on('listening', () => {
  const address = socket.address();
  console.log('');
  console.log('  S3XY Commander Mock Adapter');
  console.log('  ---------------------------');
  console.log(`  Listening on ${address.address}:${address.port}/udp`);
  console.log(`  Scenario: ${DEFAULT_SCENARIO}`);
  console.log(`  Stream interval: ${STREAM_INTERVAL_MS}ms`);
  console.log('');
  console.log('  Point the app to:');
  console.log(`    iOS simulator:     127.0.0.1:${PORT}`);
  console.log(`    Android emulator:  10.0.2.2:${PORT}`);
  console.log(`    Physical device:   <your-lan-ip>:${PORT}`);
  console.log('');
});

socket.on('error', error => {
  console.error('[mock-adapter] socket error', error);
  process.exit(1);
});

socket.bind(PORT, HOST);

setInterval(() => {
  tick += 1;
  const activeClients = [...clients.values()].filter(client => client.subscribed);
  if (activeClients.length === 0) {
    return;
  }

  const frames = generateMockFrames(tick, DEFAULT_SCENARIO);
  const payload = packPandaBatch(frames);

  for (const client of activeClients) {
    sendToClient(client, payload);
  }

  if (tick % 50 === 0) {
    console.log(
      `[mock-adapter] tick=${tick} clients=${activeClients.length} frames=${frames.length}`,
    );
  }
}, STREAM_INTERVAL_MS);

setInterval(() => {
  const cutoff = Date.now() - 30_000;
  for (const [key, client] of clients.entries()) {
    if (client.lastSeen < cutoff) {
      clients.delete(key);
    }
  }
}, 10_000);

process.on('SIGINT', () => {
  console.log('\n[mock-adapter] shutting down');
  socket.close(() => process.exit(0));
});