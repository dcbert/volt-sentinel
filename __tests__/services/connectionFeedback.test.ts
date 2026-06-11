import {
  handleConnectionStatusChange,
  resetConnectionFeedbackState,
} from '../../src/services/connectionFeedback';

jest.mock('react-native-sound-player', () => ({
  __esModule: true,
  default: {
    playSoundFile: jest.fn(),
  },
}));

import SoundPlayer from 'react-native-sound-player';

const playSoundFile = SoundPlayer.playSoundFile as jest.Mock;

describe('connectionFeedback', () => {
  beforeEach(() => {
    playSoundFile.mockClear();
    resetConnectionFeedbackState();
  });

  it('does not play sounds on the initial status snapshot', () => {
    handleConnectionStatusChange('disconnected');
    expect(playSoundFile).not.toHaveBeenCalled();
  });

  it('plays connect sound when status becomes connected', () => {
    handleConnectionStatusChange('disconnected');
    handleConnectionStatusChange('connecting');
    handleConnectionStatusChange('connected');

    expect(playSoundFile).toHaveBeenCalledWith('connected', 'wav');
    expect(playSoundFile).toHaveBeenCalledTimes(1);
  });

  it('plays disconnect sound when an active session drops', () => {
    handleConnectionStatusChange('disconnected');
    handleConnectionStatusChange('connected');
    handleConnectionStatusChange('disconnected');

    expect(playSoundFile).toHaveBeenLastCalledWith('disconnected', 'wav');
    expect(playSoundFile).toHaveBeenCalledTimes(2);
  });

  it('plays disconnect sound when connection attempt fails', () => {
    handleConnectionStatusChange('disconnected');
    handleConnectionStatusChange('connecting');
    handleConnectionStatusChange('disconnected');

    expect(playSoundFile).toHaveBeenCalledWith('disconnected', 'wav');
    expect(playSoundFile).toHaveBeenCalledTimes(1);
  });
});