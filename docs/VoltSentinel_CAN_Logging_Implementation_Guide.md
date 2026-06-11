# VoltSentinel — CAN Logging System
## Professional Implementation Specification & Architecture Guide

> **User-facing guide:** [CAN_LOGGING.md](./CAN_LOGGING.md)  
> **Documentation index:** [README.md](./README.md)

**Version:** 1.0  
**Date:** 2026-06-09  
**Target:** React Native 0.85 + TypeScript (iOS 18+ / Android 14+)  
**Audience:** Contributors / implementers  
**Goal:** Implement a complete, professional CAN logging subsystem with start/pause/stop controls, intelligent session management, best-in-class file format for analysis, and seamless export — all while preserving the premium Tesla Liquid Glass UI and existing CAN pipeline.

This document is an **implementation specification**. End users should start with
[CAN_LOGGING.md](./CAN_LOGGING.md). Never commit personal session logs — see
[SECURITY.md](../SECURITY.md).

---

## 1. Executive Summary & Business Value

VoltSentinel already has a placeholder toggle for CAN logging in the Development section of Settings. Today we turn that into a **robust, user-friendly logging system** that power users and developers expect from a premium Tesla hacking tool.

**Objectives achieved by this spec:**
- Full **Start / Pause / Resume / Stop** controls with live visual feedback (pulsing recording indicator, stats).
- Automatic **session-based log management** (list, metadata, delete, bulk actions).
- **Best file format decision** backed by automotive standards research: Internal **JSONL** (simple, reliable, append-friendly on mobile) with powerful export options (CSV for analysis, ASC for Vector tools, future MF4).
- One-tap **export** for further analysis in Python (pandas, asammdf), Excel, CANoe/CANalyzer, etc.
- Deep integration into the existing decoder pipeline without performance impact.
- Maintains the exact Tesla 2026 aesthetic: Liquid Glass cards, accent theming, buttery reanimated stats, high-contrast controls.

**Outcome:** Users can record full driving/charging sessions, pause during stops, manage dozens of logs, and export perfectly structured data for deep analysis or community sharing — all from their phone, with zero external hardware beyond the S3XY Commander / Panda Wi-Fi adapter.

This positions VoltSentinel as not just a live monitor, but a serious **data acquisition tool** for Tesla enthusiasts, researchers, and tuners.

---

## 2. Current State Analysis

From `MAIN.md` and `README.md`:
- In **SettingsScreen → Development** section there is already a toggle labeled something like "CAN logging".
- The comment says: *"Toggle CAN logging (currently just a setting; wire up `console.log` or file writer as desired)"*.
- This is the exact hook we will expand.
- CAN data flows through: `CanService` → `pandaProtocol` → `CanDecoder.decodeBatch()` → `useVehicleStore.updateSignals()`.
- We have excellent mock support (inline + standalone UDP) — logging must work identically in mock and live modes for testing.
- File system access will use `expo-file-system` (standard, already aligned with other potential file features like custom CAN import).

**Gaps to close:**
- No actual writing, no session concept, no UI controls beyond a boolean toggle.
- No management UI for past logs.
- No export.
- No consideration of file format strategy.

We will evolve the existing toggle into a rich **CAN Logging** panel while keeping everything under Settings → Development (or promote to its own top-level Settings item if it grows large — recommend keeping in Development for v1 to avoid cluttering main Settings).

---

## 3. Research: Best File Format for CAN Logs (Mobile + Analysis)

### Automotive Industry Standards (2026)
- **MDF4 / MF4 (ASAM MDF 4.x)**: Gold standard today. Binary, highly compressed, supports raw CAN frames + decoded physical signals + time series + rich metadata + bus logging. Native support in Vector CANoe/CANalyzer, ETAS, MATLAB Vehicle Network Toolbox, Python `asammdf` (excellent library). Perfect for professional workflows.
- **BLF**: Vector binary logging format — compact.
- **ASC**: Vector ASCII text format — human readable, widely importable into Vector tools and many others.
- **TRC**: PEAK format.
- **CSV**: Extremely common for signal-level analysis (Excel, pandas, Plotly, Jupyter). Loses some raw frame details unless you log both.

