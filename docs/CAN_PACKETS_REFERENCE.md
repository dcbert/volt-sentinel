# Tesla Model 3 CAN Bus Messages - Complete Reference

**Source:** [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc) — Tesla
Model 3/Y community DBC (MIT). Originally extracted from the Model 3 CAN bus
IDs community spreadsheet / PDF.
**Date extracted:** 2026-06-07
**Project:** VoltSentinel (Tesla CAN monitor)
**Warning:** Community DBCs lag firmware updates. Always prefer the latest
commit from the upstream repository for production use.

> This file documents the curated subset wired into `src/can/messages/`. See
> `src/can/registry.ts`, `docs/MAIN.md`, and `ATTRIBUTION.md` for licensing and
> upstream links.

**Legend:**
- CAN ID: Hexadecimal identifier
- Period: Transmission interval in milliseconds
- Bytes: Number of data bytes
- Signals: Parsed signals with bit position, type, scale, offset where available

---

## High Priority Messages (Dashboard / Core Data)

### 0x108 (Rear Motor)
- **Period:** 10 ms
- **Bytes:** 8
- **Signals:**
  - Rear Torque Request Nm: s13 starting at bit 12, scale 2
  - Rear motor torque actual Nm: s13 starting at bit 27, scale 2
  - Rear axle RPM: s16 starting at bit 40, scale 0.1
- **Notes:** Torque scale is 2 for axle torque. With 9:1 gearing, motor scale ≈ 0.2222

### 0x118 (Drive State & Controls)
- **Period:** 10 ms
- **Bytes:** 8
- **Signals:**
  - DriveState (u3 starting at bit 16): 0=idle, 1=charge, 2=park, 5=driving
  - Brake Pedal (u2 starting at bit 19)
  - Gear (u3 starting at bit 21): 1=park, 2=reverse, 3=neutral, 4=drive, 7=idle
  - Brake Hold (1 bit at bit 26)
  - Immobilizer (u3 starting at bit 27)
  - Pedal Position % (u8 starting at bit 32, scale 0.4)
  - Traction Control (u3 starting at bit 40)
  - TrackMode (u2 starting at bit 48)

### 0x129 (Steering)
- **Period:** 16 ms
- **Bytes:** 8
- **Signals:**
  - Steering Angle Deg (Unsigned14 starting at bit 16, scale 0.1, offset -819.2)
  - Steering Speed D/S (u14 starting at bit 32, scale 0.5, offset -4096)
- **Notes:** Bytes 1&2 contain checksum and counter

### 0x132 (Battery Voltage & Current)
- **Period:** 16 ms
- **Bytes:** 8
- **Signals:**
  - Battery Voltage V (u16 starting at bit 0, scale 0.01)
  - Battery Current (smooth) A (s15 starting at bit 16, scale -0.01)
  - Raw Battery Current A (s16 starting at bit 32, scale -0.05, offset 500)
  - Charge time remaining (Minutes) (u12 starting at bit 48, scale 1)

### 0x154 (Rear Raw Torque)
- **Period:** 10 ms
- **Bytes:** 8
- **Signals:**
  - Rear Raw Torque NM (s12 starting at bit 40, scale 0.25)
- **Notes:** Includes 3-bit counter and 8-bit checksum

### 0x186 (Front Motor - AWD only)
- **Period:** 10 ms
- **Bytes:** 8
- **Signals:**
  - Front Torque Request NM (s13 starting at bit 12, scale 2)
  - Front motor torque actual NM (s13 starting at bit 27, scale 2)
  - Front axle RPM (s16 starting at bit 40, scale 0.1)

### 0x1D5 (Front Torque - AWD)
- **Period:** 10 ms
- **Bytes:** 8
- **Signals:**
  - Front Torque Request NM (s15 starting at bit 8, scale 0.1)
  - Front Torque NM (s13 starting at bit 24, scale 0.25)
- **Notes:** Last two bytes are counter and checksum

### 0x1D8 (Rear Torque Request)
- **Period:** 10 ms
- **Bytes:** 8
- **Signals:**
  - Rear Torque Request NM (s15 starting at bit 8, scale 0.1)
  - Rear Torque NM (s13 starting at bit 24, scale 0.25)
- **Notes:** Last two bytes are counter and checksum

### 0x212 (BMS Status)
- **Period:** 100 ms
- **Bytes:** 8
- **Signals:**
  - BMS Contactors (u3 starting at bit 8)
  - BMS state (u4 starting at bit 11)
  - Isolation resistance kOhm (u10 starting at bit 19, scale 1)
  - BMS Charge status (u3 starting at bit 32)
  - Min Batt Temp C (u8 starting at bit 56, scale 0.5, offset -40)

