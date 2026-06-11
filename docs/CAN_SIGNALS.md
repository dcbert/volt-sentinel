# CAN Signals

What VoltSentinel decodes, where the definitions come from, and how to extend them.

---

## Attribution (read this first)

Core signal **bit positions, scales, and offsets** are derived from the Tesla
community DBC maintained by **Josh Wardell**:

**[github.com/joshwardell/model3dbc](https://github.com/joshwardell/model3dbc)** (MIT)

VoltSentinel implements a **curated high-value subset** for live dashboard use.
For the full message catalog, always refer to the latest upstream DBC.

Additional community resources:

| Project | Role |
|---------|------|
| [commaai/opendbc](https://github.com/commaai/opendbc) | Broader Tesla DBC ecosystem, firmware decode tooling |
| [onyx-m2/onyx-m2-dbc](https://github.com/onyx-m2/onyx-m2-dbc) | Highland / refreshed platform definitions |

Full credits: [ATTRIBUTION.md](../ATTRIBUTION.md)

The bundled `examples/tesla_model3.dbc` is a development snapshot. Convert it to
VoltSentinel JSON with `scripts/dbc-converter.py` (requires Python + cantools).

---

## Core registry (built-in decoders)

Registered in `src/can/registry.ts`. Each message has a dedicated file under
`src/can/messages/`.

| CAN ID | Message | Key outputs |
|--------|---------|-------------|
| `0x257` | Vehicle Speed | `speedKph`, `speedMph`, `uiSpeed` |
| `0x292` | State of Charge | `socUi`, `socMin`, `socMax`, `socAvg` |
| `0x108` | Rear Motor | `rearTorqueRequest`, `rearTorqueActual` |
| `0x186` | Front Motor (AWD) | `frontTorqueRequest`, `frontTorqueActual` |
| `0x1D8` | DIS Torque (Highland) | Unified drivetrain torque (Highland path) |
| `0x266` | Rear Power | `rearPowerKw` |
| `0x2E5` | Front Power (AWD) | `frontPowerKw` |
| `0x252` | Power Limits | `regenPowerLimitKw`, `dischargePowerLimitKw` |
| `0x3D2` | Total Energy | `totalDischargeKwh`, `totalChargeKwh` |
| `0x321` | Temperatures | `batteryTempC`, `coolantTempPowertrainC`, `ambientTempC` |
| `0x118` | Drive State | `gear`, `driveState`, `pedalPosition`, `brakePedal` |
| `0x33A` | Range | `estimatedRangeKm`, `estimatedRangeMi` |
| `0x132` | Battery V/I | `batteryVoltage`, `batteryCurrent` |
| `0x3B6` | Odometer | `odometerKm` |

### Bit-level reference

Per-signal start bits, lengths, scales, and notes:
[CAN_PACKETS_REFERENCE.md](./CAN_PACKETS_REFERENCE.md)

### Highland / platform detection

`src/can/vehicleProfile.ts` watches `0x405` (VIN mux) and `0x7FF` (car config)
to detect Model 3 Highland, drivetrain, and chassis type. Decoders apply
Highland-specific layouts where needed (e.g. `0x1D8` DIS torque, `0x292` SOC bit
10).

---

## Custom signals (runtime import)

Users can import **JSON definition packs** for hundreds of additional messages
without rebuilding the app. These decode through the generic path in
`src/can/genericDecoder.ts` and appear in:

- Signal Browser
- Monitored signals (Status tab)
- Custom dashboard cards
- Charts
- CAN logging exports

Guide: [Custom CAN Messages](./CUSTOM_CAN.md)

---

## Data flow

```
UDP / Mock frames
    → pandaProtocol.parsePandaPacket()
    → CanDecoder.decodeBatch()
        → core registry (typed apply functions)
        → custom registry (generic numeric decode)
    → useVehicleStore.updateSignals()
    → UI (Dashboard, Status, Charts, …)
```

Chart history samples the vehicle store at 2 Hz via `chartBridge.ts` (parallel
path, does not affect decode latency).

---

## Adding a new **core** message (code change)

For signals that need special parsing (gear enums, checksums, multi-field logic):

1. **Verify bits** against [model3dbc](https://github.com/joshwardell/model3dbc)
   or document another authoritative source in your PR.

2. Create `src/can/messages/myMessage.ts`:

```typescript
import type {MessageDefinition} from '../../types/can';

export const MSG_MY: MessageDefinition = {
  id: 0x123,
  name: 'MyMessage',
  signals: [
    {name: 'raw', startBit: 0, length: 16, type: 'unsigned', scale: 0.1},
  ],
  apply: values => ({
    myField: values.raw,
  }),
};
```

3. Register in `src/can/registry.ts`:

```typescript
import {MSG_MY} from './messages/myMessage';
// …
[MSG_MY.id, MSG_MY],
```

4. Add fields to `VehicleSignalUpdate` in `src/types/can.ts` and initial state in
   `useVehicleStore.ts` if surfacing in UI.

5. Add test in `__tests__/can/` with a known hex payload.

6. Update `docs/CAN_PACKETS_REFERENCE.md` and mention upstream source in PR.

---

## Adding signals **without** code (JSON import)

For standard numeric signals:

1. Convert DBC → JSON: `python scripts/dbc-converter.py examples/tesla_model3.dbc`
2. Trim/edit the output or craft a small pack by hand.
3. Import in app: Settings → Custom CAN Messages → Import.

Schema validated by Zod in `src/can/validation/customMessageSchema.ts`.

---

## Virtual chart signals

Charts support computed keys not stored directly on the vehicle bus:

| Key | Computation |
|-----|-------------|
| `totalPowerKw` | `rearPowerKw + frontPowerKw` |
| `speed` | `speedKph` or `speedMph` per unit setting |

Defined in `src/utils/chartSignals.ts`.

---

## Related

- [ATTRIBUTION.md](../ATTRIBUTION.md)
- [Custom CAN Messages](./CUSTOM_CAN.md)
- [Development Guide](./DEVELOPMENT.md)
- [CAN Packets Reference](./CAN_PACKETS_REFERENCE.md)