### Constraints for React Native Mobile App
- Must be **easy and reliable to append** from JS on every decoded frame (CAN rates can be 100–1000+ msgs/sec on Tesla bus during active driving).
- `expo-file-system` (or react-native-fs) is the practical tool — supports append via `writeAsStringAsync` with `append` option or streaming.
- Binary formats like full MDF4 or BLF require complex writers or native modules. Implementing MDF4 writer in pure JS is heavy and error-prone for v1.
- Users want **immediate usability** (open in Excel) + **power-user compatibility** (Vector tools, Python scientific stack).

### Recommended Strategy (Professional Balance)

**Internal On-Device Format: JSON Lines (JSONL)**

**Why JSONL wins for VoltSentinel v1:**
- Trivial to implement with `expo-file-system` — just append one JSON object + `\n` per batch.
- Self-describing and versionable.
- Can contain **both raw frames and decoded signals** in the same stream (or separate sections).
- Easy to inspect (`tail -f`, `jq`).
- Streamable and memory-efficient.
- Python ecosystem loves it (`jsonlines` lib or simple `json.load` per line → pandas).
- Can embed full session metadata + custom message definitions at the top.
- Low risk, high maintainability.

**Export Options (on-device conversion where easy, companion script for advanced):**
1. **Native JSONL** (default export) — best fidelity, includes everything.
2. **Decoded Signals CSV** — flattened table with timestamp + all active signals (most users will love this for quick analysis/plotting).
3. **Vector ASC** — generated converter for import into CANoe/CANalyzer (text-based, good compatibility).
4. **Future (v2)**: Direct MF4 export or "Send to Python converter" that produces MDF4 via `asammdf` on desktop.

**Companion Script (included in repo):**
`scripts/voltsentinel-log-converter.py` — takes a session JSONL + optional DBC/custom defs → outputs CSV, ASC, or MDF4 using `asammdf` + `python-can` / `cantools`.

This gives users the **best of both worlds**: Simple & robust logging on the phone + professional-grade analysis files on export.

**Example JSONL structure (detailed in §6):**
```jsonl
{"type":"session_start","t":1712345678.000,"appVersion":"1.2.0","connection":"live","loadedCustomMessages":[...],"vehicleInfo":{...}}
{"type":"raw_frame","t":1712345678.123,"id":599,"data":"0a1b2c3d4e5f6071","dlc":8,"dir":"rx"}
{"type":"decoded_batch","t":1712345678.125,"signals":{"speedKph":87.4,"socUi":78.2,"rearTorqueNm":120.5,...}}
{"type":"session_end","t":1712345999.500,"stats":{"totalFrames":12450,"durationSec":321.5}}
```

---

## 4. High-Level Architecture

```
src/
├── services/
│   ├── LoggingService.ts              # NEW: Core logic (start/pause/stop, file I/O, batching, metadata)
│   └── CanService.ts                  # EXTEND: expose raw frames or hook for logging
├── store/
│   └── useLoggingStore.ts             # NEW: Zustand store (isLogging, isPaused, currentSession, stats, pastSessions list)
├── components/
│   └── logging/
│       ├── LoggingStatusCard.tsx      # NEW: Big status + live stats + control buttons (Tesla style)
│       ├── LogSessionCard.tsx         # NEW: Reusable card for past sessions list
│       └── ExportFormatSheet.tsx      # NEW: Action sheet for export format choice
├── screens/
│   └── SettingsScreen.tsx             # EXTEND: Development section → rich CAN Logging panel
├── can/
│   └── decoder.ts                     # EXTEND: Optional hook/callback when logging active to feed decoded data
├── config/
│   └── logging.ts                     # NEW: Constants (batch size, paths, max sessions, etc.)
└── scripts/
    └── voltsentinel-log-converter.py  # NEW: Desktop conversion tool (Python)
```

