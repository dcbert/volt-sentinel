# Examples

Sample assets for development, tests, and documentation.

Full guides: [docs/README.md](../docs/README.md) · [CAN Signals](../docs/CAN_SIGNALS.md) · [Connection](../docs/CONNECTION.md)

## `tesla_model3.dbc`

Community Tesla Model 3/Y DBC snapshot used with `scripts/dbc-converter.py`.

**Source:** [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc) (MIT)

Download the latest upstream DBC before converting — this copy may lag firmware
updates.

## `mock-drive-session.jsonl`

Synthetic CAN session log (no real vehicle data). Used by:

- `npm run mock:adapter` (default `MOCK_REPLAY_FILE`)
- `__tests__/sessionReplay.test.ts`

Regenerate after simulator changes:

```bash
npx tsx scripts/generate-mock-replay.ts
```

## `voltsentinel-custom-battery-thermal.json`

Small example custom message pack for import/export UI demos.

## Private captures (not in git)

Real drive logs must stay local. Add your own file and point the mock adapter at
it:

```bash
MOCK_REPLAY_FILE=./my-local-capture.jsonl npm run mock:adapter
```

Never commit captures that contain VIN, precise odometer, location, or other
identifying vehicle data.