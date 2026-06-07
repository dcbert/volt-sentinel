import type { CanFrame } from '../types/can';
import {generateMockFrames} from '../mock/vehicleSimulator';
import type {MockScenario} from '../types/settings';
import {canService} from './CanService';

const MOCK_INTERVAL_MS = 100;

class MockCanService {
  private timer: ReturnType<typeof setInterval> | null = null;
  private tick = 0;
  private scenario: MockScenario = 'driving';

  start(scenario: MockScenario = 'driving') {
    this.scenario = scenario;
    this.stop();
    this.tick = 0;
    this.timer = setInterval(() => this.emitMockFrames(), MOCK_INTERVAL_MS);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  setScenario(scenario: MockScenario) {
    this.scenario = scenario;
  }

  emitOnce(): CanFrame[] {
    this.tick += 1;
    const frames = generateMockFrames(this.tick, this.scenario);
    canService.injectFrames(frames);
    return frames;
  }

  private emitMockFrames() {
    this.emitOnce();
  }
}

export const mockCanService = new MockCanService();