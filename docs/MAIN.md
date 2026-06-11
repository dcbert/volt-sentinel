# Architecture Overview

High-level system design for VoltSentinel. For full documentation see
**[docs/README.md](./README.md)**.

| Drive | Energy | Charts |
|:-----:|:------:|:------:|
| ![Drive](./images/drive-dashboard-portrait.png) | ![Energy](./images/energy-portrait.png) | ![Charts](./images/charts-portrait.png) |

---

## What VoltSentinel is

A React Native 0.85 + TypeScript mobile app that:

1. Connects to a Panda-compatible Wi-Fi OBD adapter (UDP port 1338)
2. Parses 16-byte Panda frames into CAN messages
3. Decodes a curated core set of Tesla Model 3/Y signals (plus user-imported custom messages)
4. Presents live data across six main areas: Drive, Energy, Charts, Status, Settings, Connect

Signal bit layouts credit **[joshwardell/model3dbc](https://github.com/joshwardell/model3dbc)** (MIT).
See [ATTRIBUTION.md](../ATTRIBUTION.md).

---

## Runtime composition

```
App.tsx
├── SafeAreaProvider + GestureHandlerRootView
├── ToastProvider
└── AppShellContent (after settings hydration)
    ├── useKeepAwake()
    ├── useConnectionFeedback()      # connect/disconnect sounds
    ├── wireLoggingBridge()
    ├── wireChartBridge()
    ├── customCANService.bootstrapFromSettings()
    └── NavigationContainer
        └── AppNavigator (native bottom tabs)
            ├── ConnectionScreen      # hidden when connected
            ├── DashboardScreen
            ├── EnergyScreen
            ├── ChartsScreen
            ├── VehicleStatusScreen
            └── SettingsNavigator
                ├── SettingsScreen
                ├── CustomCANScreen
                └── SignalBrowserScreen
```

---

## Layered architecture

### Transport layer

| Module | Role |
|--------|------|
| `CanService` | UDP client, keepalive `ehllo`, subscribe packet, reconnect |
| `pandaProtocol` | 16-byte frame codec, batch parsing, ACK filter |
| `MockCanService` | Inline `generateMockFrames()` injection at 100 ms |

### Decode layer

| Module | Role |
|--------|------|
| `registry.ts` | `CAN_MESSAGE_REGISTRY` (core) + dynamic custom map |
| `messages/*.ts` | Typed `MessageDefinition` per core CAN ID |
| `genericDecoder.ts` | Numeric decode for imported JSON signals |
| `bitExtractor.ts` | `readBits`, signed conversion, gear/drive parsers |
| `decoder.ts` | `decodeBatch()`, merges core + custom + vehicle profile |
| `vehicleProfile.ts` | VIN mux (`0x405`), car config (`0x7FF`), platform detection |

### State layer

| Store | Pattern |
|-------|---------|
| `useVehicleStore` | Ephemeral live signals + `customSignals` map |
| `useSettingsStore` | Zustand `persist` → AsyncStorage (v5 schema) |
| `useLoggingStore` | Session UI + past session metadata index |
| `useChartStore` | Revision tick for chart components |

### Presentation layer

| Area | Key components |
|------|----------------|
| Gauges | `Speedometer`, `PowerFlowBar`, `BatteryRing` |
| Dashboard | `DashboardCard`, `GenericMetricCard` |
| Charts | `ChartCard`, `LineChart`, `ChartHistoryService` |
| Status | `DenseMetricCell`, `MonitoredSignalRow` |
| Chrome | `ScreenFrame`, `ScreenScrollView`, `LiquidGlassView`, `GridBackground` |

### Side-effect bridges

| Bridge | Trigger |
|--------|---------|
| `loggingBridge` | After each `decodeBatch` when logging enabled |
| `chartBridge` | 500 ms interval while connected → ring buffers |
| `connectionFeedback` | `connectionStatus` transitions → WAV playback |

---

## Settings schema (persisted)

`voltsentinel-settings-v5` in AsyncStorage:

| Key | Type |
|-----|------|
| `units` | `metric` \| `imperial` |
| `accent` | `cyan` \| `blue` \| `violet` \| `green` |
| `connection` | `{host, port}` |
| `mockDataMode` | `off` \| `inline` \| `server` |
| `mockScenario` | `driving` \| `charging` \| `parked` |
| `dashboardCards` | ordered card configs (core + custom-metric) |
| `customCANMessages` | imported message definitions |
| `monitoredSignalKeys` | pinned signal keys for Status tab |
| `chartTimeWindowSec` | 30 \| 60 \| 180 \| 300 |
| `chartSlots` | chart layout config |

Migrations live in `useSettingsStore.ts` (`migrate` function).

---

## Responsive layout

| Screen | Portrait | Landscape |
|--------|----------|-----------|
| Dashboard | Vertical stack | Speedometer left + cards right (`dashboardLayout.ts`) |
| Energy | Stacked | Flow left + stats grid right |
| Charts | Single column scroll | 2-column grid scroll |
| Status | 2-column dense grid | 4-column dense grid |
| Connect | Centered column | Two-column (info + action) |

Safe area: `ScreenFrame` handles top/left/right; scroll content gets bottom
inset from tab bar height via `BottomTabBarHeightContext`.

---

## Key constants

| Constant | Value |
|----------|-------|
| Default adapter | `192.168.4.1:1338` |
| Keepalive string | `ehllo` |
| Panda frame size | 16 bytes |
| Inline mock interval | 100 ms |
| Chart sample rate | 2 Hz |
| Log flush interval | 400 ms |
| Max log sessions | 50 |

---

## Extension points

| Goal | Start here |
|------|------------|
| New core signal | `src/can/messages/`, `registry.ts` — [CAN Signals](./CAN_SIGNALS.md) |
| Runtime signals | JSON import — [Custom CAN](./CUSTOM_CAN.md) |
| New screen/tab | `AppNavigator.tsx`, new screen in `src/screens/` |
| New dashboard card | `dashboardLayout.ts`, `DashboardCard.tsx` |
| Log format / export | `LoggingService.ts`, `loggingFormat.ts` |

---

## Documentation map

| Audience | Start here |
|----------|------------|
| End users | [User Guide](./USER_GUIDE.md) |
| Contributors | [Development Guide](./DEVELOPMENT.md) |
| Hardware setup | [Connection](./CONNECTION.md) |
| Signals & credit | [CAN Signals](./CAN_SIGNALS.md) + [ATTRIBUTION.md](../ATTRIBUTION.md) |

Keep this file aligned with major architectural changes. Update feature-specific
detail in the linked guides first, then adjust this overview.