import {useVehicleStore} from '../src/store/useVehicleStore';
import {ingestDecoded, resetCanIngest} from '../src/services/canIngest';

describe('canIngest', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    resetCanIngest();
    useVehicleStore.getState().reset();
  });

  afterEach(() => {
    resetCanIngest();
    jest.useRealTimers();
  });

  it('coalesces rapid decoded batches into a single store update', () => {
    const applySpy = jest.spyOn(useVehicleStore.getState(), 'applyCanBatch');

    ingestDecoded({core: {speedKph: 40}, customSignals: {}});
    ingestDecoded({core: {speedKph: 41, uiSpeed: 42}, customSignals: {}});
    ingestDecoded({core: {rearPowerKw: 12}, customSignals: {}});

    expect(applySpy).not.toHaveBeenCalled();

    jest.advanceTimersByTime(66);

    expect(applySpy).toHaveBeenCalledTimes(1);
    expect(applySpy).toHaveBeenCalledWith({
      core: {speedKph: 41, uiSpeed: 42, rearPowerKw: 12},
      customSignals: {},
    });
    expect(useVehicleStore.getState().speedKph).toBe(41);
    expect(useVehicleStore.getState().rearPowerKw).toBe(12);

    applySpy.mockRestore();
  });

  it('clears pending updates on reset', () => {
    ingestDecoded({core: {speedKph: 55}, customSignals: {}});
    resetCanIngest();
    jest.advanceTimersByTime(66);

    expect(useVehicleStore.getState().speedKph).toBe(0);
  });
});