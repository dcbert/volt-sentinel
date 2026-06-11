# VoltSentinel Documentation

Complete documentation for installing, using, and developing VoltSentinel.

<p align="center">
  <img src="./images/drive-dashboard-portrait.png" alt="VoltSentinel Drive dashboard" width="300" />
</p>

**Screenshots:** [images/README.md](./images/README.md) — 10 portrait captures covering every main screen.

---

## For users

| Document | What it covers |
|----------|----------------|
| [User Guide](./USER_GUIDE.md) | Every screen, tab, and in-app feature — with screenshots for each section |
| [Screenshots](./images/README.md) | Named image catalog (`docs/images/`) |
| [Connection & Hardware](./CONNECTION.md) | Panda UDP protocol, S3XY Commander setup, mock modes, troubleshooting |
| [CAN Signals](./CAN_SIGNALS.md) | Decoded messages, signal attribution, adding new decoders |
| [Live Charts](./CHARTS.md) | Time-series charts — windows, slots, performance |
| [Custom CAN Messages](./CUSTOM_CAN.md) | Import JSON signal packs, signal browser, dashboard binding |
| [CAN Session Logging](./CAN_LOGGING.md) | Record, pause, export sessions (JSONL, CSV, ASC) |

---

## For developers

| Document | What it covers |
|----------|----------------|
| [Development Guide](./DEVELOPMENT.md) | Setup, project layout, data flow, testing, scripts |
| [Architecture Overview](./MAIN.md) | High-level system design and key files |
| [CAN Packets Reference](./CAN_PACKETS_REFERENCE.md) | Curated bit-level signal reference (subset of model3dbc) |

### Implementation specifications

These are detailed design specs written during feature development. The guides
above are the maintained user/developer docs; these add extra implementation detail:

- [Custom CAN Messages — Implementation Spec](./VoltSentinel_Custom_CAN_Messages_Implementation_Guide.md)
- [CAN Logging — Implementation Spec](./VoltSentinel_CAN_Logging_Implementation_Guide.md)

---

## CI / automation

GitHub Actions workflows in [`.github/workflows/`](../.github/workflows/):

| Workflow | Purpose |
|----------|---------|
| `ci.yml` | Lint, TypeScript, Jest, mock replay drift check |
| `android.yml` | Assemble debug APK |
| `ios.yml` | Xcode simulator build + CocoaPods |
| `codeql.yml` | Weekly security analysis |

Dependabot opens weekly npm and GitHub Actions update PRs.

---

## Project meta

| Document | What it covers |
|----------|----------------|
| [ATTRIBUTION.md](../ATTRIBUTION.md) | Signal sources — [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc) and community credits |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | How to contribute |
| [SECURITY.md](../SECURITY.md) | Reporting vulnerabilities, what not to commit |
| [examples/README.md](../examples/README.md) | Bundled DBC, synthetic replay log, sample JSON packs |

---

## Quick links

- **Repository:** [github.com/dcbert/volt-sentinel](https://github.com/dcbert/volt-sentinel)
- **Signal upstream:** [github.com/joshwardell/model3dbc](https://github.com/joshwardell/model3dbc)
- **License:** MIT — see [LICENSE](../LICENSE)