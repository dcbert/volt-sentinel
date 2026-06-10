import path from 'node:path';
import dgram from 'node:dgram';
import {packPandaAck, packPandaBatch} from '../src/mock/packPandaFrame';
import {loadSessionReplay, type SessionReplayData} from '../src/mock/sessionReplay';
import type {CanFrame} from '../src/types/can';

const HOST = process.env.MOCK_ADAPTER_HOST ?? '0.0.0.0';
const PORT = Number(process.env.MOCK_ADAPTER_PORT ?? 1338);
const REPLAY_FILE =
  process.env.MOCK_REPLAY_FILE ??
  path.join(process.cwd(), 'examples/drive-highland-export.jsonl');
const REPLAY_SPEED = Number(process.env.MOCK_REPLAY_SPEED ?? 1);

interface ClientState {
  address: string;
  port: number;
  subscribed: boolean;
  lastSeen: number;
}

const clients = new Map<string, ClientState>();
const replay: SessionReplayData = loadSessionReplay(REPLAY_FILE);
let batchIndex = 0;
let replayTimer: ReturnType<typeof setTimeout> | null = null;
let batchesSent = 0;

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

function getSubscribedClients(): ClientState[] {
  return [...clients.values()].filter(client => client.subscribed);
}

function sendBatchToClients(frames: CanFrame[]) {
  const payload = packPandaBatch(frames);
  for (const client of getSubscribedClients()) {
    sendToClient(client, payload);
  }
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

function stopReplay() {
  if (replayTimer) {
    clearTimeout(replayTimer);
    replayTimer = null;
  }
}

function scheduleNextBatch() {
  const nextIndex = (batchIndex + 1) % replay.batches.length;
  const nextBatch = replay.batches[nextIndex];
  const delayMs = Math.max(
    0,
    Math.round(nextBatch.delaySincePrevMs / REPLAY_SPEED),
  );

  replayTimer = setTimeout(() => {
    tickReplay();
  }, delayMs);
}

function tickReplay() {
  if (getSubscribedClients().length === 0) {
    stopReplay();
    return;
  }

  const batch = replay.batches[batchIndex];
  sendBatchToClients(batch.frames);
  batchesSent += 1;

  if (batchIndex === replay.batches.length - 1) {
    console.log(
      `[mock-adapter] replay loop complete (${replay.totalBatches} batches, ${replay.durationSec.toFixed(1)}s) — restarting`,
    );
  } else if (batchesSent % 500 === 0) {
    const progress =
      ((batchIndex + 1) / replay.batches.length) * 100;
    console.log(
      `[mock-adapter] replay ${progress.toFixed(0)}% — batch ${batchIndex + 1}/${replay.batches.length} (${batch.frames.length} frames)`,
    );
  }

  batchIndex = (batchIndex + 1) % replay.batches.length;
  scheduleNextBatch();
}

function startReplay() {
  stopReplay();
  batchIndex = 0;
  batchesSent = 0;
  tickReplay();
}

function ensureReplayRunning() {
  if (replayTimer || getSubscribedClients().length === 0) {
    return;
  }
  startReplay();
}

socket.on('message', (message, remote) => {
  const client = upsertClient(remote.address, remote.port);

  if (isKeepAlive(message)) {
    console.log(`[mock-adapter] keepalive from ${client.address}:${client.port}`);
    sendToClient(client, packPandaAck());
    ensureReplayRunning();
    return;
  }

  if (isSubscribe(message)) {
    client.subscribed = true;
    console.log(
      `[mock-adapter] subscribed ${client.address}:${client.port} (${message.length} bytes)`,
    );
    ensureReplayRunning();
  }
});

socket.on('listening', () => {
  const address = socket.address();
  const vehicle = replay.vehicleInfo;
  console.log('');
  console.log('  S3XY Commander Mock Adapter (Session Replay)');
  console.log('  --------------------------------------------');
  console.log(`  Listening on ${address.address}:${address.port}/udp`);
  console.log(`  Replay file: ${replay.sourcePath}`);
  console.log(
    `  Session: ${replay.totalRawFrames} frames, ${replay.totalBatches} batches, ${replay.durationSec.toFixed(1)}s`,
  );
  if (vehicle) {
    console.log(
      `  Vehicle: gear=${vehicle.gear ?? '?'} drive=${vehicle.driveState ?? '?'} odometer=${vehicle.odometerStart ?? '?'}`,
    );
  }
  console.log(`  Replay speed: ${REPLAY_SPEED}x`);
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
  const cutoff = Date.now() - 30_000;
  for (const [key, client] of clients.entries()) {
    if (client.lastSeen < cutoff) {
      clients.delete(key);
    }
  }

  if (getSubscribedClients().length === 0) {
    stopReplay();
  }
}, 10_000);

process.on('SIGINT', () => {
  console.log('\n[mock-adapter] shutting down');
  stopReplay();
  socket.close(() => process.exit(0));
});