# Documentation Cleanup Review

**Repo:** child-agent-foundation
**Review date:** 2026-04-24
**Scope:** all markdown files outside `node_modules`

## Summary

Reviewed 27 markdown files.

Overall, the documentation set is useful and conservative. The repo is not suffering from too many permanent docs; the main cleanup opportunities are:

- move historical audit/review artifacts out of the repo root
- merge the tiny eval scorecard into the evals README
- trim duplicate policy detail from the long operational spec rather than deleting canonical spec files
- neutralize remaining product-shaped wording in a few spec docs

No markdown file is clearly safe to delete right now.

## Classifications

| File | Classification | Short reason | Recommended action |
| --- | --- | --- | --- |
| `README.md` | KEEP | Primary external entry point; concise and aligned with package layout. | Keep as-is except normal future updates. |
| `CONTRIBUTING.md` | KEEP | Clear contribution rules and spec-first workflow. | Keep; update only when release/license posture changes. |
| `AGENTS.md` | KEEP | Useful local agent/workflow instructions, not duplicated elsewhere in the same form. | Keep at root unless the project later creates a broader `.github` or process-doc area. |
| `FINAL_ARCHITECTURE_REVIEW.md` | MOVE_TO_META | Valuable review artifact, but not permanent top-level reader path. | Move to `docs/meta/final-architecture-review.md` or `docs/reviews/final-architecture-review-2026-04-24.md`. |
| `FOUNDATION_REPO_AUDIT.md` | MOVE_TO_META | Historical post-extraction audit; now partly superseded by later normalization and final review. | Move to `docs/meta/foundation-repo-audit-2026-04-21.md` and add a short note that it predates `packages/spec`. |
| `DOCS_CLEANUP_REVIEW.md` | MOVE_TO_META | This review is a one-time cleanup artifact, not durable product/foundation documentation. | After acting on it, move to `docs/meta/docs-cleanup-review-2026-04-24.md` or delete in a later cleanup PR if no longer needed. |
| `docs/architecture.md` | KEEP | Core permanent architecture doc; concise and aligned with current package layout. | Keep. |
| `docs/public-api.md` | KEEP | Canonical ROOT_API / SUBPATH_API / INTERNAL_ONLY guide. | Keep; future API changes should update this first. |
| `docs/repo-boundaries.md` | KEEP | Important external-facing boundary doc for what belongs in foundation vs downstream code. | Keep. |
| `docs/spec-overview.md` | KEEP | Lightweight map of spec documents to implementation areas. | Keep; update if spec docs are merged or renamed. |
| `docs/testing.md` | KEEP | Practical validation guide and eval fixture explanation. | Keep. |
| `packages/core/README.md` | KEEP | Package-local quick entry point for `@child-agent/core`. | Keep; it usefully points readers to `contracts.md`. |
| `packages/core/contracts.md` | CLEAN_UP | Important but long; overlaps with `docs/public-api.md` and increasingly documents implementation layers in detail. | Keep content, but consider trimming repeated export classification and making `docs/public-api.md` the canonical API table. |
| `packages/evals/README.md` | CLEAN_UP | Useful but very small; can carry the scorecard content without adding another file. | Expand slightly and absorb `mvp-scorecard.md`. |
| `packages/evals/mvp-scorecard.md` | MERGE | Small checklist tightly coupled to eval package README. | Merge into `packages/evals/README.md`; remove only after merge. |
| `packages/spec/constitution-v1.md` | KEEP | Highest-level behavioral contract; foundational and not redundant. | Keep separate. |
| `packages/spec/policy-taxonomy.md` | KEEP | Canonical category/topic vocabulary; overlaps with policy-response but should remain source vocabulary. | Keep separate; have policy-response refer to it instead of repeating too much taxonomy detail. |
| `packages/spec/age-profiles.md` | CLEAN_UP | Useful canonical age behavior doc, but still says "product profiles" and has some MVP phrasing. | Keep separate; neutralize product wording to "foundation behavior profiles" or similar. |
| `packages/spec/response-modes.md` | KEEP | Canonical response mode definitions; short enough and useful as source of truth. | Keep separate; reduce duplicated response-mode detail inside `policy-response-system.md` over time. |
| `packages/spec/escalation-logic.md` | KEEP | Should remain separate because escalation is safety-critical and short enough to scan directly. | Keep; make `policy-response-system.md` cross-reference it rather than duplicating all escalation details. |
| `packages/spec/parent-governance.md` | CLEAN_UP | Important topic, but contains surface-specific wording that reads product-shaped. | Keep separate; rename sections toward "governance surface responsibilities" and remove surface-specific wording. |
| `packages/spec/privacy-principles.md` | KEEP | Clear high-level privacy posture; complements detailed retention spec. | Keep separate as the short privacy source of truth. |
| `packages/spec/data-retention-and-logging.md` | CLEAN_UP | Valuable detailed operational spec, but overlaps with `privacy-principles.md` and contains surface/product phrasing. | Keep; trim product-shaped wording and make it explicitly the detailed companion to `privacy-principles.md`. |
| `packages/spec/voice-policy.md` | CLEAN_UP | Core voice safety policy, but includes surface-specific wording that could be made more foundation-neutral. | Keep; neutralize surface examples and leave provider boundaries intact. |
| `packages/spec/threat-model.md` | KEEP | Useful compact risk overview; not too duplicative. | Keep. |
| `packages/spec/mvp-scope.md` | CLEAN_UP | Still the most product-oriented spec by concept and title; recent wording is better but "MVP Product Behaviors" remains product-shaped. | Keep for now, but rename language toward "Foundation MVP Scope" and "Foundation Behavior Targets"; consider merging with README only if it shrinks further. |
| `packages/spec/legal-compliance-eu-de.md` | CLEAN_UP | Valuable compliance design reference, but long, launch/product-oriented, and references `AI_WORKFLOW.md`, which is not present. | Keep; remove or fix stale references, make it clearly a compliance design note, and consider moving future launch checklists to a dedicated compliance appendix if it grows. |
| `packages/spec/policy-response-system.md` | CLEAN_UP | Important operational bridge, but it repeats taxonomy, response modes, escalation, privacy, parent exposure, and age rules from separate canonical specs. | Keep as the mapping/orchestration spec; trim duplicated canonical sections into cross-references over time. |

