# Tesla Model 3 CAN Bus Monitor App (S3XY Commander)

**Project Name:** TeslaCAN
**Version:** 1.0 (2026 Design)
**Platform:** React Native (iOS + Android)
**Goal:** A beautiful, real-time Tesla-like dashboard app that connects to S3XY Commander WiFi OBD adapter and displays rich CAN bus data from Model 3.

---

## 1. Vision & Design Direction

- **Overall Aesthetic:** 2026 Tesla + Starlink hybrid — deep black background, electric cyan/blue neon accents, glassmorphic/frosted glass cards, subtle grid patterns, premium typography, glowing elements, high contrast, minimal clutter.
- **Feel:** Premium, futuristic, space-tech, fluid and responsive.
- **Reference:** Latest Tesla mobile app + Starlink app UI (glass cards, clean status bars, neon highlights).

---

## 2. Tech Stack

- **Framework:** React Native (TypeScript)
- **State Management:** Zustand
- **Networking:** `react-native-udp` (Panda protocol on port 1338)
- **UI:**
  - `react-native-reanimated` + `react-native-gesture-handler`
  - `react-native-svg` + `react-native-skia` for custom gauges
  - Tailwind or StyleSheet with glassmorphic effects
- **Storage:** `@react-native-async-storage/async-storage`
- **Other:** `lodash`, `date-fns`

---

## 3. Core Features

1. **WiFi OBD Connection**
   - First screen: Connection helper
   - Auto-connect to `192.168.4.1:1338` (Panda UDP)
   - Keep-alive packets
   - Connection status (Live / Disconnected)

2. **Real-time CAN Parsing**
   - Parse Panda frames
   - Decode key signals from the provided Google Sheet / PDF

3. **Tesla-style Dashboard**
   - Large glowing speedometer
   - Power flow bar (regen / acceleration)
   - Battery ring + estimated range
   - Live cards (torque, temps, gear, etc.)

4. **Additional Screens**
   - Energy Consumption
   - Detailed Vehicle Status
   - Climate preview (future)
   - Settings / Connection

---

## 4. Key CAN Signals to Implement First (from your spreadsheet)

| CAN ID   | Signal                        | Scale / Offset          | Priority |
|----------|-------------------------------|-------------------------|----------|
| 0x257    | Vehicle Speed                 | See sheet               | High     |
| 0x292    | SOC (UI, min, max, avg)       | 0.1                     | High     |
| 0x108/1D8| Rear Torque (request/actual)  | Scale 2 / 0.25          | High     |
| 0x186    | Front Torque (AWD)            | Scale 2 / 0.25          | High     |
| 0x266/2E5| Power values                  | Scale 0.5               | High     |
| 0x321    | Coolant & Ambient Temps       | Offset -40              | High     |
| 0x3B6    | Odometer                      | 0.001 km                | Medium   |
| 0x118    | Gear, Drive State, Pedals     | Bit fields              | High     |

(Full DBC-like decoder in CAN_PACKETS_REFERENCE.md)

---

## 5. Screen Specifications

### 5.1 Connection Screen (Entry Point)
- Dark background with subtle WiFi animation
- Big "S3XY Commander" title
- Instructions + Network name + Password
- Large glowing **CONNECT TO OBD** button
- Status text

### 5.2 Main Dashboard (Home)
- Top bar: "MODEL 3 • LIVE" + connection dot
- **Central Speedometer** (large, glowing cyan arc, km/h + mph)
- Horizontal **Power Flow Bar** (regen left — accel right)
- Glassmorphic cards:
  - SOC % + Battery Ring
  - Estimated Range
  - Rear Torque
  - Battery Temp
  - Gear
- Bottom modern tab bar

### 5.3 Energy Screen
- Power flow diagram
- Consumption stats
- Rear / Front power split
- Total discharge / charge

### 5.4 Settings
- Adapter status + Reconnect
- IP / Port config
- Units (Metric/Imperial)
- Logging toggle
- Theme options

---

## 6. Architecture

- `src/services/CanService.ts` — UDP connection + frame parsing
- `src/store/useVehicleStore.ts` — Zustand store
- `src/types/can.ts` — Interfaces
- `src/components/` — Speedometer, PowerGauge, BatteryRing, GlassCard
- `src/screens/`

---

## 7. Next Development Phases

**Phase 1 (MVP)**
- Connection + basic parsing (speed, SOC, torque, power)
- Main Dashboard with custom gauges

**Phase 2**
- Full signal decoder + Energy screen
- Trip logging

**Phase 3**
- More screens, alerts, dark/light theme, export data

---

**Design Assets & References**
- Use cyan `#00f5ff` as primary accent
- Font: Tesla-like sans-serif (Inter or system)
- All screens must feel premium and touch-friendly

---

**Acceptance Criteria**
- App opens → shows Connection Screen
- Connects reliably to S3XY on `192.168.4.1:1338`
- Real-time updates on Dashboard with Tesla/Starlink 2026 aesthetic
- Smooth animations and responsive layout

**Ready for Grok Build**