**Data Flow**
1. User taps **Start Logging** in Settings → Development.
2. `useLoggingStore.startSession()` creates new session folder + metadata + opens appendable `session.jsonl`.
3. `LoggingService` subscribes to decoder (or CanService raw frames + vehicle store updates).
4. On every decode batch (or raw frame): if logging && !paused → buffer → periodic flush to JSONL (batched for perf).
5. Live stats update in UI via Zustand (frames, elapsed, rate).
6. **Pause**: Stops writing, keeps session open.
7. **Stop**: Writes `session_end`, finalizes metadata, closes file, adds to `pastSessions` list (persisted).
8. Past sessions list loaded from persisted index + filesystem scan on Settings open (or on demand).
9. Export: User chooses format → `LoggingService.exportSession(sessionId, format)` generates the file (on-the-fly conversion for CSV/ASC) then shares via `expo-sharing`.

**Performance Notes**
- Batch writes (e.g. every 500ms or 100 frames) to avoid hammering FS.
- Use `FileSystem.getInfoAsync` + careful append.
- Logging is optional and gated — zero impact when off.
- In mock mode it works perfectly for demos/screenshots.

---

## 5. Detailed Implementation Steps (Phased & Ordered)

### Phase 0: Types, Constants, Store
1. Create `src/config/logging.ts`:
   - `LOGS_ROOT = `${FileSystem.documentDirectory}can_logs/``
   - `BATCH_FLUSH_INTERVAL_MS = 400`
   - `MAX_BATCH_SIZE = 150`
   - `MAX_SESSIONS_TO_KEEP = 50` (or warning)
   - Types: `LogSessionMetadata`, `RawFrameLogEntry`, `DecodedBatchLogEntry`, `SessionStartEntry`, etc.

2. Create `src/store/useLoggingStore.ts` (Zustand + persist for pastSessions index):
   - State: `isLogging: boolean`, `isPaused: boolean`, `currentSession: LogSessionMetadata | null`, `stats: { framesLogged, bytesWritten, startTime, duration }`, `pastSessions: LogSessionMetadata[]`
   - Actions: `startNewSession()`, `pauseSession()`, `resumeSession()`, `stopAndFinalizeSession()`, `deleteSession(id)`, `loadPastSessions()`, `updateLiveStats()`
   - Persist only the list of past sessions (lightweight metadata). Actual files live on disk.

### Phase 1: LoggingService (The Engine)
3. Create `src/services/LoggingService.ts`:
   - `async startSession(metadata: Partial<LogSessionMetadata>): Promise<string>` — creates folder `can_logs/<sessionId>/`, writes initial `metadata.json` + first JSONL line (`session_start`).
   - `pause()`, `resume()`.
   - `async appendRawFrame(frame: PandaFrame, timestamp: number)`
   - `async appendDecodedBatch(signals: Record<string, any>, timestamp: number)` — the rich one most users want.
   - Internal batch buffer + `setInterval` flusher.
   - `async finalizeSession()` — writes `session_end` + updates metadata.json with final stats.
   - `async exportSession(sessionId: string, format: 'jsonl' | 'csv' | 'asc'): Promise<string>` — returns path to generated export file ready for sharing.
   - Helper to generate CSV (flatten signals, header row with units) and simple ASC writer.
   - Storage helpers: `getSessionSize()`, `listAllSessions()`, `deleteSessionFiles()`.

   **Important integration point**: 
   - In `CanDecoder.decodeBatch()` or right after `useVehicleStore.updateSignals()`, add an optional callback or check `if (useLoggingStore.getState().isLogging && !paused) LoggingService.appendDecodedBatch(...)`.
   - Also expose raw frame path from `CanService` / `pandaProtocol` for full fidelity logging (optional but recommended — log both raw + decoded).

