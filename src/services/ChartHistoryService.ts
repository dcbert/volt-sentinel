import {
  CHART_MAX_CAPACITY,
  CHART_MAX_RENDER_POINTS,
  CHART_SAMPLE_MS,
} from '../config/charts';
import type {ChartPoint, ChartSeriesSnapshot, ChartTimeWindowSec} from '../types/charts';
import {decimatePoints} from '../utils/chartPath';
import {
  collectChartSampleValues,
  describeChartSignal,
  getTrackedChartKeys,
} from '../utils/chartSignals';
import {buildCustomSignalIndex} from '../can/signalIndex';
import {useSettingsStore} from '../store/useSettingsStore';
import {useVehicleStore} from '../store/useVehicleStore';

class RingBuffer {
  private readonly timestamps = new Float64Array(CHART_MAX_CAPACITY);
  private readonly values = new Float64Array(CHART_MAX_CAPACITY);
  private head = 0;
  private length = 0;

  push(timestamp: number, value: number) {
    this.timestamps[this.head] = timestamp;
    this.values[this.head] = value;
    this.head = (this.head + 1) % CHART_MAX_CAPACITY;
    this.length = Math.min(this.length + 1, CHART_MAX_CAPACITY);
  }

  readWindow(windowMs: number, now = Date.now()): ChartPoint[] {
    const cutoff = now - windowMs;
    const points: ChartPoint[] = [];

    for (let index = 0; index < this.length; index++) {
      const offset = (this.head - this.length + index + CHART_MAX_CAPACITY) % CHART_MAX_CAPACITY;
      const t = this.timestamps[offset];
      if (t < cutoff) {
        continue;
      }
      points.push({t, v: this.values[offset]});
    }

    return points;
  }

  clear() {
    this.head = 0;
    this.length = 0;
  }
}

class ChartHistoryService {
  private readonly buffers = new Map<string, RingBuffer>();
  private lastSampleAt = 0;

  private getBuffer(key: string): RingBuffer {
    let buffer = this.buffers.get(key);
    if (!buffer) {
      buffer = new RingBuffer();
      this.buffers.set(key, buffer);
    }
    return buffer;
  }

  private getTrackedKeys(): string[] {
    const {chartSlots, customCANMessages} = useSettingsStore.getState();
    const slotKeys = chartSlots
      .filter(slot => slot.visible)
      .map(slot => slot.signalKey);
    const customKeys = buildCustomSignalIndex(customCANMessages).keys;
    return getTrackedChartKeys(slotKeys, customKeys);
  }

  sample(force = false) {
    const now = Date.now();
    if (!force && now - this.lastSampleAt < CHART_SAMPLE_MS) {
      return;
    }
    this.lastSampleAt = now;

    const state = useVehicleStore.getState();
    const {units} = useSettingsStore.getState();
    const values = collectChartSampleValues(state, units, this.getTrackedKeys());

    for (const [key, value] of Object.entries(values)) {
      this.getBuffer(key).push(now, value);
    }
  }

  getSeries(
    signalKey: string,
    windowSec: ChartTimeWindowSec,
    labelOverride?: string,
  ): ChartSeriesSnapshot {
    const {units} = useSettingsStore.getState();
    const meta = describeChartSignal(signalKey, units, labelOverride);
    const rawPoints = this.getBuffer(signalKey).readWindow(windowSec * 1000);
    const points = decimatePoints(rawPoints, CHART_MAX_RENDER_POINTS);

    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    let latest: number | null = null;

    for (const point of rawPoints) {
      min = Math.min(min, point.v);
      max = Math.max(max, point.v);
      latest = point.v;
    }

    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      min = 0;
      max = 1;
    } else if (min === max) {
      min -= 1;
      max += 1;
    }

    return {
      key: signalKey,
      points,
      min,
      max,
      latest,
      unit: meta.unit,
      label: meta.label,
    };
  }

  clear() {
    this.buffers.clear();
    this.lastSampleAt = 0;
  }
}

export const chartHistoryService = new ChartHistoryService();