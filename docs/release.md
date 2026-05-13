# Release Process

This repository publishes the public foundation packages only:

- `@child-agent/shared`
- `@child-agent/core`

Do not publish from automation or from an AI-assisted session unless the maintainer explicitly asks for publication.

## Versioning

Both public packages should move together for now because `@child-agent/core` depends on `@child-agent/shared` and downstream apps consume them as a pair.

Use semantic versioning:

- Patch: compatible fixes, docs, tests, packaging fixes, or non-breaking internal changes.
- Minor: compatible ROOT_API additions or new SUBPATH_API surfaces.
- Major: breaking ROOT_API changes, removed exports, changed contract semantics, or changed package resolution behavior.

Before changing package versions:

1. Confirm `docs/public-api.md` classifies every new or changed export.
2. Confirm behavioral changes are backed by the relevant `packages/spec` document.
3. Update both `packages/shared/package.json` and `packages/core/package.json` to the same version unless there is a documented reason to decouple them.

## Pre-Release Verification

Run the same checks as CI from a clean worktree:

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm test
pnpm lint
pnpm pack:dry-run
```

`pnpm pack:dry-run` creates temporary tarballs for `@child-agent/shared` and `@child-agent/core`, verifies required export files, rejects source/test/config leakage, and confirms packed manifests do not contain local `workspace:`, `file:`, or `link:` dependencies.

Expected package contents:

- `package.json`
- `README.md`
- `LICENSE`
- compiled `dist/**/*.js`
- declaration files `dist/**/*.d.ts`
- declaration/source maps emitted by the build

Expected exclusions:

- `src/**`
- tests and `__tests__`
- TypeScript config files
- `node_modules/**`
- generated Graphify output

## Manual Publish Checklist

Only run these steps after an explicit publish request.

1. Authenticate to npm with an account that can publish the `@child-agent` scope.
2. Re-run the full pre-release verification.
3. Inspect the packed manifests:
   ```sh
   pnpm --filter @child-agent/shared pack --json
   pnpm --filter @child-agent/core pack --json
   ```
4. Publish `shared` first:
   ```sh
   pnpm --filter @child-agent/shared publish --access public
   ```
5. Publish `core` after `shared` is visible in the registry:
   ```sh
   pnpm --filter @child-agent/core publish --access public
   ```
6. Verify install from a scratch directory:
   ```sh
   pnpm add @child-agent/core @child-agent/shared
   ```

## Downstream Migration

After both packages are published, downstream product shells should consume the registry packages instead of local sibling paths.

For the private `child-agent` web app, the migration consists of:

- removing the cross-repo workspace entry from `pnpm-workspace.yaml`
- replacing `file:` dependencies in `apps/web/package.json` with published package versions
- removing foundation `paths` overrides from `tsconfig.base.json`
- refreshing `pnpm-lock.yaml` after the packages exist in the registry

Do not update the downstream lockfile before publication if the packages are not yet resolvable from the target registry.
