# VoltSentinel — Project Overview & Development Guide

**Current name:** VoltSentinel (package: `voltsentinel`)  
**Platforms:** iOS + Android (React Native 0.85 + TypeScript)  
**Primary target:** Tesla Model 3 (also works on Y) via Panda-compatible Wi-Fi OBD adapters (S3XY Commander style)  
**Last major update:** Liquid Glass UI overhaul + Settings/Vehicle Status screens + rich mock infrastructure (2026 design language)

---

## What It Actually Is Today

VoltSentinel is a **premium, real-time Tesla CAN dashboard** with:

- Beautiful Liquid Glass cards and surfaces (`@callstack/liquid-glass`)
- Smooth, spring-animated custom gauges (Speedometer + bidirectional Power Flow Bar)
- Accurate bit-level CAN decoding for the most important Model 3 signals
- **Three excellent connection modes** (live hardware, standalone mock server, zero-setup inline mocks)
- Persisted, fully user-configurable dashboard layout (reorder + visibility)
- Four swappable accent themes that propagate everywhere
- Five thoughtfully designed screens

It is developer-friendly by design. You can get rich, realistic data on screen in seconds without any hardware.

---

## Current Feature Set (Accurate)

### Core
- Panda UDP protocol (port 1338) — keepalive (`ehllo`), subscription, ACK detection, batched 16-byte frames
- Complete `CanDecoder` + message registry pattern
- Live vehicle store (Zustand) updated from decoded frames
- Settings persisted with Zustand persist middleware + AsyncStorage (v2 migration included)

### Screens
1. **Connect** — Pulsing ring, Liquid Glass instructions that adapt to current mock mode, glowing action button, error + status feedback.
2. **Dashboard (Drive)** — Hero Speedometer (glass + gradient arc), PowerFlowBar, responsive grid of customizable `DashboardCard`s backed by `LiquidGlassView`.
3. **Energy** — Power split visualization, limits, cumulative kWh, voltage/current stats.
4. **Vehicle Status** — Grouped readouts: Drive/Controls, Temperatures, Torque, Battery & Odometer. Timestamps via `date-fns`.
5. **Settings** — Connection editor + reconnect, unit system, accent theme chips, full dashboard layout editor (move + toggle), development section (mock modes + scenarios + CAN logging toggle).

### Gauges & Visuals
- `Speedometer` — 200px reanimated arc + large hero number, respects metric/imperial
- `PowerFlowBar` — True bidirectional (regen left, accel right) with spring animation
- `BatteryRing` — Small SVG progress ring used inside SOC card
- `GridBackground` — Subtle cyan-tinted grid (drawn with react-native-svg)
- `GlowButton`, `ConnectionDot`, `LiquidGlassView` wrappers

### CAN Messages Currently Implemented

See full bit definitions in `docs/CAN_PACKETS_REFERENCE.md`.

Implemented & registered (`src/can/registry.ts` + individual message files):

- `0x257` — Vehicle Speed (kph/mph + uiSpeed)
- `0x292` — State of Charge (UI + min/max/avg)
- `0x108` / `0x186` — Rear & Front Torque (request + actual)
- `0x266` / `0x2E5` — Rear & Front Power (kW)
- `0x252` — Power Limits (regen + discharge)
- `0x3D2` — Total Energy (discharge + charge lifetime)
- `0x321` — Coolant & Ambient Temps
- `0x118` — Drive State + Gear + Pedal + Brake
- `0x33A` — Estimated Range (mi → km)
- `0x132` — Battery Voltage + Current
- `0x3B6` — Odometer (meters → km)

Adding new messages is intentionally low-friction.

### Mock System (One of the Best Parts)

**Inline mock** (`MockCanService`):
- Runs inside the JS thread
- `canService.injectFrames(...)` path re-uses the exact same decoder
- Three scenarios with phase-based waves for realistic variation

**Standalone mock adapter** (`scripts/mock-adapter-server.ts`):
- Real UDP socket speaking the Panda wire format
- Clients must do the keepalive + subscribe dance
- Prints helpful connection strings for iOS simulator / Android emulator / LAN
- Supports `MOCK_SCENARIO` env var

The mock data is generated from the same physical encoding helpers used in tests (`src/mock/encodeSignal.ts`).

---

## Architecture Highlights

