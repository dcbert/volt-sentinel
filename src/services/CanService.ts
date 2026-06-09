import dgram from 'react-native-udp';
import type { CanFrame, ConnectionStatus } from '../types/can';
import {canDecoder} from '../can/decoder';
import {getAllSubscribeIds} from '../can/registry';
import {
  buildKeepAlivePacket,
  buildSubscribePacket,
  isPandaAck,
  parsePandaPacket,
} from './pandaProtocol';
import {notifyCanData} from './loggingBridge';
import {useVehicleStore} from '../store/useVehicleStore';

type StatusListener = (status: ConnectionStatus) => void;

const KEEPALIVE_MS = 1000;
const TIMEOUT_MS = 5000;

class CanService {
  private socket: ReturnType<typeof dgram.createSocket> | null = null;
  private host = '192.168.4.1';
  private port = 1338;
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;
  private status: ConnectionStatus = 'disconnected';
  private listeners = new Set<StatusListener>();
  private lastReceivedAt: number | null = null;
  private subscribed = false;

  configure(host: string, port: number) {
    this.host = host;
    this.port = port;
  }

  onStatusChange(listener: StatusListener) {
    this.listeners.add(listener);
    listener(this.status);
    return () => this.listeners.delete(listener);
  }

  private setStatus(status: ConnectionStatus) {
    this.status = status;
    useVehicleStore.getState().setConnectionStatus(status);
    for (const listener of this.listeners) {
      listener(status);
    }
  }

  async connect(): Promise<void> {
    this.disconnect();
    this.setStatus('connecting');
    this.subscribed = false;
    this.lastReceivedAt = null;

    return new Promise((resolve, reject) => {
      try {
        this.socket = dgram.createSocket({type: 'udp4'});

        this.socket.on('message', (msg: Uint8Array) => {
          this.handlePacket(msg);
        });

        this.socket.on('error', (error: Error) => {
          console.warn('CAN socket error', error);
          this.setStatus('reconnecting');
        });

        this.socket.bind(() => {
          this.sendKeepAlive();
          this.keepAliveTimer = setInterval(() => {
            this.sendKeepAlive();
            this.checkTimeout();
          }, KEEPALIVE_MS);

          const timeout = setTimeout(() => {
            if (this.status === 'connecting') {
              reject(new Error('Connection timed out'));
              this.setStatus('disconnected');
            }
          }, TIMEOUT_MS);

          const unsubscribe = this.onStatusChange(next => {
            if (next === 'connected') {
              clearTimeout(timeout);
              unsubscribe();
              resolve();
            }
          });
        });
      } catch (error) {
        this.setStatus('disconnected');
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
    if (this.socket) {
      try {
        this.socket.close();
      } catch {
        // ignore close errors
      }
      this.socket = null;
    }
    this.subscribed = false;
    this.setStatus('disconnected');
  }

  private sendKeepAlive() {
    if (!this.socket) {
      return;
    }
    const packet = buildKeepAlivePacket();
    this.socket.send(
      packet,
      0,
      packet.length,
      this.port,
      this.host,
      () => undefined,
    );
  }

  private subscribe() {
    if (!this.socket || this.subscribed) {
      return;
    }
    const packets = buildSubscribePacket(getAllSubscribeIds());
    for (const packet of packets) {
      this.socket.send(
        packet,
        0,
        packet.length,
        this.port,
        this.host,
        () => undefined,
      );
    }
    this.subscribed = true;
  }

  private checkTimeout() {
    if (!this.lastReceivedAt) {
      return;
    }
    if (Date.now() - this.lastReceivedAt > TIMEOUT_MS) {
      this.setStatus('reconnecting');
      this.subscribed = false;
      this.sendKeepAlive();
    }
  }

  private handlePacket(buffer: Uint8Array) {
    this.lastReceivedAt = Date.now();
    const frames = parsePandaPacket(buffer);

    for (const frame of frames) {
      if (isPandaAck(frame)) {
        this.subscribe();
        continue;
      }
    }

    if (frames.length > 0) {
      if (this.status !== 'connected') {
        this.setStatus('connected');
      }
      const decoded = canDecoder.decodeBatch(frames);
      const {core, customSignals} = decoded;
      if (Object.keys(core).length > 0) {
        useVehicleStore.getState().updateSignals(core);
      }
      if (Object.keys(customSignals).length > 0) {
        useVehicleStore.getState().updateCustomSignals(customSignals);
      }
      notifyCanData(frames, decoded);
    }
  }

  injectFrames(frames: CanFrame[]) {
    const decoded = canDecoder.decodeBatch(frames);
    const {core, customSignals} = decoded;
    if (Object.keys(core).length > 0) {
      useVehicleStore.getState().updateSignals(core);
    }
    if (Object.keys(customSignals).length > 0) {
      useVehicleStore.getState().updateCustomSignals(customSignals);
    }
    notifyCanData(frames, decoded);
    this.setStatus('connected');
  }

  resubscribe() {
    this.subscribed = false;
    this.subscribe();
  }
}

export const canService = new CanService();