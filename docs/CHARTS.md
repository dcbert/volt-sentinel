# Live Charts

Time-series visualization for any decoded CAN signal.

---

## Overview

The **Charts** tab shows scrolling line charts fed from a ring-buffer history
service. Data is sampled at **2 Hz** while connected — enough for smooth trends
without overloading the JS thread or GPU.

Charts use `react-native-svg` paths (no WebView) with gradient fills under each
line. Layout persists across launches.

![Charts screen — live trends with 3m window](./images/charts-portrait.png)

---

## Default layout

Four slots out of the box:

| Slot | Signal | Color |
|------|--------|-------|
| 1 | Total Power (kW) | Orange |
| 2 | State of Charge (%) | Green |
| 3 | Speed | Cyan |
| 4 | Battery Temp (°C) | Violet |

---

## Time windows

| Setting | Buffer duration | Max samples (2 Hz) |
|---------|-----------------|-------------------|
| 30s | 30 seconds | 60 |
| **1m** (default) | 60 seconds | 120 |
| 3m | 3 minutes | 360 (capped) |
| 5m | 5 minutes | 600 (capped) |

Change window with the chips at the top of the Charts screen. The history service
re-slices existing buffer data when the window changes.

---

## Personalization

### Change a chart's signal

Tap any chart card → pick a new signal from the searchable list (core + custom).

### Add a chart

Tap **Add chart** → select signal. New slots append to the layout.

### Reset

**Reset layout** restores the default four charts.

### Colors

Each slot has a fixed accent color from the chart palette. Colors persist per
slot in settings.

---

## Available signals

All **core signals** plus **custom imported signals** and virtual keys:

- `totalPowerKw` — rear + front power
- `speed` — respects metric/imperial setting

Full list of chartable core keys: `DEFAULT_CHARTABLE_CORE_KEYS` in
`src/config/charts.ts`.

---

## Layout behavior

### Portrait

Charts stack vertically in a scroll view. Full width, comfortable chart height
(~148 px plot area per card).

### Landscape

Two-column grid with explicit column widths. Scroll vertically to see more than
four charts. Compact card styling (~118 px plot).

---

## Lifecycle

| Event | Behavior |
|-------|----------|
| Connect | `chartBridge` starts 500 ms sampling interval |
| Streaming | Ring buffers append per signal key |
| Disconnect | Buffers cleared, charts show empty/waiting |
| Reconnect | Fresh history from new session |

History is **not** persisted to disk — only layout and window settings are.
Use **CAN logging** for full session recording.

---

## Performance design

| Technique | Purpose |
|-----------|---------|
| `Float64Array` ring buffers | O(1) append, no GC churn |
| 2 Hz sampling | Decouple from 100+ Hz CAN rate |
| Max 120 render points | SVG path simplified for display |
| Revision counter store | Charts re-render only on buffer tick |
| `React.memo` on chart components | Avoid redundant draws |

Implementation:

- `src/services/ChartHistoryService.ts` — buffers
- `src/services/chartBridge.ts` — sampling bridge
- `src/store/useChartStore.ts` — revision bump
- `src/components/charts/LineChart.tsx` — SVG renderer
- `src/utils/chartPath.ts` — path building (tested)

---

## Settings persistence

Stored in `useSettingsStore` (AsyncStorage, schema v5):

- `chartTimeWindowSec` — 30 | 60 | 180 | 300
- `chartSlots` — array of `{id, signalKey, visible, order, color, labelOverride?}`

---

## Related

- [User Guide](./USER_GUIDE.md)
- [CAN Signals](./CAN_SIGNALS.md)
- [Development Guide](./DEVELOPMENT.md)