```
App
└── AppShell (waits for settings hydration)
    └── NavigationContainer + native bottom tabs (dynamic Connect tab)
        ├── ConnectionScreen
        ├── DashboardScreen (configurable cards via settings store)
        ├── EnergyScreen
        ├── VehicleStatusScreen
        └── SettingsScreen (full control surface)

Data flow
  UDP / Mock → CanService (or MockCanService)
              → pandaProtocol.parse + canDecoder.decodeBatch
              → useVehicleStore.updateSignals
              → All screens re-render via Zustand selectors

CAN layer
  registry.ts (single source of truth list)
  + individual MessageDefinition objects (id + signals + apply fn)
  + bitExtractor (readBits + toSigned + parseGear/parseDriveState)

Settings layer
  useSettingsStore (persisted)
    - connection, units, accent, mockDataMode, mockScenario
    - dashboardCards: {id, visible, order}[]
    - actions for layout mutation + mode switching helpers
```

Key files to know:
- `src/can/decoder.ts` + `registry.ts`
- `src/services/CanService.ts` + `pandaProtocol.ts`
- `src/store/useSettingsStore.ts` (the most "business logic" heavy file)
- `src/mock/vehicleSimulator.ts` (the soul of demo mode)
- `src/components/gauges/*` and `DashboardCard.tsx`

---

## Theming & Design Tokens

- `src/theme/colors.ts` — `palette` (fixed dark) + `ACCENT_COLORS` map (4 themes)
- `src/theme/typography.ts` — semantic text styles (hero, title, subtitle, label, value, etc.)
- `src/theme/spacing.ts` — consistent radii, padding, gaps
- `src/theme/useTheme.ts` — hook that returns current `{accent, palette}`

All interactive elements (tabs, chips, switches, glows, progress) consume the active accent.

---

## Running & Debugging

```bash
# Normal dev
npm start
npm run ios
npm run android

# Best demo / screenshot experience
# (app defaults to inline mock in __DEV__)
npm run ios

# Real protocol mock server (recommended for physical device testing)
npm run mock:adapter
# or
MOCK_SCENARIO=charging npm run mock:adapter

# In-app: Settings → Development → choose "Mock server" or "Inline mock"
```

In Settings you can also:
- Manually edit host/port and hit RECONNECT
- Toggle CAN logging (currently just a setting; wire up `console.log` or file writer as desired)
- Reset dashboard layout

---

## Testing

```bash
npm test
```

Current coverage focuses on:
- Decoder correctness (bit positions, scaling, signedness)
- Full round-trip: simulator → encode → Panda batch → parse → decode
- ACK frame behavior

---

## How to Extend

### Add a new CAN message
1. Create `src/can/messages/myNewSignal.ts`
2. Export a `MessageDefinition` (see existing files for pattern)
3. Import + append to `CAN_MESSAGE_REGISTRY` in `registry.ts`
4. Add fields to `VehicleSignalUpdate` and the initial state in `useVehicleStore.ts` if you want them surfaced in UI
5. Optionally create a `DashboardCardId` entry + UI card

### Add a new dashboard card
1. Add id to `DASHBOARD_CARD_IDS` and `DASHBOARD_CARD_LABELS` in `config/dashboardLayout.ts`
2. Add default config in `DEFAULT_DASHBOARD_CARDS`
3. Handle the id inside `DashboardCard.tsx` → `getCardContent`
4. (Optional) surface new signals in the vehicle store

### Improve visuals
The Liquid Glass components are already heavily used. Most new surfaces should wrap content in:

```tsx
<LiquidGlassView style={...} mode="regular" tintColor="#0A0E17">
```

---

## Outdated Ideas (from early vision)

The original `MAIN.md` described a "TeslaCAN / S3XY Commander" project with phased rollout. The app has since shipped:

- Full Liquid Glass treatment (the biggest recent visual upgrade)
- Configurable dashboard + accent themes
- Sophisticated dual mock system
- Energy + Vehicle Status screens
- Proper persisted settings

Treat the old planning text as historical only.

---

## Future Directions (Ideas)

- History graphs (power, temp, SOC over time)
- Trip / session recording + export
- More messages (cell voltages, steering angle, brake temps, oil pumps, etc.)
- Threshold alerts / notifications
- Background Bluetooth / CarPlay exploration (hard)
- Better logging + diagnostics screen
- Unit tests for every new message definition

---

## Quick Reference — Important Constants

- Default live adapter: `192.168.4.1:1338`
- Mock server default host: `127.0.0.1` (iOS) / `10.0.2.2` (Android)
- Keepalive string: `ehllo`
- Panda frame size on wire: 16 bytes
- Mock emission rate (inline): 100 ms
- Settings storage key: `voltsentinel-settings-v2`

---

This document should be kept in sync with reality. When you add a major feature, update both this file and the root `README.md`.

Happy hacking. ⚡