### 0x214 (Fast Charge)
- **Period:** 100 ms
- **Bytes:** 8
- **Signals:**
  - FC type (u3 starting at bit 29): 0=SC, 1=Chademo, 3=CCS?
  - FC current A (s14 starting at bit 32, scale 0.0732422)
  - FC voltage V (u13 starting at bit 48, scale 0.0732422)

### 0x221 (VCFront State)
- **Period:** 47 ms
- **Bytes:** 8
- **Signals:** VCFront State (off/accessory/drive), Mux 0 or 1, LV status of each module

### 0x224 (PCS DC-DC)
- **Period:** 109 ms
- **Bytes:** 8
- **Signals:**
  - PCS DC-DC output current A (s12 starting at bit 16, scale 0.1)
  - PCS Output Current Max A (u12 starting at bit 29, scale 0.1)

### 0x229 (Gear Lever)
- **Period:** 94 ms
- **Bytes:** 3
- **Signals:**
  - Gear lever position (u3 starting at bit 12): 0=center, 1=half down, 2=full down, 3=half up, 4=full up
  - Gear lever button (u2 starting at bit 16)

### 0x241 (Coolant Flow)
- **Period:** 94 ms
- **Bytes:** 8
- **Signals:**
  - Battery Coolant Flow Rate LPM (u9 starting at bit 0, scale 0.1)
  - Powertrain Coolant Flow Rate LPM (u9 starting at bit 22, scale 0.1)

### 0x244 (Fast Charge Limits)
- **Period:** 100 ms
- **Bytes:** 8
- **Signals:**
  - FastCharge Power Limit kW (u13 starting at bit 0, scale 0.06226)
  - FastCharge Current Limit A (u13 starting at bit 16, scale 0.073242)
  - FastCharge Max V (u13 starting at bit 32, scale 0.073242)
  - FastCharge Min V (u13 starting at bit 48, scale 0.073242)

### 0x252 (Power Limits)
- **Period:** 110 ms
- **Bytes:** 8
- **Signals:**
  - Regen Power Limit KW (unsigned 16 starting at bit 0, scale 0.01)
  - Discharge Power Limit KW (unsigned 16 starting at bit 16, scale 0.01)
  - Max Heat Parked? kW (u10 starting at bit 32, scale 0.1)
  - HVAC max power? kW (u10 starting at bit 50, scale 0.02)

### 0x257 (Vehicle Speed) ★ Critical
- **Period:** 20 ms
- **Bytes:** 8
- **Signals:**
  - Signed speed (u12 starting at bit 12): MPH scale 0.05 offset -25, KPH scale 0.08 offset -40
  - UI Speed (ABS) (u8 starting at bit 24, scale 1)
  - MPH/KPH flag (u1 starting at bit 32)

### 0x261 (12V Battery)
- **Period:** 94 ms
- **Bytes:** 8
- **Signals:**
  - 12v Batt Voltage V (u12 starting at bit 0, scale 0.005444)
  - 12v Batt Temp C (s16 starting at bit 16, scale 0.01)
  - 12v Batt AmpHours AH (u14 starting at bit 32, scale 0.01)
  - 12v Batt Current A (s16 starting at bit 48, scale 0.005)

### 0x264 (Charge Line)
- **Period:** 109 ms
- **Bytes:** 6
- **Signals:**
  - ChargeLineVoltage V (u14 starting at bit 0, scale 0.0333)
  - ChargeLine Current A (u9 starting at bit 14, scale 0.1)
  - ChargeLine Power kW (u8 starting at bit 24, scale 0.1)
  - ChargeLine Current Limit A (u10 starting at bit 32, scale 0.1)

### 0x266 (Rear Power)
- **Period:** 10 ms
- **Bytes:** 7
- **Signals:**
  - Rear Power kW (signed 11-bit starting at bit 0, scale 0.5)
  - Rear Inverter power dissipation kW (u8 starting at bit 8, scale 0.125, offset -0.5)
  - Heat Power Optimal kW (u8 starting at bit 32, scale 0.08)
  - Heat Power Max kW (u8 starting at bit 40, scale 0.08)
  - Heat Power kW (u8 starting at bit 32, scale 0.08)

