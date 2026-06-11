# VoltSentinel

**A beautiful, real-time Tesla CAN bus monitor for Model 3 & Model Y.**

Premium Liquid Glass UI · Live Panda UDP (S3XY Commander compatible) · Live charts · CAN logging · Custom signal packs · First-class mock tooling

![React Native](https://img.shields.io/badge/React%20Native-0.85-black?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green)
![CI](https://github.com/dcbert/volt-sentinel/actions/workflows/ci.yml/badge.svg)
![Android](https://github.com/dcbert/volt-sentinel/actions/workflows/android.yml/badge.svg)
![iOS](https://github.com/dcbert/volt-sentinel/actions/workflows/ios.yml/badge.svg)
![iOS](https://img.shields.io/badge/iOS-18%2B-lightgrey)
![Android](https://img.shields.io/badge/Android-14%2B-green)

---

## What it does

VoltSentinel connects to your car through a **Panda-compatible Wi-Fi OBD adapter**
(like S3XY Commander), decodes Tesla CAN messages in real time, and shows them in
a dashboard built for in-car use — portrait or landscape, with the screen kept
awake and subtle connect/disconnect audio feedback.

No adapter? The **mock system** delivers realistic driving, charging, and parked
data in seconds for development and demos.

> **Disclaimer:** VoltSentinel is not affiliated with Tesla, Inc.

---

## Features

### Live monitoring
- Animated **speedometer** and bidirectional **power flow bar** (regen ↔ accel)
- **Customizable dashboard** — reorder, hide, add custom metric cards
- **Energy** screen — front/rear split, limits, lifetime kWh, voltage/current
- **Dense vehicle status** — full core signal grid + pinned custom signals
- **Vehicle profile detection** — Model 3 Highland, RWD/AWD, VIN reconstruction

### Live charts
- Personalizable **time-series charts** (default: power, SOC, speed, battery temp)
- Windows: **30s · 1m · 3m · 5m** at 2 Hz sampling
- Portrait stack or landscape 2×2 grid

### Data tools
- **CAN session logging** — record, pause, export JSONL / CSV / ASC
- **Custom CAN import** — load JSON signal packs from [model3dbc](https://github.com/joshwardell/model3dbc) without app updates
- **Signal browser** — search thousands of core + custom signals

### Connection & dev experience
- Three modes: **Live** · **Mock server** · **Inline mock**
- Session **replay** through mock UDP server
- Four **accent themes** (Cyan, Blue, Violet, Green)
- Metric / imperial units, persisted settings

---

## Quick start

### Prerequisites

- Node 22+
- React Native dev environment ([React Native docs](https://reactnative.dev/docs/environment-setup))
- Optional: S3XY Commander or Panda on `192.168.4.1:1338`

### Install & run

```bash
git clone https://github.com/dcbert/volt-sentinel.git
cd volt-sentinel
npm install
cd ios && bundle exec pod install && cd ..

npm start
# separate terminal:
npm run ios      # or npm run android
```

Tap **CONNECT TO OBD** on the Connect screen. Inline mock streams data immediately.

### Mock server (optional)

```bash
npm run mock:adapter
# In app: Settings → Mock server → Connect
```

Full setup: **[docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md)** · Hardware: **[docs/CONNECTION.md](./docs/CONNECTION.md)**

---

## Screenshots

<p align="center">
  <img src="docs/images/drive-dashboard-portrait.png" alt="Drive dashboard with speedometer, power flow bar, and metric cards" width="320" />
</p>

<p align="center">
  <em>Drive — live speedometer, regen/accel power bar, and customizable metric cards (Model 3 Highland)</em>
</p>

### Main tabs

| Energy | Charts | Status |
|:------:|:------:|:------:|
| <img src="docs/images/energy-portrait.png" width="220" alt="Energy screen with power flow and battery stats" /> | <img src="docs/images/charts-portrait.png" width="220" alt="Charts screen with live trend graphs" /> | <img src="docs/images/vehicle-status-portrait.png" width="220" alt="Vehicle status dense telemetry grid" /> |
| Real-time power split, limits, lifetime kWh | Live trends · 30s–5m windows · 2 Hz | Full signal grid with pin controls |

### Settings & data tools

| Settings | Custom CAN | Signal Browser |
|:--------:|:----------:|:--------------:|
| <img src="docs/images/settings-portrait.png" width="220" alt="Settings connection units and theme" /> | <img src="docs/images/custom-can-messages-portrait.png" width="220" alt="Custom CAN messages import export" /> | <img src="docs/images/signal-browser-portrait.png" width="220" alt="Signal browser search and pin" /> |
| Connection, units, accent themes | Import JSON signal packs | Search 3000+ signals, pin to Status |

| Dashboard layout | Mock & logging | Recording |
|:----------------:|:--------------:|:---------:|
| <img src="docs/images/dashboard-layout-portrait.png" width="220" alt="Dashboard layout editor" /> | <img src="docs/images/development-mock-logging-portrait.png" width="220" alt="Development mock modes and logging start" /> | <img src="docs/images/can-logging-recording-portrait.png" width="220" alt="Active CAN logging session" /> |
| Reorder and toggle dashboard cards | Live / mock server / inline mock | JSONL export for Python, Excel, Vector |

More captures: [docs/images/README.md](./docs/images/README.md)

---

## Documentation

| Guide | Description |
|-------|-------------|
| **[Documentation index](./docs/README.md)** | Full map of all docs |
| [User Guide](./docs/USER_GUIDE.md) | Every screen and feature explained |
| [Connection & Hardware](./docs/CONNECTION.md) | Panda protocol, adapters, mocks, troubleshooting |
| [CAN Signals](./docs/CAN_SIGNALS.md) | Decoded messages, attribution, extending decoders |
| [Live Charts](./docs/CHARTS.md) | Chart windows, slots, performance |
| [Custom CAN](./docs/CUSTOM_CAN.md) | JSON import, signal browser, dashboard binding |
| [CAN Logging](./docs/CAN_LOGGING.md) | Record and export sessions |
| [Development](./docs/DEVELOPMENT.md) | Architecture, testing, contributing |
| [Attribution](./ATTRIBUTION.md) | Signal sources and licenses |

---

## CAN signals & credit

Core decoders implement a curated subset of Tesla Model 3/Y messages. Bit
definitions are derived from the community DBC maintained by **Josh Wardell**:

**[github.com/joshwardell/model3dbc](https://github.com/joshwardell/model3dbc)** (MIT)

| CAN ID | Message | Key signals |
|--------|---------|-------------|
| `0x257` | Speed | speedKph, speedMph |
| `0x292` | SOC | socUi, socMin, socMax, socAvg |
| `0x108` / `0x186` | Torque | rear/front request + actual |
| `0x266` / `0x2E5` | Power | rear/front kW |
| `0x252` | Limits | regen / discharge kW |
| `0x3D2` | Energy | total discharge / charge kWh |
| `0x321` | Temps | battery, coolant, ambient |
| `0x118` | Drive | gear, drive state, pedal |
| `0x33A` | Range | estimated mi / km |
| `0x132` | Battery | voltage, current |
| `0x3B6` | Odometer | odometer km |

Full reference: [docs/CAN_PACKETS_REFERENCE.md](./docs/CAN_PACKETS_REFERENCE.md)

---

## Architecture (summary)

```
UDP / Mock → CanService → pandaProtocol → CanDecoder
                                              ↓
                                    useVehicleStore
                         ┌────────────────────┼────────────────┐
                         ↓                    ↓                ↓
                   UI Screens          loggingBridge     chartBridge
```

Details: [docs/MAIN.md](./docs/MAIN.md) · [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md)

**Stack:** React Native 0.85 · TypeScript · Zustand · Reanimated · SVG ·
`@callstack/liquid-glass` · `react-native-udp`

---

## Scripts

```bash
npm start                    # Metro
npm run ios / android        # Run app
npm test                     # Jest
npm run lint                 # ESLint
npm run mock:adapter         # Panda UDP mock server
npm run generate:mock-replay # Regenerate synthetic example log
```

Environment template: [.env.example](./.env.example)

---

## Contributing

PRs welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

- Cite [model3dbc](https://github.com/joshwardell/model3dbc) when adding signals
- Run `npm test` before opening a PR
- Do not commit vehicle session logs or VINs — [SECURITY.md](./SECURITY.md)

---

## License

MIT — [LICENSE](./LICENSE)

CAN signal definitions credit [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc).
[ATTRIBUTION.md](./ATTRIBUTION.md) · [SECURITY.md](./SECURITY.md)

---

**Built with care for the Tesla hacking community.** ⚡