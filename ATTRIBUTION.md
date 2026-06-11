# Attribution & Third-Party Sources

VoltSentinel builds on community reverse-engineering work. Please support and
cite the original creators when extending signal definitions.

## CAN signal definitions

### Primary reference — Josh Wardell / model3dbc

Core bit positions, scales, and offsets for Tesla Model 3/Y messages were
derived from the community DBC maintained by **Josh Wardell**:

- Repository: [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc)
- License: MIT

The bundled example DBC at `examples/tesla_model3.dbc` is a community snapshot
used for development, custom-message import tooling, and decoder validation.
Prefer the latest commit from the upstream repository for production use.

### Additional community resources

These projects informed custom CAN import design and extended signal coverage:

- [commaai/opendbc](https://github.com/commaai/opendbc) — Tesla firmware decode
  tooling and DBC ecosystem
- [onyx-m2/onyx-m2-dbc](https://github.com/onyx-m2/onyx-m2-dbc) — Highland /
  refreshed platform DBC work

### In-repo documentation

- `docs/CAN_PACKETS_REFERENCE.md` — curated subset extracted from the Model 3
  CAN community spreadsheet / PDF (see upstream model3dbc for current data)

## Where attribution appears

- [docs/CAN_SIGNALS.md](./docs/CAN_SIGNALS.md) — signal registry and extension guide
- [docs/CAN_PACKETS_REFERENCE.md](./docs/CAN_PACKETS_REFERENCE.md) — bit-level reference
- `src/can/registry.ts` — core message registry header comment
- `examples/README.md` — bundled DBC and sample assets

## Disclaimer

VoltSentinel is an independent open-source project. It is **not affiliated
with, endorsed by, or sponsored by Tesla, Inc.**

Tesla, Model 3, and Model Y are trademarks of Tesla, Inc.