### 0x268 (System Power)
- **Period:** 100 ms
- **Bytes:** 5
- **Signals:**
  - System heat power max kW (u8 starting at bit 0, scale 0.08)
  - System heat power kW (u8 starting at bit 8, scale 0.08)
  - System drive power max kW (u9 starting at bit 16, scale 1)
  - System regen power max kW (u8 starting at bit 32, scale 1)

### 0x292 (State of Charge) ★ Critical
- **Period:** 110 ms
- **Bytes:** 8
- **Signals:**
  - UI State of Charge % (10 bit unsigned starting at bit 0, scale 0.1)
  - Min SOC % (10 bit unsigned starting at bit 10, scale 0.1)
  - Max SOC % (10 bit unsigned starting at bit 20, scale 0.1)
  - Average SOC % (10 bit unsigned starting at bit 30, scale 0.1)
- **Notes:** These are not the displayed SOC values

### 0x293 (UI Modes)
- **Period:** 500 ms
- **Bytes:** 8
- **Signals:**
  - UI steering mode (u2 starting at bit 0): comfort=0, standard=1, sport=2
  - UI traction control mode (u3 starting at bit 2): 0=full traction, 1=slip start

### 0x2D2 (BMS Voltages & Currents)
- **Period:** 110 ms
- **Bytes:** 8
- **Signals:**
  - BMS Min Voltage V (u16 starting at bit 0, scale 0.01)
  - BMS Max Voltage V (u16 starting at bit 16, scale 0.01)
  - BMS Max Charge Current A (u14 starting at bit 32, scale 0.1)
  - BMS Max Discharge Current A (u14 starting at bit 48, scale 0.128)

### 0x2E5 (Front Power - AWD)
- **Period:** 1000 ms
- **Bytes:** 7
- **Signals:**
  - Front Power kW (signed 11-bit starting at bit 0, scale 0.5)
  - Front Inverter power dissipation kW (u8 starting at bit 8, scale 0.125, offset -0.5)
  - Heat Power Optimal / Max / kW (similar to 0x266)

### 0x315 (Rear Inverter Temps)
- **Period:** 1000 ms
- **Bytes:** 8
- **Signals:**
  - RearInverter PCB temp C (u8 starting at bit 0, scale 1, offset -40)
  - RearInverter temp C (u8 starting at bit 8, scale 1, offset -40)
  - RearStator temp C (u8 starting at bit 16, scale 1, offset -40)
  - RearInverter Capbank temp C (u8 starting at bit 24, scale 1, offset -40)
  - Inverter heatsink temp C (u8 starting at bit 32, scale 1, offset -40)
  - Inverter temp % (u8 starting at bit 40, scale 0.4)
  - Stator temp % (u8 starting at bit 48, scale 0.4)

### 0x321 (Coolant & Ambient Temps) ★ Critical
- **Period:** 1000 ms
- **Bytes:** 8
- **Signals:**
  - CoolantTempBatteryInlet C (u10 starting at bit 0, scale 0.125, offset -40)
  - CoolantTempPowertrainInlet C (u10 starting at bit 10, scale 0.125, offset -40)
  - Ambient Temp Raw C (u8 starting at bit 24, scale 0.5, offset -40)
  - Ambient Temp Filtered C (u8 starting at bit 40, scale 0.5, offset -40)

### 0x333 (UI Charge Limits)
- **Period:** 500 ms
- **Bytes:** 4
- **Signals:**
  - UI Charge current limit A (u7 starting at bit 8, scale 1)
  - UI SOC charge limit % (u10 starting at bit 16, scale 0.1)

### 0x336 (Power Ratings)
- **Period:** 1000 ms
- **Bytes:** 3
- **Signals:**
  - Power Rating kW (u9 starting at bit 0, scale 1)
  - Regen Rating kW (u8 starting at bit 16, scale 1, offset -100)
- **Notes:** RWD LR = 235kW/60kW, AWD LR = 270/77, Performance = 375/77

### 0x33A (Range & SOE)
- **Period:** 8 ms
- **Bytes:** 8
- **Signals:**
  - UI Rated Range Mi (u10 starting at bit 0, scale 1)
  - UI Ideal Range Mi (u10 starting at bit 16, scale 1)
  - Rated WH/Mi (u10 starting at bit 32, scale 1)
  - UI SOE SOC % (u7 starting at bit 48, scale 1)
  - UI unfiltered SOE % (u7 starting at bit 56, scale 1)

