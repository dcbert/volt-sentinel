import {CHART_SAMPLE_MS} from '../config/charts';
import {chartHistoryService} from './ChartHistoryService';
import {useChartStore} from '../store/useChartStore';
import {useVehicleStore} from '../store/useVehicleStore';

let sampleTimer: ReturnType<typeof setInterval> | null = null;
let unsubscribeStatus: (() => void) | null = null;

export function wireChartBridge() {
  if (sampleTimer) {
    return;
  }

  sampleTimer = setInterval(() => {
    if (useVehicleStore.getState().connectionStatus !== 'connected') {
      return;
    }

    chartHistoryService.sample(true);
    useChartStore.getState().bumpRevision();
  }, CHART_SAMPLE_MS);

  unsubscribeStatus = useVehicleStore.subscribe(state => {
    if (state.connectionStatus === 'disconnected') {
      chartHistoryService.clear();
      useChartStore.getState().bumpRevision();
    }
  });
}

export function teardownChartBridge() {
  if (sampleTimer) {
    clearInterval(sampleTimer);
    sampleTimer = null;
  }
  unsubscribeStatus?.();
  unsubscribeStatus = null;
}