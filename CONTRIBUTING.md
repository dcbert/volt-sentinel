# Contributing

Thanks for helping improve VoltSentinel.

**Documentation:** [docs/README.md](./docs/README.md) · [Development Guide](./docs/DEVELOPMENT.md)

## Getting started

```bash
npm install
cd ios && bundle exec pod install && cd ..
npm test
npm run ios   # or npm run android
```

Use **inline mock** mode (default in development) when you do not have hardware.

## Pull requests

1. Fork the repo and create a feature branch from `main`.
2. Keep changes focused — one logical change per PR when possible.
3. Run the CI checks locally before opening the PR:

```bash
npm test
npm run lint
npm run typecheck
```

GitHub Actions also runs **Android** and **iOS** build workflows on every PR.
4. Add or update tests for decoder, store, or protocol changes.
5. Update `README.md` or `docs/` when behavior or setup changes.

## Adding CAN messages

1. Confirm bit layout against [joshwardell/model3dbc](https://github.com/joshwardell/model3dbc)
   (or cite another authoritative community source in the PR).
2. Add `src/can/messages/<name>.ts` with a `MessageDefinition`.
3. Register in `src/can/registry.ts`.
4. Add a decoding test in `__tests__/can/`.
5. Mention the upstream signal source in the PR description.

## Code style

- TypeScript throughout `src/`
- Match existing naming, spacing, and component patterns
- Prefer small, readable functions over clever abstractions

## What not to commit

- Real vehicle session logs (`.jsonl` captures with VIN, odometer, GPS, etc.)
- API keys, tokens, release keystores, or provisioning profiles
- Large generated artifacts (build outputs, `node_modules/`, Python venvs)

See `.gitignore` and `SECURITY.md` for details.