### 0x352 (Battery Energy)
- **Period:** 1000 ms
- **Bytes:** 8
- **Signals:**
  - Full battery capacity kWh (10 bit unsigned starting at bit 0, scale 0.1)
  - Remaining battery charge kWh (10 bit unsigned starting at bit 10, scale 0.1)
  - Ideal remaining kWh (10 bit unsigned starting at bit 30, scale 0.1)
  - Energy Buffer kWh (8 bit unsigned starting at bit 50, scale 0.1)

### 0x376 (Front Inverter Temps - AWD)
- **Period:** 1000 ms
- **Bytes:** 8
- **Signals:** Similar temperature structure as 0x315 for front inverter

### 0x3B6 (Odometer) ★ Critical
- **Period:** 1000 ms
- **Bytes:** 4
- **Signals:**
  - Odometer in meters (u32 starting at bit 0, scale 0.001 for km, 0.000621371 for miles)

### 0x3D2 (Total Energy)
- **Period:** 1000 ms
- **Bytes:** 8
- **Signals:**
  - Total Discharge kWh (u32 starting at bit 0, scale 0.001)
  - Total Charge kWh (u32 starting at bit 32, scale 0.001)

### 0x3E3 (Driving Flags)
- **Period:** 94 ms
- **Bytes:** 2
- **Signals:**
  - B1: flags set when driving
  - B2: always 0

### 0x3FE (Brake Temps)
- **Period:** 985 ms
- **Bytes:** 8
- **Signals:**
  - FL brake temp C (u10 starting at bit 0, scale 1, offset -40)
  - FR brake temp C (u10 starting at bit 10, scale 1, offset -40)
  - RL brake temp C (u10 starting at bit 20, scale 1, offset -40)
  - RR brake temp C (u10 starting at bit 30, scale 1, offset -40)

### 0x401 (Cell Voltages - Multiplexed)
- **Period:** 1000 ms
- **Bytes:** 8
- **Signals:**
  - multiplexor (u8 starting at bit 0)
  - status flags (u8 starting at bit 8)
  - Cell voltages (multiple u16 starting at bit 16, scale 0.0001)

### 0x405 (VIN - Multiplexed)
- **Period:** 250 ms
- **Bytes:** 8
- **Signals:** ASCII encoded VIN split across multiple indexes (10, 11, 12)

### 0x3C4 (PCS Part Numbers - Multiplexed)
- Multiple indexes with ASCII part numbers and serial numbers for Power Conversion System

### 0x505 (Plug Adapter - Multiplexed)
- Multiple indexes with ASCII model and serial numbers for plug adapter

### 0x514 (Charger Serial - Multiplexed)
- Multiple indexes with ASCII charger serial number

### 0x51E (Charger Model - Multiplexed)
- Multiple indexes with ASCII charger model number and temps/errors

### 0x528 (Unix Time)
- **Period:** 1000 ms
- **Bytes:** 4
- **Signals:** Unix time in seconds (since 1/1/1970)

### 0x541 (Fast Charge Max Current)
- **Period:** 100 ms
- **Bytes:** 8
- **Signals:**
  - FastCharge Max Current Limit A (u16 starting at bit 16, scale 0.073242)

### 0x556 / 0x5D5 (Additional Temps - AWD/Rear)
- Various temperature readings from inverters and other components

### 0x7FF (Car Configuration)
- **Period:** 94 ms
- **Bytes:** 8
- **Signals:**
  - Car configuration mux index (u8 starting at bit 0)
  - Example: RWD/AWD (bool starting at bit 10): 0=RWD, 1=AWD

---

## Lower Priority / Less Frequent Messages

### 0x00C
- **Period:** 1016 ms
- **Bytes:** 7
- **Description:** States or data that barely change

### 0x016
- **Period:** 10 ms
- **Bytes:** 1
- **Description:** Always 01 (only seen when driving?) - heartbeat msg or crash status

### 0x102 / 0x103
- Barely changing data

### 0x113
- Always 01 D7

