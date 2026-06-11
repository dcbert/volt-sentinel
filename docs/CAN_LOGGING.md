# CAN Session Logging

Record, manage, and export CAN bus sessions from your phone.

---

## Overview

VoltSentinel logs both **raw CAN frames** and **decoded signal batches** to
on-device JSONL files. Use logging for:

- Post-drive analysis in Python, Excel, or Vector tools
- Sharing anonymized traces with the community
- Feeding the mock adapter replay (`MOCK_REPLAY_FILE`)
- Validating new signal definitions

Logging works identically in **live**, **inline mock**, and **mock server** modes.

![Development panel — mock modes and start logging](./images/development-mock-logging-portrait.png)

![Active recording session with live stats](./images/can-logging-recording-portrait.png)

---

## Quick start

1. Connect to OBD (live or mock).
2. Settings → **CAN Logging** section.
3. Tap **Start recording**.
4. Drive, charge, or run a mock scenario.
5. Tap **Stop** when done.
6. Tap the session card → **Export** (JSONL, CSV, or ASC).

---

## Controls

| Action | Behavior |
|--------|----------|
| **Start** | Creates new session directory, writes `session.jsonl` |
| **Pause** | Stops appending (adapter still connected) |
| **Resume** | Continues same session |
| **Stop** | Finalizes metadata, moves to past sessions list |

**Auto-pause:** When the app backgrounds, an active session pauses automatically
to avoid gaps and save battery.

---

## What gets logged

Each `session.jsonl` is **JSON Lines** — one JSON object per line.

### Line types

| Type | Content |
|------|---------|
| `session_start` | App version, connection mode, custom message list, vehicle info snapshot |
| `raw_frame` | `{t, id, data, dlc}` — hex payload, RX direction |
| `decoded_batch` | `{t, signals: {speedKph, socUi, …}}` — merged core + custom values |
| `session_end` | Final stats (frame count, duration, bytes) |

### Metadata sidecar

`metadata.json` per session — id, timestamps, stats, incomplete flag.

Storage root: app documents directory / `can_logs/` (see `src/config/logging.ts`).

---

## Session list

Settings shows past sessions with:

- Start time and duration
- Raw frame count and approximate size
- Connection mode (live / mock)
- Delete individual sessions or **Delete all**

Retention: up to **50 sessions** (oldest pruned). Storage warning at ~500 MB.

---

## Export formats

| Format | Best for |
|--------|----------|
| **JSONL** | Full fidelity, replay, `jq`, Python `jsonlines` |
| **CSV** | Excel, Numbers, Google Sheets, pandas |
| **ASC** | Vector CANalyzer / CANoe import (ASCII trace) |

Export uses `react-native-share` — AirDrop, Files, email, etc.

### Python analysis sketch

```python
import json
import pandas as pd

rows = []
with open("session.jsonl") as f:
    for line in f:
        entry = json.loads(line)
        if entry["type"] == "decoded_batch":
            row = {"t": entry["t"], **entry["signals"]}
            rows.append(row)

df = pd.DataFrame(rows)
df.plot(x="t", y=["speedKph", "socUi"])
```

Converter script: `scripts/voltsentinel-log-converter.py`

---

## Privacy warning

Session logs can contain:

- **VIN** (from `0x405` frames)
- **Odometer** and precise driving patterns
- **GPS-related** signals if custom packs include them

**Never commit personal logs to git** or post them publicly without
anonymization. VoltSentinel ships only a **synthetic** example:
`examples/mock-drive-session.jsonl`.

See [SECURITY.md](../SECURITY.md).

---

## Mock replay integration

Replay a logged session through the UDP mock server:

```bash
MOCK_REPLAY_FILE=./exported-session.jsonl npm run mock:adapter
```

The app connects in Mock server mode and receives the same frames as the
original capture.

---

## Architecture

| Component | Role |
|-----------|------|
| `LoggingService` | File I/O, batching, export |
| `loggingBridge.ts` | Hooks decode pipeline → logger |
| `useLoggingStore` | UI state, session list, live stats |
| `LoggingStatusCard` | Start/pause/stop controls |
| `LogSessionCard` | Past session row |
| `ExportFormatSheet` | Format picker |

Flush interval: **400 ms** batches, max **150 frames** per write.

---

## Implementation detail

Full spec: [VoltSentinel_CAN_Logging_Implementation_Guide.md](./VoltSentinel_CAN_Logging_Implementation_Guide.md)

---

## Related

- [Connection & Hardware](./CONNECTION.md) — replay via mock server
- [User Guide](./USER_GUIDE.md)
- [Development Guide](./DEVELOPMENT.md)