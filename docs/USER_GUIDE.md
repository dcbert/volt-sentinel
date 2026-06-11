# User Guide

Everything you can do in VoltSentinel today, screen by screen.

VoltSentinel is a real-time Tesla Model 3 / Model Y CAN monitor. It connects to
a Panda-compatible Wi-Fi OBD adapter (such as S3XY Commander), decodes live CAN
frames, and presents them in a Liquid Glass dashboard optimized for portrait and
landscape use in the car.

<p align="center">
  <img src="./images/drive-dashboard-portrait.png" alt="Drive dashboard" width="280" />
</p>

> **Disclaimer:** VoltSentinel is not affiliated with Tesla, Inc.

Screenshot catalog: [images/README.md](./images/README.md)

---

## Navigation overview

The app uses native bottom tabs. The **Connect** tab appears only while
disconnected; once connected you see:

| Tab | Screen | Purpose |
|-----|--------|---------|
| **Drive** | Dashboard | Speedometer, power flow, customizable metric cards |
| **Energy** | Energy | Front/rear power split, limits, cumulative kWh |
| **Charts** | Charts | Live time-series graphs (power, SOC, speed, temps, …) |
| **Status** | Vehicle Status | Dense metric grid + pinned custom signals |
| **Settings** | Settings stack | Connection, units, themes, layout, logging, custom CAN |

Settings also contains sub-screens:

- **Custom CAN** — import/export message definition packs
- **Signal Browser** — search and explore all decoded signals

---

## First launch — Connect

1. Open the app. You land on **Connect**.
2. By default in development builds, **Inline mock** is active — no hardware needed.
3. Tap **CONNECT TO OBD**. Live data appears within a second.

### Connection modes

Configure in **Settings → Connection**:

| Mode | Description |
|------|-------------|
| **Live adapter** | Real Panda / S3XY Commander on your Wi-Fi network |
| **Mock server** | UDP server on your Mac (`npm run mock:adapter`) |
| **Inline mock** | Built-in simulator — best for quick demos |

Default live adapter address: `192.168.4.1:1338` (S3XY Commander AP mode).

See [Connection & Hardware](./CONNECTION.md) for full setup and troubleshooting.

### Audio feedback

Short connect/disconnect sounds play when the OBD link state changes — useful
when glancing at a dash-mounted phone.

### Keep screen awake

While the app is open, the screen stays on (in-car use). Lock the phone or
background the app to restore normal sleep behavior.

---

## Drive (Dashboard)

The primary driving view.

### Speedometer

Large animated arc with speed in your chosen unit system (km/h or mph). In
**landscape**, the speedometer moves to a left panel with metric cards on the
right for a dash-friendly layout.

### Power Flow Bar

Bidirectional bar: **regen** (cyan, left) ← **0** → **accel** (orange, right).
Shows total motor power against regen and discharge limits.

### Dashboard cards

Configurable metric tiles (SOC with battery ring, range, torque, temps, gear,
odometer, and **custom metric** cards bound to any signal).

**Customize:** Settings → Dashboard Layout

- Toggle visibility per card
- Reorder with ↑ / ↓
- Add **Custom Metric** cards via signal picker
- **Reset layout** restores defaults

All layout changes persist across app restarts.

![Drive dashboard — speedometer, power bar, and metric cards](./images/drive-dashboard-portrait.png)

---

## Energy

Focused power and battery stats:

- Live **Power Flow Bar** with front/rear split
- Regen and discharge **limits**
- Lifetime **total discharge** and **total charge** (kWh)
- Battery **voltage** and **current**

Landscape uses a two-column layout (flow card left, stat grid right).

![Energy — real-time power flow, limits, and battery stats](./images/energy-portrait.png)

---

## Charts

Live scrolling line charts for any decoded signal.

### Default charts

Out of the box you get four slots:

1. Total Power (kW)
2. State of Charge (%)
3. Speed (km/h or mph)
4. Battery Temperature (°C)

### Time windows

| Window | Use case |
|--------|----------|
| 30s | Immediate changes |
| **1m** (default) | Short-term trends |
| 3m | Medium drives |
| 5m | Longer monitoring |

