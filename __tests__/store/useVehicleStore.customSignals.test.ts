import {useVehicleStore} from '../../src/store/useVehicleStore';

describe('useVehicleStore custom signals', () => {
  beforeEach(() => {
    useVehicleStore.getState().reset();
  });

  it('merges custom signal updates with timestamps', () => {
    const before = Date.now();
    useVehicleStore.getState().updateCustomSignals({
      TestMessage_speed: {
        value: 42,
        unit: 'km/h',
        messageId: 0x901,
        messageName: 'TestMessage',
      },
    });

    const state = useVehicleStore.getState();
    expect(state.customSignals.TestMessage_speed.value).toBe(42);
    expect(state.customSignals.TestMessage_speed.unit).toBe('km/h');
    expect(state.customSignals.TestMessage_speed.lastUpdate).toBeGreaterThanOrEqual(
      before,
    );
    expect(state.lastUpdate).not.toBeNull();
  });

  it('does not interfere with core signal updates', () => {
    useVehicleStore.getState().updateSignals({speedKph: 88});
    useVehicleStore.getState().updateCustomSignals({
      TestMessage_speed: {
        value: 42,
        messageId: 0x901,
        messageName: 'TestMessage',
      },
    });

    const state = useVehicleStore.getState();
    expect(state.speedKph).toBe(88);
    expect(state.customSignals.TestMessage_speed.value).toBe(42);
  });
});