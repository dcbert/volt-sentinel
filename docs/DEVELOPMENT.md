# Development Guide

Setup, architecture, testing, and extension points for contributors.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 22+ |
| npm | 9+ |
| Xcode + CocoaPods | iOS builds |
| Android Studio + SDK | Android builds |
| Ruby + Bundler | `pod install` via Gemfile |

Optional:

- Python 3 + `cantools` — DBC → JSON conversion (`scripts/dbc-converter.py`)
- Panda / S3XY Commander — live hardware testing

---

## Clone and run

```bash
git clone https://github.com/dcbert/volt-sentinel.git
cd volt-sentinel
npm install

# iOS (first time or after native dep changes)
cd ios && bundle exec pod install && cd ..

# Start Metro
npm start

# Run (separate terminal)
npm run ios
# or
npm run android
```

Default dev experience uses **inline mock** — no adapter required.

![Drive dashboard screenshot](./images/drive-dashboard-portrait.png)

Copy environment template:

```bash
cp .env.example .env   # optional mock server overrides
```

---

## NPM scripts

| Script | Description |
|--------|-------------|
| `npm start` | Metro bundler |
| `npm run ios` | iOS simulator |
| `npm run android` | Android emulator |
| `npm run ios:release` | iOS release build |
| `npm test` | Jest test suite |
| `npm run lint` | ESLint |
| `npm run mock:adapter` | Standalone Panda UDP mock server |
| `npm run generate:mock-replay` | Regenerate `examples/mock-drive-session.jsonl` |

Mock server env vars: see [Connection & Hardware](./CONNECTION.md).

---

## Project structure

```
volt-sentinel/
├── App.tsx                 # Root shell, bridge wiring, keep-awake
├── src/
│   ├── can/                # Decoder registry, messages, bit extraction
│   ├── components/         # UI (gauges, charts, can, logging, ui)
│   ├── config/             # Dashboard, charts, logging defaults
│   ├── hooks/              # Orientation, padding, keep-awake, feedback
│   ├── mock/               # Simulator, session replay, frame encoding
│   ├── navigation/         # Tab + settings stack navigators
│   ├── screens/            # Top-level screens
│   ├── services/           # CAN, logging, custom CAN, chart bridge
│   ├── store/              # Zustand (vehicle, settings, logging, charts)
│   ├── theme/              # Colors, typography, spacing, accents
│   ├── types/              # Shared TypeScript types
│   └── utils/              # Chart paths, layout, file helpers
├── scripts/                # Mock server, DBC converter, log converter
├── examples/               # DBC, synthetic replay, sample JSON packs
├── docs/                   # Documentation (you are here)
└── __tests__/              # Jest specs
```

---

## Data flow

```
                    ┌─────────────────┐
                    │  Connection     │
                    │  Live / Mock    │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   CanService    │
                    │  pandaProtocol  │
                    └────────┬────────┘
                             │ CanFrame[]
                    ┌────────▼────────┐
                    │   CanDecoder    │
                    │  core + custom  │
                    └────────┬────────┘
                             │ VehicleSignalUpdate
              ┌──────────────┼──────────────┐
              │              │              │
     ┌────────▼────┐  ┌──────▼──────┐ ┌─────▼─────┐
     │ VehicleStore│  │loggingBridge│ │chartBridge│
     └────────────┬┘  └──────┬──────┘ └─────┬─────┘
                  │         │              │
           ┌──────▼─────────▼──────────────▼──────┐
           │  Screens (Dashboard, Charts, …)     │
           └─────────────────────────────────────┘
```

### Key services

| File | Responsibility |
|------|----------------|
| `CanService.ts` | UDP socket, keepalive, subscribe, reconnect |
| `pandaProtocol.ts` | Frame parse/pack, ACK detection |
| `MockCanService.ts` | Inline simulator injection |
| `decoder.ts` | Batch decode, vehicle profile merge |
| `registry.ts` | Core + dynamic custom message maps |
| `ChartHistoryService.ts` | Ring-buffer time series |
| `LoggingService.ts` | Session JSONL write + export |
| `CustomCANService.ts` | Import/export, dynamic registration |

### State (Zustand)

| Store | Persists | Contents |
|-------|----------|----------|
| `useVehicleStore` | No | Live signal values, connection status |
| `useSettingsStore` | Yes (v5) | Units, theme, connection, dashboard, charts, custom CAN |
| `useLoggingStore` | Partial | Active session UI, past session index |
| `useChartStore` | No | Revision counter for chart redraw |

Settings hydration gate: `App.tsx` waits for `hydrated` before mounting navigation.

---

## UI conventions

- Wrap surfaces in `LiquidGlassView` (`@callstack/liquid-glass`)
- Use `ScreenFrame` + `ScreenScrollView` for scrollable pages
- `useScreenPadding` / `useScrollBottomInset` for tab bar + safe area
- `useOrientation` for landscape layout splits
- Accent via `useTheme()` — never hardcode cyan except defaults in config

---

## Testing

```bash
npm test
npm test -- --testPathPattern=canDecoder
```

### Coverage areas

| Area | Test files |
|------|------------|
| CAN decode | `canDecoder.test.ts`, `highlandRegistry.test.ts` |
| Custom schema | `customMessageSchema.test.ts` |
| Generic decoder | `genericDecoder.test.ts` |
| Panda protocol | `mockSimulator.test.ts`, `sessionReplay.test.ts` |
| Charts | `chartPath.test.ts`, `chartSignals.test.ts` |
| Logging | `LoggingService.test.ts` |
| Stores | `monitoredSignals.test.ts`, `useVehicleStore.customSignals.test.ts` |

### Writing decoder tests

```typescript
const result = canDecoder.decodeFrame({
  busId: 0,
  id: 0x257,
  data: Uint8Array.from([/* bytes */]),
  timestamp: Date.now(),
});
expect(result?.speedKph).toBeCloseTo(60, 1);
```

Use hex fixtures traced to [model3dbc](https://github.com/joshwardell/model3dbc) and
cite the message in the test name or comment.

---

## Adding features (checklist)

### New core CAN message
→ [CAN Signals](./CAN_SIGNALS.md#adding-a-new-core-message-code-change)

### New dashboard card
1. `src/config/dashboardLayout.ts` — id, label, default config
2. `src/components/dashboard/DashboardCard.tsx` — render branch
3. Optional: vehicle store fields

### New chartable signal
1. Ensure value exists on `useVehicleStore` or add virtual resolver in `chartSignals.ts`
2. Add to `DEFAULT_CHARTABLE_CORE_KEYS` if it should appear in picker by default

### Native changes
After adding native dependencies:

```bash
cd ios && bundle exec pod install && cd ..
npm run ios   # full rebuild
```

Orientation, sounds, and keep-awake require native rebuild — JS-only changes hot-reload.

---

## Code quality

```bash
npm run lint
```

- TypeScript strict mode via `@react-native/typescript-config`
- Prettier config in `.prettierrc.js`
- Prefer focused PRs — one feature or fix per branch

---

## What not to commit

- Real session logs (`.jsonl` with VIN/odometer/GPS)
- `.env` with secrets
- `node_modules/`, `ios/Pods/`, `ios/build/`, `scripts/venv/`
- Release keystores (`.jks`, `.p12`)

Full list: `.gitignore`, [SECURITY.md](../SECURITY.md)

---

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md). Signal PRs must cite
[joshwardell/model3dbc](https://github.com/joshwardell/model3dbc) or another
authoritative community source.

---

## Related

- [Architecture Overview](./MAIN.md)
- [Documentation index](./README.md)
- [User Guide](./USER_GUIDE.md)