Sampling runs at **2 Hz** (one point every 500 ms) while connected.

### Personalize

- Tap a chart → change signal, color, or label
- **Add chart** — pick any core or custom signal
- **Reset layout** — restore default four charts

Portrait stacks charts vertically; landscape shows a **2×2 scrollable grid**.

Chart history clears on disconnect. Windows and slot layout persist in settings.

![Charts — live trends with selectable time windows](./images/charts-portrait.png)

Details: [Live Charts](./CHARTS.md)

---

## Status (Vehicle Status)

Dense readout of all core vehicle signals in a responsive grid (2 columns
portrait, 4 columns landscape).

Includes drive state, gear, pedal, speeds, all SOC variants, torque, power,
temps, range, voltage, current, energy totals, odometer, and detected vehicle
profile (model, platform, drivetrain).

### Monitored signals

Pin any custom or core signal to the bottom of Status:

1. Tap **Browse signals** (or open Settings → Signal Browser)
2. Select a signal → **Monitor**
3. It appears in the **Monitored** section on Status

Remove pins from the same browser or by toggling off on Status.

### Vehicle profile

When VIN and configuration frames are seen on the bus, VoltSentinel detects
platform (e.g. Model 3 Highland), drivetrain (RWD/AWD), and shows a compact
header label.

![Vehicle Status — dense two-column telemetry grid](./images/vehicle-status-portrait.png)

---

## Settings

![Settings — connection, units, accent theme, and CAN entry point](./images/settings-portrait.png)

### Connection

- Edit **host** and **port**
- Choose Live / Mock server / Inline mock
- **Reconnect** applies changes immediately

### Units

- **Metric** (km/h, km) or **Imperial** (mph, mi)

### Accent theme

Four themes propagate everywhere (gauges, tabs, buttons, charts):

- Cyan (default)
- Blue
- Violet
- Green

### Dashboard layout

See Drive section above.

### CAN logging

Record full CAN sessions to device storage.

- **Start / Pause / Resume / Stop** with live stats
- Session list with duration, frame count, size
- Export as **JSONL**, **CSV**, or **ASC**
- Auto-pause when app backgrounds

Details: [CAN Session Logging](./CAN_LOGGING.md)

### Custom CAN

Import community signal packs without an app update.

- **Custom CAN Messages** screen — import, enable, export, reset
- **Signal Browser** — search thousands of signals

![Custom CAN Messages — import and export JSON packs](./images/custom-can-messages-portrait.png)

![Signal Browser — search, filter, and pin signals](./images/signal-browser-portrait.png)

Details: [Custom CAN Messages](./CUSTOM_CAN.md)

### Dashboard layout

Reorder cards, toggle visibility, and add custom metric tiles.

![Dashboard layout editor](./images/dashboard-layout-portrait.png)

### Development

- **Mock scenario:** driving, charging, parked
- Mock mode selector (inline vs server)
- CAN logging toggle and session management

![Development — mock modes, scenarios, and logging controls](./images/development-mock-logging-portrait.png)

![CAN logging — active recording with live frame stats](./images/can-logging-recording-portrait.png)

---

## Orientation

VoltSentinel supports **portrait and landscape** on iOS and Android.

- Scrollable screens respect the floating tab bar safe area
- Landscape dashboard uses a split layout (speedometer + cards)
- Charts use a two-column grid in landscape
- Status uses a denser 4-column grid in landscape

Rotate freely — layouts adapt automatically.

---

## Tips for in-car use

1. Connect phone to adapter Wi-Fi (or home LAN if adapter is bridged).
2. Use landscape on a dash mount for maximum data density.
3. Pin the signals you care about on Status or add them to Charts.
4. Enable logging before a drive if you want post-trip analysis.
5. **Never commit or share** exported logs publicly if they contain your VIN or
   precise location — see [SECURITY.md](../SECURITY.md).

---

## Related docs

- [Connection & Hardware](./CONNECTION.md)
- [CAN Signals](./CAN_SIGNALS.md)
- [Development Guide](./DEVELOPMENT.md) — if you want to extend the app