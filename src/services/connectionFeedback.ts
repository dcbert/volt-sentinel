import SoundPlayer from 'react-native-sound-player';
import type {ConnectionStatus} from '../types/can';

const CONNECT_SOUND = 'connected';
const DISCONNECT_SOUND = 'disconnected';
const SOUND_EXT = 'wav';

let previousStatus: ConnectionStatus | null = null;

function playSound(name: string) {
  try {
    SoundPlayer.playSoundFile(name, SOUND_EXT);
  } catch (error) {
    console.warn(`Failed to play ${name} sound`, error);
  }
}

function shouldPlayConnectSound(
  next: ConnectionStatus,
  previous: ConnectionStatus,
): boolean {
  return next === 'connected' && previous !== 'connected';
}

function shouldPlayDisconnectSound(
  next: ConnectionStatus,
  previous: ConnectionStatus,
): boolean {
  return (
    next === 'disconnected' &&
    (previous === 'connected' ||
      previous === 'reconnecting' ||
      previous === 'connecting')
  );
}

export function handleConnectionStatusChange(status: ConnectionStatus) {
  if (previousStatus === null) {
    previousStatus = status;
    return;
  }

  if (previousStatus === status) {
    return;
  }

  if (shouldPlayConnectSound(status, previousStatus)) {
    playSound(CONNECT_SOUND);
  } else if (shouldPlayDisconnectSound(status, previousStatus)) {
    playSound(DISCONNECT_SOUND);
  }

  previousStatus = status;
}

export function resetConnectionFeedbackState() {
  previousStatus = null;
}