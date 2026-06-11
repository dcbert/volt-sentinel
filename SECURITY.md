# Security Policy

## Supported versions

Security fixes are applied to the `main` branch. There are no long-term release
branches at this time.

## Reporting a vulnerability

If you discover a security issue, please **do not** open a public GitHub issue.

Email a private report to the repository owner via GitHub (profile contact) or
open a **private security advisory** on the repository if enabled.

Include:

- Description of the issue and impact
- Steps to reproduce
- Affected files or components
- Suggested fix (if you have one)

We aim to acknowledge reports within 7 days.

## Scope notes

- VoltSentinel connects to local Wi-Fi OBD adapters (e.g. Panda / S3XY
  Commander). Treat adapter host/port as local network configuration, not
  secrets.
- **Do not commit** vehicle session logs, VINs, GPS traces, or exported CAN
  captures. Use `examples/mock-drive-session.jsonl` for development and keep
  personal logs local (see `.gitignore`).