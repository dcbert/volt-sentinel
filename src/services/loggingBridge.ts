import type {DecodeBatchResult} from '../can/decoder';
import {loggingService} from './LoggingService';
import {useLoggingStore} from '../store/useLoggingStore';
import type {CanFrame} from '../types/can';

let wired = false;

export function wireLoggingBridge(
  onError?: (message: string) => void,
): void {
  if (wired) {
    return;
  }
  wired = true;

  loggingService.setStatsListener(stats => {
    useLoggingStore.getState().updateLiveStats(stats);
  });

  loggingService.setErrorListener(message => {
    const store = useLoggingStore.getState();
    if (store.isLogging && !store.isPaused) {
      store.pauseSession();
    }
    onError?.(message);
    console.warn(message);
  });
}

export function notifyCanData(
  frames: CanFrame[],
  decoded: DecodeBatchResult,
): void {
  const {isLogging, isPaused} = useLoggingStore.getState();
  if (!isLogging || isPaused) {
    return;
  }
  loggingService.onCanData(frames, decoded);
}