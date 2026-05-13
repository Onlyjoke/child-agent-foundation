# Contributing

This project is in an early scaffold phase. Contributions should strengthen the child-safe agent architecture, not expand the product surface prematurely.

## Priorities

- Preserve the governed agent model
- Keep privacy, refusal, and adult escalation explicit
- Avoid adding high-autonomy behavior
- Keep language neutral and non-anthropomorphic
- Prefer contracts and tests over speculative features

## Before You Start

- Read [docs/architecture.md](docs/architecture.md) for package layering and dependency direction.
- Read [docs/repo-boundaries.md](docs/repo-boundaries.md) for what belongs in this repo.
- Read [docs/public-api.md](docs/public-api.md) before adding or changing exports.
- Read the spec documents in `packages/spec` before changing policy behavior.

## Working Agreement

- Keep pull requests small and traceable to the MVP scope
- Add or update eval scenarios when changing policy behavior
- Do not add real LLM or voice provider integrations until the contracts are reviewed
- Do not add exports not classified as ROOT_API or SUBPATH_API without a documented reason

## Local Commands

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
```

## Documentation Expectations

If you change any of the following, update the matching spec document in `packages/spec`:

- safety behavior
- age profile behavior
- privacy behavior
- escalation rules
- voice handling assumptions

## License Note

Contributions are made under the MIT License. See [LICENSE](LICENSE).