### 0x119 / 0x122 / 0x123 / 0x1D6 / 0x1F8 / 0x1F9 / 0x1FA / 0x201 / 0x204 / 0x207 / 0x20A / 0x20C / 0x211 / 0x213 / 0x215 / 0x217 / 0x21D / 0x225 / 0x227 / 0x228 / 0x22A / 0x232 / 0x23D / 0x23E / 0x242 / 0x243 / 0x247 / 0x249 / 0x24A / 0x253 / 0x25D / 0x262 / 0x263 / 0x267 / 0x26A / 0x272 / 0x273 / 0x276 / 0x281 / 0x282 / 0x283 / 0x284 / 0x285 / 0x287 / 0x288 / 0x2A4 / 0x2A8 / 0x2B2 / 0x2B3 / 0x2B6 / 0x2C1 / 0x2C2 / 0x2C3 / 0x2C4 / 0x2D1 / 0x2D3 / 0x2E1 / 0x2E2 / 0x2E3 / 0x2E8 / 0x2F1 / 0x2F2 / 0x2F3 / 0x2F9 / 0x300-0x304 / 0x307 / 0x308 / 0x310 / 0x312 / 0x313 / 0x316 / 0x318 / 0x319 / 0x31E / 0x320 / 0x323 / 0x328 / 0x330 / 0x332 / 0x339 / 0x340 / 0x343 / 0x344 / 0x345 / 0x34A / 0x356 / 0x357 / 0x359 / 0x35A / 0x35B / 0x360 / 0x361 / 0x362 / 0x363 / 0x364 / 0x368 / 0x372 / 0x379 / 0x381 / 0x382 / 0x383 / 0x388 / 0x38A / 0x38B / 0x392 / 0x393 / 0x395 (Rear Oil Pump) / 0x396 (Front Oil Pump - AWD) / 0x399 / 0x39A / 0x3A1 / 0x3A2 / 0x3A3 / 0x3A4 / 0x3AA / 0x3B2 / 0x3B3 / 0x3B9 / 0x3C0 / 0x3C2 / 0x3C3 / 0x3C8 / 0x3C9 / 0x3D3 / 0x3D6 / 0x3D8 / 0x3D9 / 0x3DA / 0x3DB / 0x3E2 / 0x3E8 / 0x3E9 / 0x3F1 / 0x3F2 / 0x3F9 / 0x3FF / 0x409 / 0x41D / 0x421 / 0x422 / 0x423 / 0x428 / 0x439 / 0x448 / 0x458 / 0x473 / 0x481 / 0x4E2 / 0x4E3 / 0x505 (multiplexed) / 0x514 (multiplexed) / 0x518 / 0x51E (multiplexed) / 0x526 / 0x529 / 0x53E / 0x545 / 0x54F / 0x550 / 0x557 / 0x559 / 0x5D5 / 0x5F4 / 0x628 (UDS) / 0x629 (UDS) / 0x656 / 0x6C8 / 0x6E8 / 0x708 / 0x70A / 0x712 / 0x72A / 0x739 / 0x743 / 0x744 / 0x748 / 0x752 / 0x757 / 0x75D / 0x76A / 0x772 / 0x788 / 0x78A / 0x7A8 / 0x7AA / 0x7C8 / 0x7E8 / 0x7F1

**Notes for multiplexed messages:** Many messages (0x330, 0x3C4, 0x401, 0x405, 0x505, 0x514, 0x51E, 0x712, 0x72A, etc.) use an index in the first byte and cycle through ASCII strings (part numbers, VIN, serial numbers) or multiple data groups.

---

## Additional Notes from Spreadsheet

- **Total cell groups:** 96 groups (from 0x401), each with 46 2170 cells in parallel → total 4416 cells when connected in series.
- Many messages contain **checksums and counters** in the last bytes.
- **UDS messages** (0x628 / 0x629) are used for diagnostics between MCU and PCS.
- **VIN, part numbers, and serial numbers** are transmitted as ASCII in multiplexed messages.
- **Unix timestamp** is available in 0x528.
- **Brake temperatures**, **oil pump states**, **coolant flows**, and **multiple temperature sensors** are available for thermal management monitoring.

**End of document.**

This file documents the curated subset wired into VoltSentinel's core decoders.
For usage guides see [CAN_SIGNALS.md](./CAN_SIGNALS.md) and
[USER_GUIDE.md](./USER_GUIDE.md). Upstream source:
[joshwardell/model3dbc](https://github.com/joshwardell/model3dbc).

### Currently Implemented in the App

See `src/can/registry.ts` and the individual files under `src/can/messages/`. The following were prioritized and are live:

1. 0x257 (Speed)
2. 0x292 (SOC)
3. 0x108 / 0x186 (Torque)
4. 0x266 / 0x2E5 (Power)
5. 0x321 (Temps)
6. 0x3B6 (Odometer)
7. 0x118 (Gear / Drive State)
8. 0x132 (Battery Voltage/Current)
9. 0x33A (Range)
10. 0x252 (Power Limits)
11. 0x3D2 (Total Energy)

When adding support for additional messages, keep the bit definitions here in sync and add a corresponding `MessageDefinition` + registration.

---
