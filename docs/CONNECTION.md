# Connection & Hardware

How VoltSentinel talks to your car (or mock data), and how to troubleshoot.

---

## Supported hardware

VoltSentinel uses the **Panda UDP protocol** on port **1338**, compatible with:

- **S3XY Commander** and similar Wi-Fi OBD adapters
- **comma.ai Panda** devices exposed over Wi-Fi UDP
- Any adapter that implements the same keepalive + subscribe + 16-byte frame batching

Default address when the adapter runs its own access point:

```
Host: 192.168.4.1
Port: 1338
```

Change host/port in **Settings → Connection** if your adapter uses a different IP
on your home network.

---

## Panda UDP protocol (summary)

VoltSentinel implements the client side in `src/services/CanService.ts` and
`src/services/pandaProtocol.ts`.

### Connection sequence

```
App                          Adapter (UDP :1338)
 |                                |
 |-------- "ehllo" -------------->|   keepalive (every ~5s)
 |<------- ACK frame -------------|
 |-------- subscribe (0x0F…) ---->|   list of CAN IDs to forward
 |<------- CAN batches -----------|   16-byte framed messages
 |<------- ACK (optional) --------|
```

### Wire format

Each on-wire message is **16 bytes**:

| Offset | Content |
|--------|---------|
| 0–3 | CAN ID (little-endian) |
| 4 | Bus ID |
| 5 | Data length (DLC) |
| 6–13 | Payload (up to 8 bytes) |
| 14–15 | Reserved |

Batches pack multiple 16-byte records. The parser strips ACK frames (`id == 6`,
`busId == 15`) automatically.

### Subscribed IDs

On connect, VoltSentinel subscribes to all IDs in the **core registry** plus
any **enabled custom messages**. See `CAN_SUBSCRIBE_IDS` in `src/can/registry.ts`.

---

## Connection modes

### 1. Live adapter

**When:** Real vehicle + Wi-Fi OBD hardware.

**Setup:**

1. Power the adapter and connect your phone to its Wi-Fi (or same LAN).
2. Settings → Connection → **Live adapter**.
3. Confirm host `192.168.4.1` and port `1338` (or your adapter's IP).
4. Connect tab → **CONNECT TO OBD**.

**Expected behavior:** Status dot turns green; speed, SOC, and power update live.

### 2. Inline mock

**When:** Development, demos, screenshots, CI — no network.

**Setup:** Settings → Connection → **Inline mock**.

The built-in `vehicleSimulator` generates physically encoded CAN frames every
100 ms and injects them through the same decoder path as live data.

**Scenarios** (Settings → Development):

| Scenario | Behavior |
|----------|----------|
| `driving` | Speed waves, regen/brake phases, torque, SOC drift |
| `charging` | Negative power, rising SOC, warmer battery |
| `parked` | Zero speed, idle SOC, minimal current |

### 3. Mock server

**When:** Physical device testing, multi-client dev, session replay.

**Setup:**

```bash
# Terminal 1 — start UDP server
npm run mock:adapter

# Optional: replay a captured session instead of inline simulation
MOCK_REPLAY_FILE=./examples/mock-drive-session.jsonl npm run mock:adapter

# Terminal 2 — run app, Settings → Mock server, then Connect
npm run ios   # or android
```

**Simulator host hints** (printed by the server):

| Platform | Typical host |
|----------|--------------|
| iOS Simulator | `127.0.0.1` |
| Android Emulator | `10.0.2.2` |
| Physical device (same LAN) | Your Mac's LAN IP |

### Environment variables

Copy `.env.example` to `.env` for local overrides:

| Variable | Default | Description |
|----------|---------|-------------|
| `MOCK_ADAPTER_HOST` | `0.0.0.0` | Bind address for mock server |
| `MOCK_ADAPTER_PORT` | `1338` | UDP port |
| `MOCK_REPLAY_FILE` | `examples/mock-drive-session.jsonl` | JSONL replay source |
| `MOCK_REPLAY_SPEED` | `1` | Replay speed multiplier |
| `MOCK_SCENARIO` | `driving` | Inline scenario when not replaying |

---

## Session replay

The mock server can replay **JSONL session logs** (same format as CAN logging
export). The bundled `examples/mock-drive-session.jsonl` is synthetic — safe for
public use.

To replay your own capture locally:

```bash
MOCK_REPLAY_FILE=./my-drive.jsonl npm run mock:adapter
```

**Do not commit** personal session files. They may contain VIN, odometer, and GPS
data. See `.gitignore` and [SECURITY.md](../SECURITY.md).

Regenerate the public example:

```bash
npm run generate:mock-replay
```

---

## Troubleshooting

| Symptom | Things to check |
|---------|-----------------|
| Connect hangs | Phone on adapter Wi-Fi? Correct IP? Firewall blocking UDP 1338? |
| Connected but no data | Adapter powered? Car awake (not deep sleep)? Try reconnect. |
| Mock server unreachable | iOS sim → `127.0.0.1`; Android emu → `10.0.2.2`; device → LAN IP |
| Data stops after a while | Keepalive — app sends `ehllo` periodically; check adapter logs |
| Wrong values after firmware update | Community DBC may lag — import updated pack via Custom CAN |

### Reconnect

Settings → **Reconnect** disconnects, applies host/port, and reconnects using
the current mock mode.

### Audio / screen

- Connect/disconnect **sounds** confirm state changes without looking at the screen.
- **Keep awake** prevents dimming during active monitoring.

---

## Security & privacy

- Adapter traffic stays on your local network.
- VoltSentinel does not upload CAN data to any cloud service.
- Exported logs are stored on your device until you share them.

---

## Related

- [User Guide](./USER_GUIDE.md)
- [CAN Signals](./CAN_SIGNALS.md)
- [Development Guide](./DEVELOPMENT.md) — `CanService`, `pandaProtocol` internals