### Phase 2: UI — Settings Enhancement (Tesla Aesthetic)
4. In `SettingsScreen.tsx` (Development section):
   - Replace the simple boolean toggle with a beautiful **LoggingStatusCard** (Liquid Glass, prominent).
   - Inside the card:
     - Header: "CAN Bus Logging" with pulsing red dot when recording (reanimated).
     - Status line: `IDLE` | `RECORDING • 12.4k frames • 8m 32s` | `PAUSED`.
     - Big control buttons (row or stacked):
       - When idle: Large glowing **START LOGGING** button (accent color, Tesla-style).
       - When recording: **PAUSE** (or Resume if paused) + **STOP & SAVE** (destructive accent or red-tinted).
     - Live stats row (reanimated numbers): Elapsed time, Frames logged, Approx. file size, Data rate (f/s).
   - Below the card: **Past Sessions** header + scrollable list of `LogSessionCard` components.
     - Each card (Liquid Glass): Date/time, duration, frame count, file size, connection type badge (Live / Mock).
     - Tap card → opens detail modal or bottom sheet with more info + **Export** and **Delete** actions.
     - Export opens `ExportFormatSheet` (ActionSheet with JSONL / Decoded CSV / Vector ASC options).
   - Add helper text: "Logs are stored locally. Export for analysis in Python, Excel, or Vector tools. Use the companion converter script for MDF4."

5. Create reusable components:
   - `LoggingStatusCard.tsx` — self-contained, uses `useLoggingStore` selectors.
   - `LogSessionCard.tsx` — displays metadata nicely, with accent border when recent.
   - `ExportFormatSheet.tsx` — uses `ActionSheet` or custom Liquid Glass modal with three big buttons.

### Phase 3: Wiring & Lifecycle
6. In root `AppShell.tsx` or on Settings mount:
   - Call `useLoggingStore.getState().loadPastSessions()` (scans filesystem or uses persisted index + validation).

7. Hook logging into CAN pipeline (minimal change):
   - Best place: After successful decode in `decoder.ts`, or create a small `LoggingBridge` that subscribes to store changes when logging is active.
   - For raw frames: Extend `CanService` with an optional `onRawFrame` callback that LoggingService can register.

8. Handle app lifecycle:
   - On app background/foreground: If logging was active, consider auto-pausing or continuing (document decision: recommend auto-pause with notification for v1 to avoid incomplete logs).
   - On crash/unexpected close: On next launch, detect incomplete sessions and offer to finalize or discard.

### Phase 4: Polish, Storage, Error Handling
9. Storage management:
   - On Settings open or periodically: Calculate total logs size, show warning banner if > 500MB or low device storage.
   - "Delete All Logs" button with confirm (big red).

10. Error handling (premium UX):
    - FS write failures → toast "Logging paused due to storage error" + auto-pause.
    - Corrupt session → graceful skip + log warning.
    - Export failure → clear message + fallback to JSONL.

11. Testing:
    - Use mock adapter heavily: Start logging in mock driving/charging, stop, export CSV, verify data looks correct in spreadsheet.
    - Test pause/resume mid-session.
    - Test with custom CAN messages loaded (metadata should include them).
    - Performance test: 10+ min mock session, check UI remains 60fps.

---

## 6. File Format Specification (JSONL)

**Session folder structure:**
```
can_logs/
└── 2026-06-09T210634Z_drive-to-mountains/
    ├── metadata.json
    └── session.jsonl
```

**metadata.json** (human + machine readable):
```json
{
  "sessionId": "2026-06-09T210634Z_drive-to-mountains",
  "startTime": "2026-06-09T21:06:34.000Z",
  "endTime": "2026-06-09T21:12:11.000Z",
  "appVersion": "1.2.0",
  "connectionMode": "live",
  "adapterHost": "192.168.4.1",
  "loadedCustomMessages": ["0x401_CellVoltages", ...],
  "vehicleInfo": { "vinPrefix": "5YJ3...", "odometerStart": 45231.2 },
  "stats": { "totalRawFrames": 87420, "totalDecodedBatches": 12450, "durationSec": 337, "approxSizeBytes": 12400000 }
}
```

