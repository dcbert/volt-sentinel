# Custom CAN Messages

Load, decode, and display arbitrary Tesla CAN signals without rebuilding the app.

---

## Why custom messages?

Tesla firmware evolves constantly. The community discovers new signals faster than
any single app can ship updates. VoltSentinel's **Custom CAN** subsystem lets you:

- Import JSON definition packs (from DBC conversion or hand-authored)
- Decode hundreds of messages alongside the built-in core set
- Browse, search, and pin signals on the Status tab
- Bind any signal to dashboard cards or live charts
- Export your pack to share with others

Core messages (speed, SOC, gear, etc.) remain **hardcoded** for correctness.
Everything else uses a fast **generic decoder**.

![Custom CAN Messages screen](./images/custom-can-messages-portrait.png)

![Signal Browser — search and pin imported signals](./images/signal-browser-portrait.png)

---

## JSON format (VoltSentinel Custom CAN v1)

```json
{
  "version": "1.0",
  "app": "VoltSentinel",
  "description": "My extended pack",
  "exportedAt": "2026-06-11T12:00:00.000Z",
  "messages": [
    {
      "id": "0x312",
      "name": "BMS_thermalStatus",
      "dlc": 8,
      "category": "Battery",
      "signals": [
        {
          "name": "BMS_packTemp",
          "startBit": 0,
          "bitLength": 10,
          "isSigned": false,
          "byteOrder": "motorola",
          "scale": 0.125,
          "offset": -40,
          "unit": "°C"
        }
      ]
    }
  ]
}
```

### Field rules

| Field | Notes |
|-------|-------|
| `id` | Hex string (`"0x312"`) or integer (`786`) |
| `name` | Unique message name (used in signal keys) |
| `dlc` | 1–8 bytes |
| `signals[].startBit` | 0-based, message-relative |
| `byteOrder` | `"motorola"` (big-endian) or `"intel"` (little-endian) |
| `valueTable` | Optional enum map `{ "0": "OFF", "1": "ON" }` |

Validation: `src/can/validation/customMessageSchema.ts` (Zod).

**Limits (v1):** No multiplexer support in custom path. IDs must not collide with
core registry (`0x257`, `0x292`, etc.).

---

## Converting from DBC

The community DBC lives at [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc).
A bundled copy is at `examples/tesla_model3.dbc`.

```bash
# Requires Python 3 + cantools (see scripts/venv or pip install cantools)
python scripts/dbc-converter.py examples/tesla_model3.dbc -o my-pack.json
```

This produces a large JSON file (`scripts/voltsentinel-registry.json` is an
example output). Trim to the messages you need before importing on mobile.

---

## In-app workflow

### Import

1. Settings → **Custom CAN Messages**
2. Tap **Import** → pick a `.json` file
3. Messages merge into your library (duplicates by ID are rejected)

### Enable / disable

Toggle individual messages on the Custom CAN screen. Only **enabled** messages
are subscribed on the bus and decoded.

### Export

Export your full custom library or a single message — share with the community
via GitHub, forums, etc.

### Reset

**Reset all** removes every custom message and clears monitored pins that
referenced them.

---

## Signal Browser

Settings → **Signal Browser** (or Status → Browse signals)

- Search by name, message, category
- Filter core vs custom
- Tap a signal → view live value, unit, last update
- **Monitor** — pin to Status tab
- **Add to dashboard** — creates a custom metric card

Signal keys use the format `MessageName.signalName` (e.g.
`BMS_thermalStatus.BMS_packTemp`).

---

## Dashboard integration

1. Settings → Dashboard Layout → **Add custom metric**
2. Pick signal from modal
3. Reorder and toggle like any core card

Custom cards read live values from `useVehicleStore.customSignals`.

---

## Charts integration

Charts tab → tap a slot → pick any custom signal from the same searchable list.

---

## Storage

Custom definitions persist in `useSettingsStore` (AsyncStorage):

- `customCANMessages` — array of `CustomMessageDef`
- `customCANVersion` — bump on full replace
- `monitoredSignalKeys` — pruned automatically when messages are removed

On app boot, `customCANService.bootstrapFromSettings()` registers enabled
messages with the decoder and updates the subscribe list.

---

## Example pack

`examples/voltsentinel-custom-battery-thermal.json` — small importable demo.

---

## Implementation detail

For schema internals, decoder routing, and UI component map, see:
[VoltSentinel_Custom_CAN_Messages_Implementation_Guide.md](./VoltSentinel_Custom_CAN_Messages_Implementation_Guide.md)

---

## Related

- [CAN Signals](./CAN_SIGNALS.md) — core registry + attribution
- [ATTRIBUTION.md](../ATTRIBUTION.md)
- [examples/README.md](../examples/README.md)