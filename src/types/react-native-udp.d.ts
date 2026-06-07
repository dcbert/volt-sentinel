declare module 'react-native-udp' {
  import {EventEmitter} from 'events';

  interface UdpSocket extends EventEmitter {
    bind(callback?: () => void): void;
    bind(port: number, callback?: () => void): void;
    bind(port: number, address: string, callback?: () => void): void;
    send(
      buffer: Uint8Array,
      offset: number,
      length: number,
      port: number,
      address: string,
      callback?: (error?: Error) => void,
    ): void;
    close(): void;
    on(event: 'message', listener: (msg: Buffer) => void): this;
    on(event: 'error', listener: (error: Error) => void): this;
  }

  function createSocket(options: {type: 'udp4' | 'udp6'}): UdpSocket;

  export default {createSocket};
}