**session.jsonl** (append-only):
```jsonl
{"type":"session_start","t":1712345678.000,"appVersion":"1.2.0",...}
{"type":"raw_frame","t":1712345678.123,"id":599,"data":"a1b2c3d4e5f60718","dlc":8}
{"type":"decoded_batch","t":1712345678.125,"signals":{"speedKph":87.3,"speedMph":54.2,"socUi":78.5,"rearTorqueActualNm":145.2,"batteryTempC":32.1,...}}
{"type":"raw_frame","t":1712345678.143,"id":0x292,"data":"..."}
...
{"type":"session_end","t":1712345999.500,"stats":{...}}
```

**Notes:**
- Timestamps are high-resolution Unix epoch (seconds with ms decimal).
- `decoded_batch` is the most valuable for analysis — it mirrors exactly what the UI shows.
- Raw frames allow perfect replay or deeper reverse-engineering later.
- When custom messages are active, their signal names are included naturally in decoded batches.

---

## 7. Export & Analysis Workflow (User Experience)

1. User stops logging → session appears in Past Sessions.
2. Taps Export → chooses:
   - **Decoded Signals CSV** (recommended for most) → opens in Numbers/Excel/Google Sheets instantly. Columns: `timestamp, speed_kph, soc_ui, rear_torque_nm, front_power_kw, battery_temp_c, ...`
   - **Full JSONL** → for scripts or custom tools.
   - **Vector ASC** → import directly into CANoe for professional bus analysis.
3. Advanced users run the included `scripts/voltsentinel-log-converter.py session.jsonl --format=mf4 --output=session.mf4` to get full MDF4 with proper signal scaling and compression.

This workflow is **exactly** what serious Tesla hackers and engineers need.

---

## 8. Future Roadmap (Documented)

- v2: Native MDF4 writer (or integrate lightweight JS MDF writer) for direct professional export.
- Background logging with proper iOS background task / Android foreground service (complex but valuable for long trips).
- Per-signal logging filters (only log what user cares about to save space).
- Cloud upload option (optional, privacy-first) or direct share to GitHub gist / community database.
- Integration with RaccBuddy or other agents: "Auto-log interesting events".
- Real-time log streaming over WebSocket for desktop companion app.

---

## 9. Success Criteria (Definition of Done)

- [ ] Existing Development toggle is replaced by rich LoggingStatusCard with Start/Pause/Stop and live stats.
- [ ] Logging works in both Live (S3XY/Panda) and all Mock modes.
- [ ] JSONL files are correctly written with raw + decoded data + proper metadata.
- [ ] Past sessions list shows all previous logs with correct info; delete and export work.
- [ ] Export produces valid, usable CSV and ASC files that open correctly in target tools.
- [ ] UI is pure Tesla Liquid Glass premium quality (no jank, beautiful animations, proper theming).
- [ ] Zero regression on existing CAN decoding / dashboard / performance.
- [ ] Storage warnings and error handling are user-friendly.
- [ ] Companion Python converter script is present and documented in README.

---

## 10. Quick Reference for Build Agent

**Start coding here:**
1. `src/config/logging.ts` + types
2. `src/store/useLoggingStore.ts`
3. `src/services/LoggingService.ts` (biggest piece — file I/O + batching)
4. Update `SettingsScreen.tsx` Development section with new card + list
5. Create the three small UI components
6. Wire the append hooks into `decoder.ts` / `CanService.ts`
7. Add export format logic + sharing
8. Test heavily with mocks
9. Update `MAIN.md` and add section to README about logging

**Key integration points (minimal surface area):**
- Settings UI (already has Development section)
- Decoder pipeline (one conditional append)
- FileSystem + Sharing (standard Expo modules)

This feature turns VoltSentinel from a great live viewer into a serious **portable CAN data logger** that feels native to the Tesla ecosystem.

**Make the recording indicator pulse like a Tesla camera record light. Make the stats feel alive. Make export feel magical.**

⚡ Ready for implementation.

---

*End of Specification — Built with care for the Tesla hacking community.*