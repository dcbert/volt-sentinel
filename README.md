# VoltSentinel

**A beautiful, real-time Tesla CAN bus monitor for Model 3 & Y.**

Premium Liquid Glass UI • Live Panda UDP (S3XY Commander compatible) • First-class mock tooling • Fully customizable dashboard.

![React Native](https://img.shields.io/badge/React%20Native-0.85-black?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)
![iOS](https://img.shields.io/badge/iOS-18%2B-lightgrey)
![Android](https://img.shields.io/badge/Android-14%2B-green)

---

## ✨ Highlights

- **Stunning 2026 Tesla aesthetic** — deep space black, electric accents, Liquid Glass cards (powered by `@callstack/liquid-glass`), subtle grid backgrounds, buttery reanimated gauges.
- **Real-time CAN decoding** — accurate bit-level parsing of critical Tesla Model 3 messages (speed, SOC, torque, power, temps, drive state, range, odometer, battery voltage/current, energy totals, power limits).
- **Three connection modes** for any workflow:
  - Live Wi-Fi OBD adapter (S3XY Commander / Panda UDP at `192.168.4.1:1338`)
  - Standalone mock adapter server (`npm run mock:adapter`)
  - Zero-config **inline mock** (perfect for screenshots, demos, CI)
- **Customizable dashboard** — reorder + show/hide cards, persisted across launches. 4 beautiful accent themes (Cyan, Blue, Violet, Green).
- **Multiple mock scenarios** — driving (with regen/accel), charging, parked.
- **Five polished screens**: Connect, Drive (Dashboard), Energy, Status, Settings.
- **Robust architecture** — clean separation of Panda protocol, CAN decoder registry, Zustand stores, and delightful UI components.

---

## 📱 Screenshots & Feel

- **Connect screen**: Centered branding, pulsing Wi-Fi ring, Liquid Glass instruction card, glowing connect button.
- **Dashboard**: Large glass speedometer with smooth spring animation, bidirectional Power Flow Bar (regen cyan ←→ orange accel), grid of Liquid Glass metric cards.
- **Energy**: Live power split (front/rear), limits, cumulative discharge/charge.
- **Vehicle Status**: Grouped Liquid Glass sections for drive state, temperatures, torque, battery health & odometer.
- **Settings**: Full connection editor, unit system, accent picker, live dashboard layout editor, dev tooling for mocks + CAN logging.

Everything feels premium, high-contrast, and touch-friendly on both iOS and Android.

---

## 🚀 Quick Start

### Prerequisites

- Node 22+
- React Native development environment (Xcode + CocoaPods for iOS, Android Studio for Android)
- (Optional) A real S3XY Commander or Panda Wi-Fi OBD adapter on the same network

### 1. Install

```bash
npm install
# iOS only (first time or after Podfile changes)
cd ios && bundle exec pod install && cd ..
```

### 2. Run the app (with beautiful inline mocks — zero hardware needed)

```bash
npm start
# In another terminal:
npm run ios
# or
npm run android
```

On first launch you will land on the **Connect** screen. By default in `__DEV__` it uses **Mock server** mode.

Tap **CONNECT TO OBD** — the app will immediately start streaming realistic driving data using the built-in inline simulator.

### 3. Try the other mock scenarios

In **Settings → Development** you can instantly switch between:

- `driving` (speed, torque, regen, accel)
- `charging` (negative power, rising SOC, battery heating)
- `parked`

You can also switch to a standalone UDP mock server:

```bash
# Terminal A
npm run mock:adapter                 # driving
npm run mock:adapter:charging
npm run mock:adapter:parked

# Terminal B — in Settings switch to "Mock server" then Connect
```

The mock server speaks the real Panda protocol so the app path is identical to hardware.

---

## 🔌 Connection Modes

| Mode          | When to use                              | How to enable                          | Network required |
|---------------|------------------------------------------|----------------------------------------|------------------|
| **Live**      | Real car + S3XY Commander / Panda        | Settings → "Live adapter"              | Yes (Wi-Fi)      |
| **Mock server** | Cross-device dev, physical phone testing | `npm run mock:adapter` + Settings → "Mock server" | Same LAN     |
| **Inline**    | Fast iteration, demos, screenshots, CI   | Settings → "Inline mock" (default in dev) | No            |

You can freely change host/port in Settings and hit **RECONNECT**.

---

## 🧩 Customizable Dashboard

Open **Settings → Dashboard Layout**:

- Toggle visibility of any card
- Reorder with ↑ ↓ arrows
- "Reset layout" restores defaults

Cards currently available:
- State of Charge (with mini BatteryRing)
- Estimated Range (auto metric/imperial)
- Rear Torque
- Front Torque
- Battery Temp
- Ambient Temp
- Gear + Drive State
- Odometer

All changes persist via AsyncStorage.

---

## 🎨 Theming

Four accent themes (change instantly in Settings):

- **Cyan** (default Tesla-like electric)
- **Blue**
- **Violet**
- **Green**

The entire app (gauges, buttons, tabs, switches, focus states) reacts to the chosen accent.

---

## 🛠️ Development Scripts

```bash
npm start                  # Metro bundler
npm run ios                # Run on iOS simulator
npm run android            # Run on Android emulator
npm test                   # Jest + TypeScript tests
npm run mock:adapter       # Standalone Panda UDP mock server (driving)
npm run mock:adapter:charging
npm run mock:adapter:parked
npm run lint
```

Mock server environment variables:
- `MOCK_ADAPTER_HOST`, `MOCK_ADAPTER_PORT`, `MOCK_ADAPTER_INTERVAL_MS`, `MOCK_SCENARIO`

---

## 📡 Supported CAN Signals (Implemented)

The decoder is registry-driven and easy to extend. Currently decoded messages include:

| CAN ID | Message             | Key Signals Decoded                              |
|--------|---------------------|--------------------------------------------------|
| 0x257  | Vehicle Speed       | speedKph, speedMph, uiSpeed                      |
| 0x292  | State of Charge     | socUi, socMin, socMax, socAvg                    |
| 0x108  | Rear Motor          | rearTorqueRequest, rearTorqueActual              |
| 0x186  | Front Motor (AWD)   | frontTorqueRequest, frontTorqueActual            |
| 0x266  | Rear Power          | rearPowerKw                                      |
| 0x2E5  | Front Power (AWD)   | frontPowerKw                                     |
| 0x252  | Power Limits        | regenPowerLimitKw, dischargePowerLimitKw         |
| 0x3D2  | Total Energy        | totalDischargeKwh, totalChargeKwh                |
| 0x321  | Temps               | batteryTempC, coolantTempPowertrainC, ambientTempC |
| 0x118  | Drive State         | gear (P/R/N/D), driveState, pedalPosition, brakePedal |
| 0x33A  | Range               | estimatedRangeMi / Km                            |
| 0x132  | Battery V/I         | batteryVoltage, batteryCurrent                   |
| 0x3B6  | Odometer            | odometerKm                                       |

See [docs/CAN_PACKETS_REFERENCE.md](./docs/CAN_PACKETS_REFERENCE.md) for the full signal-level reference used during implementation.

Adding a new message is simple:
1. Create `src/can/messages/your.ts`
2. Export a `MessageDefinition`
3. Register it in `src/can/registry.ts`

---

## 🏗️ Architecture

```
src/
├── can/
│   ├── decoder.ts          # CanDecoder + batch decode
│   ├── registry.ts         # Central message registry
│   ├── bitExtractor.ts     # Low-level bit twiddling + gear/drive parsers
│   └── messages/           # One file per CAN message
├── services/
│   ├── CanService.ts       # UDP socket, keepalive, subscribe, Panda framing
│   ├── MockCanService.ts   # Inline simulator bridge
│   └── pandaProtocol.ts    # Keepalive, subscribe packets, ACK detection
├── store/
│   ├── useVehicleStore.ts  # Live signals + connection status (Zustand)
│   └── useSettingsStore.ts # Persisted prefs + dashboard layout
├── components/
│   ├── gauges/             # Speedometer, PowerFlowBar, BatteryRing (reanimated + svg)
│   ├── dashboard/          # Configurable DashboardCard
│   └── ui/                 # GlowButton, ConnectionDot, GridBackground, GlassCard
├── screens/                # 5 main screens
├── mock/                   # Deterministic vehicleSimulator + frame encoders
├── config/                 # dashboardLayout defaults
└── theme/                  # colors (with accent system), typography, spacing, useTheme
```

The app uses:
- `@react-navigation` + `@bottom-tabs/react-navigation` (native bottom tabs)
- `zustand` + `zustand/middleware` persist (AsyncStorage)
- `react-native-reanimated` + `react-native-svg`
- `@callstack/liquid-glass` for the signature frosted-glass cards
- `react-native-udp` + `react-native-tcp-socket`

---

## 🧪 Testing

```bash
npm test
```

Tests cover:
- Bit-exact CAN decoding (speed, gear, etc.)
- Round-trip mock frame generation → Panda packet → parse → decode
- Panda ACK / batch framing

---

## 📁 Project Structure Notes

- `docs/` — Living documentation (you are here)
- `scripts/` — Dev-time Node utilities (mock adapter)
- `__tests__/` — Jest specs colocated with important subsystems

---

## 🔮 Roadmap Ideas

- Trip logging + export (CSV / JSON)
- More CAN messages (brake temps, cell voltages, steering, etc.)
- Alerts / threshold notifications
- Dark / light theme toggle (or more radical themes)
- Graphing views for power & temp history
- Background / CarPlay support exploration

Contributions and new message definitions are very welcome.

---

## 📄 License

Internal / personal project. Adapt as you see fit.

---

**Built with care for the Tesla hacking community.** ⚡

If you have a Panda-compatible adapter, you should be up and running in under two minutes — even without a car nearby thanks to the excellent mock system.
