# VoltSentinel — Custom CAN Messages System
## Professional Implementation Specification & Architecture Guide

> **User-facing guide:** [CUSTOM_CAN.md](./CUSTOM_CAN.md)  
> **Documentation index:** [README.md](./README.md)

**Version:** 1.0  
**Date:** 2026-06-09  
**Target:** React Native 0.85 + TypeScript (iOS 18+ / Android 14+)  
**Audience:** Contributors / implementers  
**Goal:** Make VoltSentinel the most customizable, future-proof Tesla CAN monitor on mobile by allowing users to **load, manage, export, and integrate arbitrary CAN message/signal definitions at runtime** — with zero code changes — while preserving premium Liquid Glass Tesla aesthetic, type safety where possible, performance, and maintainability.

This document is an **implementation specification**. End users should start with
[CUSTOM_CAN.md](./CUSTOM_CAN.md). Signal definitions should cite
[joshwardell/model3dbc](https://github.com/joshwardell/model3dbc).

---

## 1. Executive Summary & Business Value

VoltSentinel already delivers stunning real-time CAN decoding for the most critical Tesla Model 3/Y signals via a registry-driven architecture. However, the Tesla CAN bus evolves with firmware, community reverse-engineering continuously uncovers new signals (cell voltages, detailed thermal, steering, oil pumps, etc.), and power users want to experiment with custom or extended DBC-derived definitions.

**Current limitation:** All messages are hardcoded in `src/can/messages/*.ts` + static registry. Adding a new signal requires code change, rebuild, and App Store update.

**Solution:** Introduce a **first-class Custom CAN Messages subsystem** that:

- Allows users to **import/export JSON definition files** (simple, validated schema).
- Dynamically registers and decodes additional messages/signals alongside core ones.
- Surfaces every decoded signal (core + custom) in a beautiful **Signal Explorer** inside Vehicle Status.
- Lets users **bind any signal** (core or custom) to the Dashboard via new "Custom Metric" cards — fully persisted, reorderable, themable.
- Maintains the exact same Panda UDP path, Liquid Glass UI language, accent themes, and buttery reanimated performance.
- Is **extensible by design**: easy to later add DBC import, in-app editor, per-signal alerts, history graphs, or community signal pack sharing.

**Outcome:** Users can instantly add support for new firmware signals, create personal "track day" dashboards, or import community packs. The app becomes a living platform instead of a static binary.

**Non-goals for v1:**
- Full DBC text parser (too heavy; provide external converter instead).
- In-app visual signal editor (future).
- Multiplexed message full support or checksum validation in custom path (core messages keep their special logic).

---

## 2. Current Architecture Analysis (What We Extend)

From `README.md`, `MAIN.md`, and `CAN_PACKETS_REFERENCE.md`:

### Core CAN Layer (Do Not Break)
- `src/can/bitExtractor.ts` — Low-level `readBits()`, `toSigned()`, `parseGear()`, `parseDriveState()`.
- `src/can/messages/*.ts` (one per high-value ID) — Export `MessageDefinition` objects containing bit specs + an `apply(decodedValues) => Partial<VehicleSignalUpdate>` function.
- `src/can/registry.ts` — Central `CAN_MESSAGE_REGISTRY: MessageDefinition[]`.
- `src/can/decoder.ts` — `CanDecoder` class with `decodeBatch(frames)` that routes frames to matching message definitions and calls their `apply`.
- `src/services/CanService.ts` + `pandaProtocol.ts` — UDP socket, keepalive (`ehllo`), subscribe, ACK, 16-byte Panda framing.
- `src/mock/*` — Excellent deterministic simulator used by both inline and standalone mock adapter.

### State & UI Layer
- `src/store/useVehicleStore.ts` — Zustand store with typed `VehicleSignalUpdate` interface + `updateSignals(partial)`. All live values live here.
- `src/store/useSettingsStore.ts` — Persisted prefs + `dashboardCards: {id, visible, order}[]`.
- `src/config/dashboardLayout.ts` — `DASHBOARD_CARD_IDS`, `DEFAULT_DASHBOARD_CARDS`, labels.
- `src/components/dashboard/DashboardCard.tsx` — `getCardContent(id)` switch that renders specific cards (SOC with BatteryRing, Range, Torque, Temps, Gear, Odometer...).
- `src/screens/VehicleStatusScreen.tsx` — Grouped Liquid Glass sections (Drive/Controls, Temperatures, Torque, Battery & Odometer).
- `src/screens/SettingsScreen.tsx` — Already has "Dashboard Layout" editor (toggle + reorder).

### Design System (Must Match Exactly)
- `@callstack/liquid-glass` cards with `mode="regular" | "prominent"`, `tintColor`.
- `src/theme/` — `palette` (deep space black `#0A0E17`), `ACCENT_COLORS` (Cyan default, Blue, Violet, Green), typography, spacing.
- Reanimated + react-native-svg gauges.
- `GridBackground`, `GlowButton`, `ConnectionDot`.

**Key Insight for Extensibility:**  
Core messages stay **typed and special-cased** (gear enums, driveState, checksum-aware). Custom messages use a **generic numeric + valueTable path**. This hybrid keeps performance and correctness for critical paths while opening the floodgates for everything else.

---

## 3. Recommended File Format: VoltSentinel Custom CAN JSON Schema v1.0

### Rationale (Why Not Raw DBC?)
- **DBC** is powerful but complex (Motorola/Intel endianness, multiplexers `M|m`, value tables `VAL_`, comments, attributes, 29-bit extended IDs, sender/receiver). A robust pure-JS DBC parser is ~500-1000 LOC and error-prone on edge cases. Tesla community DBCs (joshwardell/model3dbc, onyx-m2, commaai/opendbc) are excellent but would require significant engineering for v1.
- **JSON** is:
  - Native, tiny parser, instant validation with Zod.
  - Human-readable/editable in any text editor or VS Code with schema.
  - Easy to pretty-print, diff, share, version-control.
  - Perfect for mobile (AsyncStorage, document picker).
  - We can later add a **Python converter script** (`scripts/dbc-to-voltsentinel-json.py`) using `cantools` or regex that users run on desktop to convert any DBC → our JSON.
- Users already have `CAN_PACKETS_REFERENCE.md` + the Google Sheet/PDF as source of truth. They (or community) can create JSON packs quickly.
- Future-proof: We can add `format: "dbc" | "voltsentinel-json"` and a pluggable parser registry later without breaking v1 files.

### Official Schema (Strict)

```json
{
  "$schema": "https://voltsentinel.app/schemas/custom-can-v1.json",
  "version": "1.0",
  "app": "VoltSentinel",
  "exportedAt": "2026-06-09T21:34:00.000Z",
  "description": "Extended battery thermal + new firmware signals for 2026.12+",
  "messages": [
    {
      "id": 599,                    // decimal (preferred) OR hex string "0x257"
      "name": "VehicleSpeedExtended",
      "dlc": 8,
      "category": "Drivetrain",     // UI grouping hint: Battery | Drivetrain | Chassis | Thermal | BMS | etc.
      "enabled": true,
      "signals": [
        {
          "name": "speedKph",
          "startBit": 12,
          "bitLength": 12,
          "isSigned": false,
          "byteOrder": "motorola",  // or "intel" (default motorola to match most Tesla docs)
          "scale": 0.08,
          "offset": -40,
          "unit": "km/h",
          "min": 0,
          "max": 250,
          "precision": 1            // UI display hint
        },
        {
          "name": "uiSpeed",
          "startBit": 24,
          "bitLength": 8,
          "isSigned": false,
          "byteOrder": "motorola",
          "scale": 1,
          "offset": 0,
          "unit": ""
          // valueTable omitted when not needed (optional in schema)
        },
        {
          "name": "gear",
          "startBit": 21,
          "bitLength": 3,
          "isSigned": false,
          "byteOrder": "motorola",
          "scale": 1,
          "offset": 0,
          "unit": "",
          "valueTable": {
            "1": "P",
            "2": "R",
            "3": "N",
            "4": "D",
            "7": "Idle"
          }
        }
      ]
    }
  ]
}
```

**Rules enforced by Zod validator:**
- `id`: number (decimal) or string matching `^0x[0-9A-Fa-f]+$` (parser normalizes to number).
- `startBit` + `bitLength` must fit in 0..63 (8 bytes).
- `byteOrder`: `"motorola" | "intel"` (implement `readBits` accordingly; Tesla mostly uses Motorola/big-endian bit numbering where bit 0 is MSB of byte 0).
- `valueTable`: optional `Record<number, string>` (omit the field entirely in JSON when not needed). If present, decoded numeric value is looked up and returned as string; otherwise falls back to scaled number + unit.
- No duplicate signal names inside one message.
- No duplicate message IDs vs core registry (import fails with clear error; user can edit the file or disable the conflicting core message if needed).
- Unknown fields ignored for forward compatibility.

**Core messages can also be exported** in this exact format (for reference / backup / community contribution). The exporter will include `source: "core"` and omit `enabled` (always true for core).

**Import file (`CustomCANFile`)** does **not** include `enabled` or `source` — those are added at runtime with sensible defaults (`enabled: true` for newly imported messages).

**File naming convention (recommended):**
- `voltsentinel-custom-battery-thermal-2026-12.json`
- `voltsentinel-pack-track-day-v2.json`

---

## 4. High-Level Architecture (New Modules)

```
src/
├── can/
│   ├── types.ts                      # NEW: SignalDef, CustomMessageDef, CustomCANFile, etc.
│   ├── validation/
│   │   └── customMessageSchema.ts    # NEW: Zod schema + parseCustomCANFile()
│   ├── genericDecoder.ts             # NEW: decodeGenericSignal(), decodeCustomMessage()
│   ├── registry.ts                   # EXTEND: addDynamicMessages(), getAllSignalKeys(), etc.
│   ├── decoder.ts                    # EXTEND: support custom defs in decodeBatch()
│   └── messages/                     # UNCHANGED (core stays special-cased)
├── store/
│   ├── useVehicleStore.ts            # EXTEND: customSignals + updateCustomSignals()
│   └── useSettingsStore.ts           # EXTEND: customCANMessages[] + dashboardCustomCards[]
├── config/
│   └── dashboardLayout.ts            # EXTEND: support 'custom-metric' card type + CustomCardConfig
├── components/
│   ├── can/
│   │   ├── CustomMessageCard.tsx     # NEW
│   │   ├── SignalListItem.tsx        # NEW (reusable in explorer + picker)
│   │   └── ImportExportBar.tsx       # NEW
│   └── dashboard/
│       └── DashboardCard.tsx         # EXTEND: case 'custom-metric'
├── screens/
│   ├── CustomCANScreen.tsx           # NEW (main settings page)
│   └── VehicleStatusScreen.tsx       # EXTEND: add "Signal Explorer" tab/section
├── services/
│   └── CustomCANService.ts           # NEW: load/save/validate/merge/apply custom defs
├── theme/
│   └── (no change — reuse LiquidGlassView, accent, etc.)
└── utils/
    └── fileHelpers.ts                # NEW or extend: pickJSONFile(), exportJSONFile()
```

**Data Flow (Custom Path)**
1. User imports JSON in `CustomCANScreen` → `CustomCANService.validateAndLoad(file)` (Zod + duplicate check vs core).
2. Valid defs saved to `useSettingsStore.customCANMessages` (persisted).
3. On app start / settings hydration → `CustomCANService.registerDynamic(loadedDefs)` → `registry.addDynamicMessages()`.
4. Live frames → `CanDecoder.decodeBatch()` now also processes enabled custom messages via `genericDecoder`.
5. Decoded custom values → `useVehicleStore.updateCustomSignals({ "VehicleSpeedExtended_speedKph": 87.3, ... })`.
6. UI (DashboardCard custom, Signal Explorer, future graphs) read from `customSignals` via selectors or `getSignal(key)` helper.

**Namespacing for signal keys (critical for uniqueness & UX):**
**Canonical format (recommended):** `${messageName}_${signalName}`  
Example: `VehicleSpeedExtended_speedKph`, `CellVoltages_Cell1_V`

This is human-readable in the Signal Picker and Dashboard cards.  
You may also store a secondary `hexKey` (`0x${id.toString(16).padStart(3,'0')}_${signalName}`) for debugging, but **always use the `messageName_` form as the primary key** in `customSignals` and `DashboardCardConfig.signalKey`.

---

## 5. Detailed Implementation Steps (Follow in Order)

### Phase 0: Types & Schema (Foundation)
1. Create `src/can/types.ts`:
   - `export interface SignalDef { ... }` (exact fields from schema above).
   - `export interface CustomMessageDef { id: number; name: string; dlc: number; signals: SignalDef[]; enabled: boolean; source: 'core' | 'custom'; importedAt?: string; }`
   - `export interface CustomCANFile { version: string; messages: Omit<CustomMessageDef, 'source' | 'enabled'>[]; description?: string; exportedAt?: string; }`
   - `export type DashboardCardConfig = { id: string; type: 'core' | 'custom-metric'; visible: boolean; order: number; signalKey?: string; labelOverride?: string; unitOverride?: string; precision?: number; }`

2. Create `src/can/validation/customMessageSchema.ts`:
   - Use `zod` (add dependency if not present: `npm install zod` — already common in modern RN).
   - Strict object schemas matching §3.
   - `export function parseCustomCANFile(json: unknown): CustomCANFile { ... }` with nice error messages.
   - Helper `normalizeId(id: number | string): number`.

### Phase 1: Generic Decoder (The Heart)
3. Create `src/can/genericDecoder.ts`:
   - `export function readBitsGeneric(frame: Uint8Array, startBit: number, bitLength: number, byteOrder: 'motorola' | 'intel' = 'motorola'): number`
     - Implement or wrap/extend existing `bitExtractor.readBits`. **Critical:** Match the exact bit numbering used by current Tesla messages in `CAN_PACKETS_REFERENCE.md` and existing `*.ts` files. Test by converting 0x257 to JSON and asserting identical decode.
   - `export function decodeGenericSignal(frame: Uint8Array, sig: SignalDef): number | string`
     - Extract bits → toSigned if needed → `* scale + offset` → clamp min/max if present → lookup valueTable or return number.
   - `export function decodeCustomMessage(def: CustomMessageDef, frame: Uint8Array): Record<string, number | string>`
     - Loop signals, call `decodeGenericSignal`, return `{ [`${def.name}_${sig.name}`]: value, ... }`

4. Update `src/can/decoder.ts`:
   - Add optional `customDefs: CustomMessageDef[]` param or class property.
   - In `decodeBatch`, after core registry processing, for each enabled custom message that matches frame ID, call `decodeCustomMessage` and collect into a `customUpdates` object.
   - Expose `setCustomMessageDefs(defs)` method.

### Phase 2: Store & Registry Extensions
5. Update `src/can/registry.ts`:
   - Add `dynamicRegistry: Map<number, CustomMessageDef> = new Map()`
   - `export function addDynamicMessages(defs: CustomMessageDef[])` — validates no ID collision with core, stores.
   - `export function getEnabledCustomMessages(): CustomMessageDef[]`
   - `export function getAllAvailableSignalKeys(): string[]` — for dashboard picker (core known signals + all custom).

6. Update `src/store/useVehicleStore.ts`:
   - Add to state: `customSignals: Record<string, { value: number | string; unit?: string; lastUpdate: number; messageId: number; messageName: string; }>`
   - `updateCustomSignals(updates: Record<string, any>)` — merges with timestamp.
   - Add selector helpers: `useCustomSignal(key: string)`, `useAllCustomSignals()`.
   - Keep existing typed fields for core (do not remove or break any selector).

7. Update `src/store/useSettingsStore.ts`:
   - `customCANMessages: CustomMessageDef[]`
   - `dashboardCards: DashboardCardConfig[]` — **Important:** You must implement a migration function (similar to the existing v2 migration) that upgrades old `{id, visible, order}` entries by adding `type: 'core'` and keeping backward compatibility.
   - New actions: `importCustomCANMessages(file)`, `toggleCustomMessageEnabled(id)`, `removeCustomMessage(id)`, `resetCustomCAN()`, `addOrUpdateDashboardCustomCard(config)`.

### Phase 3: Persistence & Bootstrap
8. In `src/services/CustomCANService.ts` (new):
   - `async loadPersistedCustomMessages(): Promise<CustomMessageDef[]>`
   - `async saveCustomMessages(defs: CustomMessageDef[])`
   - `validateAndMerge(newFile: CustomCANFile, existing: CustomMessageDef[]): { merged: CustomMessageDef[]; warnings: string[] }`
   - On successful import: new messages default to `enabled: true`, show success toast with count of new signals + any warnings (e.g. "2 signals had overlapping bit ranges — still imported").

9. In `AppShell.tsx` or root `index` (after settings hydration):
   - Load persisted custom → `registry.addDynamicMessages(...)` → `decoder.setCustomMessageDefs(...)`.
   - If live connection active, consider soft reconnect to start receiving new signals immediately.

### Phase 4: File I/O (Import / Export)
10. Add dependencies if missing (minimal):
    - `expo-document-picker` (or `@react-native-documents/picker`) for import.
    - `expo-file-system` + `expo-sharing` (or `react-native-share`) for export.
    - These are standard for premium RN apps; they integrate cleanly with iOS Files / Android SAF.

11. Create `src/utils/fileHelpers.ts`:
    - `async pickJSONFile(): Promise<{ uri: string; name: string; json: any } | null>`
    - `async exportJSONFile(data: object, filename: string): Promise<void>` — writes to cache then shares with nice UTI/type.

12. Wire into `CustomCANScreen`:
    - Big Liquid Glass "Import Custom Messages" button (accent glow).
    - "Export Current Custom Set" and "Export Full Registry (Core + Custom)" buttons.
    - On import success: validate → merge → persist → register → toast "Loaded 2 messages / 14 signals. New signals available in Signal Explorer & Dashboard."

### Phase 5: New Screen — CustomCANScreen.tsx (Tesla Aesthetic)
Design language:
- Same dark `#0A0E17` background + subtle grid.
- `LiquidGlassView` cards with cyan/blue accents.
- Large hero title "CAN Messages" with pulsing connection dot if live.
- Two main sections (or tabs with native bottom? No — use segmented control or scroll with sticky headers inside one screen for simplicity):
  1. **Loaded Messages**
     - ScrollView of `CustomMessageCard` (Liquid Glass):
       - Header: `0x${id.toString(16).toUpperCase()}` • `name` • signal count badge.
       - Toggle switch (themed to accent) for `enabled`.
       - "View Signals" chevron → opens modal or pushes detail screen with searchable `SignalListItem[]`.
       - "Remove" destructive (with confirm).
     - "Import" floating action or top bar button.
  2. **Signal Explorer** (or separate but linked)
     - Search bar (themed input with glass).
     - Grouped by `category` or message name (SectionList or FlashList for perf).
     - Each `SignalListItem`: signal name, current live value (if connected & decoded) or "—", unit, bit info (collapsed), last updated relative time (`date-fns`).
     - Tap → detail modal with full def + mini sparkline placeholder (future).

- Settings-like header with "Reset All Custom" (danger) and help text: "Custom messages are decoded in real-time alongside built-in ones. Add them to your Dashboard in Layout Editor."

- Fully responsive, touch-friendly, high contrast.

### Phase 6: Dashboard Custom Metric Cards (The "Super Customizable" Part)
13. Update `src/config/dashboardLayout.ts`:
    - Add `'custom-metric'` to card type union.
    - `DEFAULT_DASHBOARD_CARDS` can include examples if wanted.
    - Export `getAllCoreCardOptions()` and `getAvailableCustomSignalOptions()` (from registry + settings).

14. Extend `DashboardCard.tsx`:
    - New case in `getCardContent`:
      ```tsx
      if (config.type === 'custom-metric' && config.signalKey) {
        const signal = useVehicleStore(s => 
          s.customSignals[config.signalKey!] ?? 
          // Fallback: also check if it's a known core signal key (future unified signals map)
          (s as any)[config.signalKey!] 
        );
        return (
          <GenericMetricCard 
            value={signal?.value ?? signal} 
            unit={config.unitOverride || signal?.unit} 
            label={config.labelOverride || config.signalKey} 
          />
        );
      }
      ```
    - Create `GenericMetricCard.tsx` (reuses Liquid Glass, reanimated number, optional mini BatteryRing style or just big value + label). Match existing card polish exactly (shadows, glow on accent, spring animation on value change).

15. Update **Dashboard Layout Editor** (already in Settings):
    - Add prominent "＋ Add Custom Signal Card" button (accent).
    - Opens `SignalPickerModal`:
      - Search + list of ALL available signals (core known + every custom def signal, even if not currently live).
      - Grouped or flat with message prefix.
      - Tap to add → creates `DashboardCardConfig { type: 'custom-metric', signalKey: '...', labelOverride: signal.name, ... }` and appends to layout.
    - Existing cards remain editable (visibility, order). Custom ones get extra "Edit Binding" option.

This is the killer feature: any new signal the user loads instantly becomes a first-class citizen on the main Drive dashboard.

### Phase 7: Vehicle Status Screen Enhancement
16. In `VehicleStatusScreen.tsx`:
    - Add new Liquid Glass section or full-width tab-like header: **"Core Signals" | "All Signals" | "Custom Only"**.
    - Or simply append a new grouped section **"Additional / Custom Signals"** at the bottom (collapsible).
    - Use the same `SignalListItem` component for consistency.
    - When live: values update in real-time via Zustand.
    - Empty state beautiful: "No custom messages loaded. Import a pack in Settings → CAN Messages to extend your data."

This gives immediate value to loaded signals without forcing dashboard changes.

### Phase 8: Polish, Error Handling, Performance, Testing

#### Error Handling & UX Polish
- **Validation on import:** Clear, actionable user-facing errors with specific messages:
  - `"Duplicate message ID 0x292 already exists in core registry"`
  - `"Signal 'foo' startBit + bitLength exceeds DLC 8 (bit 72)"`
  - `"Invalid scale value: must be finite number"`
  - `"valueTable keys must be numeric"`
- **Toasts / Feedback:** Use existing toast system or add lightweight `useToast()` hook. Style matches Liquid Glass (slide-up from bottom, accent border, 3s auto-dismiss). Success example: `"Imported 2 messages • 17 signals. New signals available in Signal Explorer."`
- **Performance Safeguards:**
  - Only decode messages where `enabled === true`
  - Memoize `decodeCustomMessage` results inside `decodeBatch`
  - Heavy use of `useMemo` + Zustand selectors in `SignalListItem` and picker
  - Soft limit: warn in dev if > 60 total custom signals are enabled (decode time can grow)
  - Keep custom decode path under ~2-3 ms per frame batch on mid-range devices

#### Comprehensive Unit & Integration Testing Strategy

The project already has strong decoder tests (`__tests__/can/`). We will extend the same philosophy: **bit-exact correctness + round-trip fidelity**.

**Recommended new test files (colocate with implementation):**

1. **`__tests__/can/customMessageSchema.test.ts`**
   - Valid minimal file parses cleanly
   - Rejects duplicate signal names inside a message
   - Rejects ID collision with core registry (mock core IDs)
   - Normalizes hex string IDs (`"0x257"`) → number `599`
   - Accepts `valueTable` as object or omits it
   - Rejects invalid `byteOrder`, non-finite scale/offset, bit ranges > 63
   - Snapshot test for error message formatting

2. **`__tests__/can/genericDecoder.test.ts`** ← **Highest priority**
   - **Parity test (critical):** Take real core message definitions (0x257, 0x292, 0x118, 0x321, 0x3B6), convert them to JSON using the exporter helper, then decode sample frames using `genericDecoder` and assert **identical output** to the original typed `apply()` results.
   - Correct signed/unsigned extraction for various bit lengths (8, 10, 12, 13, 16-bit)
   - `byteOrder: "motorola"` vs `"intel"` produces expected bit reversal
   - `valueTable` lookup returns string when hit, falls back to number when miss
   - Min/max clamping works
   - Graceful handling of out-of-range bit positions (should not crash)

3. **`__tests__/can/registry.dynamic.test.ts`**
   - `addDynamicMessages()` rejects IDs already in core
   - `getEnabledCustomMessages()` only returns `enabled === true`
   - `getAllAvailableSignalKeys()` returns both core + custom namespaced keys
   - Multiple imports accumulate without duplication

4. **`__tests__/store/useVehicleStore.customSignals.test.ts`**
   - `updateCustomSignals()` correctly merges and sets `lastUpdate` timestamp
   - Selectors `useCustomSignal(key)` and `useAllCustomSignals()` work
   - Does not interfere with existing typed core signal selectors

5. **`__tests__/services/CustomCANService.test.ts`**
   - `validateAndMerge()` correctly merges new messages, preserves existing enabled state
   - On import conflict with core → returns clear warnings + does not add duplicate
   - `loadPersistedCustomMessages()` / `saveCustomMessages()` round-trips correctly via AsyncStorage mock
   - Auto-enables newly imported messages by default

6. **`__tests__/config/dashboardLayout.migration.test.ts`**
   - Old v2 format `{id, visible, order}` is migrated to new `DashboardCardConfig` with `type: 'core'`
   - Adding `custom-metric` cards does not break existing layout persistence
   - Migration is idempotent

7. **Round-trip Integration Test** (in `decoder.test.ts` or new `customCAN.integration.test.ts`)
   ```ts
   it('should survive full round-trip: core message → export JSON → import as custom → decode identical values', async () => {
     const originalFrame = encodeTestFrameFor0x257();
     const json = exportMessageAsCustomJSON(vehicleSpeedMessageDef);
     const imported = parseCustomCANFile(json);
     registry.addDynamicMessages(imported.messages);
     const decoded = decoder.decodeBatch([pandaFrame]);
     expect(decoded.customSignals['VehicleSpeed_speedKph']).toBeCloseTo(87.3);
   });
   ```

**Testing Guidelines**
- Use the existing mock frame encoder (`src/mock/encodeSignal.ts`) for test data.
- Mock `document picker` and `AsyncStorage` for import/export flows.
- Run the full test suite with `npm test` after every phase.
- Aim for > 85% coverage on all new `can/` and `services/CustomCANService.ts` files.
- The **parity test in `genericDecoder.test.ts`** is a **gate** — do not proceed to UI work until it passes for at least 5 core messages.

#### Additional Quality Steps
- **Migration:** Add `customCANVersion: 1` to settings store and implement migration function (follow existing v2 pattern exactly).
- **Documentation:** Update `MAIN.md` (Architecture + How to Extend) and `README.md` (Custom CAN Messages section) with links to this spec and example JSON packs.
- **E2E / Manual QA Checklist** (for release):
  - Import valid pack while connected → new signals appear live in Signal Explorer
  - Add custom signal as Dashboard card → value updates smoothly with reanimated
  - Restart app → custom messages and dashboard layout persist
  - Export → file is valid and can be re-imported on another device
  - Performance: 30+ custom signals enabled while driving — no noticeable lag on iPhone 14 / Pixel 7

This testing strategy ensures the custom path is as reliable as the existing core decoder.

---

## 6. Example Usage Flow (End User)

1. User downloads community pack `voltsentinel-2026-cell-voltages.json` (exported from latest community DBC via converter script).
2. Opens VoltSentinel → Settings → **CAN Messages** (new entry in list).
3. Taps **Import** → picks file from Files/ Downloads.
4. App validates, shows "Imported 1 message (0x401 CellVoltages) with 12 signals. 3 multiplex groups noted (full mux support coming later)."
5. New signals appear in **Signal Explorer** (live values when driving/charging).
6. Goes to **Dashboard Layout** → **＋ Add Custom Signal Card** → searches "cell" → picks `CellVoltages_Cell1_V` → adds beautiful card to Drive screen.
7. Exports his personal extended set and shares on X/Reddit for other owners.

Zero app update required. Pure magic.

---

## 7. Dependencies to Add (Minimal)

```bash
npm install zod
# File ops (choose one consistent set)
npx expo install expo-document-picker expo-file-system expo-sharing
# or
npm install @react-native-documents/picker react-native-share react-native-fs
```

Update `package.json`, Podfile if needed, and `app.json` permissions (iOS document types for .json).

---

## 8. Future Roadmap (Documented for v2+)

- **DBC Import:** Add pluggable parser. Start with basic SG_ lines (most useful signals). Community can contribute PRs.
- **In-App Editor:** Visual bit-field editor + live preview decode (using mock adapter).
- **Per-Signal Alerts:** Threshold rules stored in settings → local notifications or in-app banners.
- **History & Graphing:** Time-series buffer per custom signal (ring buffer) → beautiful SVG/sparkline or full chart screen (victory-native or reanimated-svg).
- **Community Packs:** Built-in "Browse Featured Packs" (static list + URL download) or X integration.
- **Multiplex & Advanced:** Full support for 0x401 style indexed messages.
- **Codegen Option:** CLI that takes JSON + generates typed TS message files for power users who want max performance/type safety.

---

## 9. Success Criteria (Definition of Done)

- [ ] User can import valid JSON → signals decoded live (verified in mock driving + charging scenarios).
- [ ] Core functionality 100% unchanged (all existing tests pass, same UI/UX on Connect/Dashboard/Energy/Status/Settings).
- [ ] New signals appear in Vehicle Status Signal Explorer with live values.
- [ ] User can add any signal as Dashboard card, persists across restarts, looks native (Liquid Glass + accent).
- [ ] Export produces valid importable JSON.
- [ ] Excellent error messages and empty states.
- [ ] Code is clean, typed, documented, follows existing patterns (no `any` abuse, proper separation).
- [ ] Performance impact negligible (< 2-3 ms extra decode time even with 30 custom signals).

---

## 10. Quick Reference for Build Agent

**Start here:**
1. `src/can/types.ts` + `validation/customMessageSchema.ts`
2. `src/can/genericDecoder.ts` (test against 0x257 / 0x292 first)
3. Extend `registry.ts` + `decoder.ts`
4. `useVehicleStore` + `useSettingsStore` extensions
5. `CustomCANService.ts`
6. `CustomCANScreen.tsx` (biggest UI piece — match Tesla polish)
7. `DashboardCard` + layout editor updates
8. `VehicleStatusScreen` Signal Explorer section
9. File helpers + integration in screen
10. Tests + update docs

**Key files to touch (minimal surface):**
- 4 new files in `can/`
- 2 store files (small extensions)
- 1 new screen + 2-3 new components
- 2 existing components extended
- 1 config file + utils

This design is **deliberately incremental** — core stays rock-solid, custom path is isolated and generic.

---

**Built for the Tesla hacking community. Make it beautiful, make it extensible, make it feel like it belongs in a 2026 Model S Plaid.**

⚡ Ready for implementation. Hand this file to the next agent or execute directly.

If any ambiguity in bit numbering or existing `readBits` semantics appears during implementation, **stop and verify by converting one core message to JSON and asserting byte-exact decode parity** before proceeding. This is the most critical compatibility gate.

---

*End of Specification*