## Biggest Cleanup Opportunities

1. **Move audit/review artifacts out of root.**
   `FINAL_ARCHITECTURE_REVIEW.md`, `FOUNDATION_REPO_AUDIT.md`, and this review are useful, but they are lifecycle artifacts. Keeping them in root makes the repo feel heavier than it is.

2. **Reduce duplication in `policy-response-system.md`.**
   It should remain, but its strongest role is mapping classification to response mode. The full repeated sections for escalation, response modes, privacy, parent exposure, and age adaptation can eventually be shortened and linked to canonical docs.

3. **Merge eval scorecard into evals README.**
   `packages/evals/mvp-scorecard.md` is only 30 lines and belongs naturally in `packages/evals/README.md`.

4. **Neutralize product-shaped wording in spec docs.**
   The main candidates are `mvp-scope.md`, `parent-governance.md`, `data-retention-and-logging.md`, `voice-policy.md`, `age-profiles.md`, and `legal-compliance-eu-de.md`.

## Safest Files To Move Or Merge

- Move `FINAL_ARCHITECTURE_REVIEW.md` to a meta/reviews folder.
- Move `FOUNDATION_REPO_AUDIT.md` to a meta/reviews folder and mark it historical.
- Merge `packages/evals/mvp-scorecard.md` into `packages/evals/README.md`.
- Move this report to a meta/reviews folder after the cleanup is complete.

## Files That Should Definitely Stay

- `README.md`
- `CONTRIBUTING.md`
- `docs/architecture.md`
- `docs/public-api.md`
- `docs/repo-boundaries.md`
- `docs/spec-overview.md`
- `docs/testing.md`
- `packages/core/contracts.md`
- `packages/spec/constitution-v1.md`
- `packages/spec/policy-taxonomy.md`
- `packages/spec/response-modes.md`
- `packages/spec/escalation-logic.md`
- `packages/spec/privacy-principles.md`
- `packages/spec/threat-model.md`
- `packages/spec/policy-response-system.md`

## Notes On Specific Questions

### Audit, Split, And Review Docs Vs Permanent Foundation Docs

`FOUNDATION_REPO_AUDIT.md`, `FINAL_ARCHITECTURE_REVIEW.md`, and `DOCS_CLEANUP_REVIEW.md` are review artifacts. They are useful for project history but should not live beside `README.md` long-term.

The permanent foundation docs are `README.md`, `CONTRIBUTING.md`, `docs/*`, package READMEs, `packages/core/contracts.md`, and `packages/spec/*`.

### Duplicate Or Overlapping Spec Docs

The overlap is real but mostly healthy:

- `constitution-v1.md` is the top-level invariant source.
- `policy-taxonomy.md` defines classification vocabulary.
- `response-modes.md` defines response modes.
- `escalation-logic.md` defines adult-escalation handling.
- `policy-response-system.md` ties those together into mapping logic.

The cleanup should reduce repeated detail in `policy-response-system.md`, not merge away the canonical smaller docs.

### Product-Shaped Wording

The foundation repo is now structurally standalone, but some spec wording still says "product", "MVP", "dashboard", or "launch" in ways that can be either appropriate as constraints or too product-shaped.

The highest-value wording cleanup is:

- make `mvp-scope.md` foundation-oriented
- make `parent-governance.md` describe governance contracts rather than dashboard responsibilities
- make `data-retention-and-logging.md` describe foundation/runtime posture rather than surface-specific behavior
- make `legal-compliance-eu-de.md` clearly a compliance design note, not launch counsel output

### Should `escalation-logic.md` Remain Separate?

Yes. It should remain separate.

Reason: escalation is safety-critical, short, and needs to be easy to find. It overlaps with `policy-response-system.md`, but that is better solved by trimming duplication in the larger mapping doc.

### Is `mvp-scope.md` Too Product-Oriented?

It is still product-oriented by title and section naming, but not harmful. It has already been partially neutralized. The next cleanup should rename "MVP Product Behaviors" and frame the file as "foundation MVP scope" rather than product delivery scope.

### Is The Root/Docs Structure Too Heavy?

The permanent `docs/` structure is not too heavy. Five docs under `docs/` is reasonable:

- architecture
- public API
- repo boundaries
- spec overview
- testing

The root is the heavy part because it contains audit/review artifacts. Move those to `docs/meta` or `docs/reviews`.

## Recommended Next Step

Do a narrow documentation organization pass:

1. create `docs/meta/`
2. move `FOUNDATION_REPO_AUDIT.md`, `FINAL_ARCHITECTURE_REVIEW.md`, and this report into it
3. merge `packages/evals/mvp-scorecard.md` into `packages/evals/README.md`
4. do one small wording pass on `packages/spec/mvp-scope.md`

Stop there before attempting any broad spec rewrites.
