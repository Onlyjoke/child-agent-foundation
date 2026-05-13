# Architecture MVP Growth Review

## 1. Executive verdict

**GOOD_FOR_MVP_NEEDS_TARGETED_FIXES_FOR_GROWTH**

The architecture is the right overall shape for shipping an MVP without painting the product into a corner. The strongest decision is the split between `child-agent-foundation` as the governed source of truth and `child-agent/apps/web` as a thin presentation shell. The foundation already has a coherent spec stack, deterministic runtime skeleton, minimized parent-event summaries, and clear public/subpath/internal API classification.

The project should not be rewritten. It needs a few targeted fixes before MVP hardening:

- turn the session lifecycle spec into a minimal foundation contract/runtime guard
- move age/profile defaults out of `apps/web` and into foundation
- remove or gate child-facing debug/adult controls from the customer child surface
- tighten parent-summary presentation so technical event details do not become the customer UX
- resolve the locale contract gap between product UI locales (`en`, `de`, `uk`, `ru`) and foundation runtime/catalog support (`en`, `de`, `ru` for core language types, `de`, `ru` for realization catalogs)

The architecture is a little heavier than the MVP strictly needs in the late output pipeline, but most of that complexity is isolated behind subpath APIs and deterministic tests. The bigger risk is not overbuilding; it is under-contracting the actual session lifecycle and allowing temporary reference/debug UI to survive into the MVP.

## 2. MVP fitness

### What is right-sized

- The foundation/product split is appropriate. `packages/spec`, `packages/core`, `packages/evals`, and `packages/shared` belong in `child-agent-foundation`; routes, view models, i18n, and UI belong in `child-agent/apps/web`.
- Policy classification, response selection, output planning, parent-event derivation, and bundling are deterministic and side-effect free. That is a good MVP posture before real LLM, voice, persistence, and mobile integrations.
- Parent summaries are minimized by contract. `ParentEventSummary` exposes abstract category, risk, response mode, timestamp, and escalation flag, not raw transcript/audio.
- `apps/web` mostly behaves as a presentation adapter. Runtime calls flow through `src/lib/runtime/*`; UI components mostly consume view models and bundles.
- The current web route set broadly matches the MVP product shape: parent dashboard, insights, settings, child mode, demo, setup, signup.

### What is overbuilt

- The late child-output stack is deep for MVP: `output -> render -> text/audio -> presentation -> catalog -> realization -> bundle`. This is not wrong, but it is more machinery than a first product slice needs. Because it is mostly SUBPATH_API and tested, it is acceptable if the team resists stabilizing every layer too early.
- Graphify outputs and task files are useful but can become process weight. They help orientation, yet many generated wiki/cache files are not decision sources.
- Some customer-facing web routes still expose implementation language such as "real core pipeline", "presentation contract", "runtime source", and "safe delivery notes". That is useful for reference/demo work, but too technical for a family MVP.

### What is missing for MVP

- A minimal foundation-owned session lifecycle contract is missing. `packages/spec/session-lifecycle.md` is strong, but `packages/core/src/session/types.ts` only has basic identity/metadata and no turn count, lifecycle state, end reason, warning state, inactivity, compression trigger, or parent-visible session summary shape.
- `apps/web/src/lib/runtime/input-mapper.ts` constructs age profile defaults locally. This duplicates source-of-truth from foundation and is already tracked by `tasks/runtime/foundation-profile-factory.md`.
- The child surface still has adult/reviewer controls visible in the child shell: profile toggle, lifecycle toggle, and presentation-state toggle. That conflicts with the rule that the child must not see or feel the parent/admin interface.
- Real push-to-talk capture, STT, TTS, auth, persistence, and durable settings are absent. That is acceptable for MVP if explicitly visual/demo-only, but the product must not imply those systems are live.
- Evals exist as JSON fixtures but are not yet run by the test suite or CI.

## 3. Growth readiness

### What already scales well

- The policy-first architecture is growth-friendly. Specs define behavior; core enforces it; apps consume outputs.
- The API classification in `docs/public-api.md` is a good control against accidental stabilization.
- The current runtime pipeline has clean growth points for LLM/provider substitution because classification, response selection, parent summaries, and output bundles are independent from UI.
- Parent-event minimization is a strong foundation for future parent controls without turning the product into transcript surveillance.
- The web app has clear adapter/view-model layers, which should survive future mobile and richer UI work.

### What will become painful later

- Session lifecycle is the biggest future bottleneck. Rich tutor flows, resume later, structured memory, parent controls, and bounded child sessions all depend on lifecycle state. If lifecycle remains mostly in UI/demo state, it will be painful to retrofit.
- Age variants currently depend on hard-coded local profile construction in web. More age bands will amplify drift unless foundation owns profile resolution/defaults.
- Runtime localization is not aligned with product localization. Product UI supports `uk`, but core runtime language support and realization catalogs do not. If Ukrainian is required for child-facing runtime output, this is not a small UI-only issue.
- `apps/web` imports many foundation SUBPATH_API modules to assemble the full bundle. That is fine for a reference adapter, but a future product should consume a narrower foundation facade if this path becomes stable.
- Parent insights could drift into technical audit/debug UI instead of parent UX if `ParentEventDetail` remains central.

### Are the current seams good enough?

Mostly yes. The seams are in the right places: input mapping, core orchestration, output bundle adaptation, parent-event adaptation, and UI rendering. The one missing seam is a foundation-owned session lifecycle seam that downstream apps can honor without inventing lifecycle behavior.

## 4. Boundary review

### Foundation vs product

The split remains correct.

Foundation owns:

- spec and policy source of truth
- policy classification
- response-mode selection
- refusal/escalation semantics
- parent-event derivation
- output and bundle contracts
- shared vocabulary
- future session lifecycle and memory contracts

Product shell owns:

- routes
- layouts
- localized UI copy
- view models
- presentation adapters
- acquisition/setup/demo surfaces
- parent and child visual shells

The current product docs and `AGENTS.md` files reinforce this boundary well.

### Governed logic vs presentation logic

The web app is mostly clean, but there are leaks or near-leaks:

- `apps/web/src/lib/runtime/input-mapper.ts` creates age profiles with supported languages, fallback language, interaction mode, and spoken preference. This belongs in foundation as a public profile resolver/factory.
- Web action sanitization is currently whitespace normalization only. That is acceptable for a deterministic MVP slice, but the real sanitization/redaction contract belongs in foundation or a foundation-guided adapter.
- `deriveChildPresentationState()` in `core-output-adapter.ts` maps bundle flags to `responding`, `refusal`, or `escalation`. This is presentation mapping, not policy logic, and is acceptable.
- Parent-event adapters do not derive events; they map minimized fields. Good.

### Parent vs child surfaces

The architecture recognizes parent and child as separate surfaces, but the implementation is not yet fully clean:

- Parent routes exist separately: `/parent-dashboard`, `/parent`, `/parent-dashboard/settings`.
- Child route exists: `/child-mode`.
- Reference child routes `/child/age-7` and `/child/age-12` remain and are explicitly documented as temporary/reference routes.
- The child surface still exposes profile/state/lifecycle controls that feel like reviewer/admin controls. This is a critical MVP risk because a 7-year-old should not see the parent/admin model.
- There is no adult gate or controlled transition from parent mode to child mode yet. This can be simple for MVP, but the route transition should not imply a child can roam into parent surfaces.

### Package boundaries

`packages/core` and `packages/shared` have clear root/subpath/internal boundaries. The main caution is that `apps/web` uses many subpath APIs (`core/render`, `core/text`, `core/audio`, `core/catalog`, `core/*-realization`, `core/bundle`). That is acceptable while the web app is a reference product shell, but if those imports become the long-term integration surface, the foundation should expose a narrower "run governed child output pipeline" facade rather than making the product assemble every late stage.

## 5. Spec / contract readiness

### Strongest areas

- Constitution, policy taxonomy, response modes, escalation logic, voice policy, data retention, and parent governance are coherent and mutually reinforcing.
- `policy-response-system.md` is especially useful because it defines decision order, dominance, confidence, mixed-intent handling, and conservative fallback.
- Parent-visible summary rules are well specified and aligned with the runtime `ParentEventSummary`.
- Voice policy is clear: push-to-talk only, no always-listening, no raw audio retention by default.
- Public API classification is strong for a young project.

### Weakest areas

- Session lifecycle is highly specified but weakly implemented as a core contract.
- Memory is intentionally internal, but future memory/progress/resume work needs a clearer staging plan before richer tutor flows.
- Localization has split semantics: app UI supports `en/de/uk/ru`, core supports `de/ru/en`, and catalogs support `de/ru`. This needs an explicit contract so product expectations do not outrun runtime capability.
- Parent governance settings exist in shared types, but public classification is pending and they are not yet connected to profile/session lifecycle contracts.

### Major missing contracts/specs

- `SessionLifecycleState` / `SessionLifecycleDecision` with turn counts, limits, warning, end reason, safety suspension, and parent-visible session metadata.
- `WorkingSessionSummary` as a real reviewed core type, or a deliberate MVP subset of it.
- Foundation-owned age profile resolver/default factory.
- Sanitization/redaction contract that can be called by web before policy classification.
- Locale/runtime-language support contract that distinguishes product UI locale from child-facing response language.
- Adult gate / parent-to-child transition contract, at least at the route/session-start level.

## 6. Product shell review

### Is apps/web appropriately thin?

Mostly yes. The web shell is thin in the safety-critical areas: it calls foundation runtime, adapts bundles, adapts parent events, and renders view models. It does not classify policy or derive parent events.

The thinness is weakened by:

- local age profile defaults
- technical runtime assembly using many subpath APIs
- debug/reference components visible in customer routes
- hard-coded English strings in some public UI paths

### Routes

Healthy for MVP, with cleanup needed:

- Good: `/`, `/demo`, `/signup`, `/setup`, `/parent-dashboard`, `/parent`, `/parent-dashboard/settings`, `/child-mode`.
- Temporary: `/child/age-7`, `/child/age-12`.
- Recommended: move parent insights under `/parent-dashboard/insights` later or keep `/parent` as an alias, but avoid two mental models for parent mode.

### Layouts

The app has a single root layout plus route-level shells. Parent has `ParentAppShell`; child has `UnifiedChildSurface`. That is the right direction. The missing piece is a true child-only shell with no adult/reviewer controls and no route chrome that resembles parent/admin UI.

### Design system

The design docs are good and concrete. The implementation is mid-transition:

- tokens/primitives exist
- parent and child components exist
- canonical Stitch mapping exists
- design gap audit is accurate

The main risk is not architectural; it is visual/system drift if each screen keeps patching custom classes rather than stabilizing shared primitives.

### View-model mapping

Good overall:

- `ChildOutputBundle -> ChildOutputViewModel`
- `ParentEventSummary -> ParentEventViewModel`
- localized parent-event summary labels in `parent-surface.ts`

This is the correct presentation-only layer.

### i18n

Product UI i18n is on the right track with `en`, `de`, `uk`, and `ru` dictionaries. However:

- some public strings are still hard-coded in English
- root `<html lang="en">` does not reflect query-param locale
- runtime child output does not support Ukrainian in foundation contracts/catalogs
- `getRuntimeLanguageForLocale('uk')` falling back to English may be acceptable only if explicitly positioned as "product UI Ukrainian, runtime child output not Ukrainian yet"

## 7. Session / memory / context readiness

### What exists now

- A strong session lifecycle spec with bounded time/turn rules, compression, warning, hard close, resume, safety overrides, and parent-visible summary rules.
- Basic `SessionRecord`, `InteractionEnvelope`, and `DecisionRecord` types.
- Internal memory placeholder contracts.
- Web child UI shows lifecycle states visually: active, warning, ended, resume.

### What is still missing

- No core lifecycle state machine or decision helper.
- No turn/time counters in `SessionRecord`.
- No end-state contract in runtime results.
- No compression trigger contract in core.
- No working summary type in core.
- No resume input/output contract.
- No persistence boundary for session summaries.
- No parent-visible session summary object beyond policy-relevant parent events.

### Direction verdict

The direction is correct for a child-safe session product: bounded sessions, minimized summaries, no infinite chat, no emotional long-term memory. But MVP implementation must stop treating lifecycle as only UI presentation. The minimum viable fix is not a full storage system; it is a typed lifecycle decision contract that downstream surfaces must honor.

## 8. Design/system readiness

### Stable UI system

The architecture supports a stable UI system, but the implementation is not fully there. Existing primitives (`Card`, `Button`, `StatusBanner`, `DashboardBlock`, `InputContainer`) work, but design docs already identify that they are too generic for the target product. A bounded primitive pass should happen before large screen-by-screen polish.

### Parent/child split expression

Conceptually strong; visually still mixed:

- Parent has a shell and separate navigation.
- Child has a unified route and state model.
- Child mode currently includes reviewer controls and profile toggles, which weakens separation.
- Parent dashboard has launch child mode as primary action, which is correct.

### Age-adaptive child mode

Realistically supportable if age adaptation stays in foundation and presentation density stays in the web layer. The current `younger`/`older` presentation toggles are useful for review but should become setup/profile-driven data, not child-facing controls.

## 9. Testing / validation review

### MVP confidence level

Moderate. The deterministic core has good unit and end-to-end coverage for policy/output pipeline behavior. The web app has route/render tests and checks that raw child input is not exposed in parent event rendering. This is enough for a reference MVP, not yet enough for a production pilot.

### Biggest missing protections

- Eval scenarios are not run automatically.
- No test asserts that child-facing customer routes hide reviewer/admin controls.
- No test asserts all public route copy comes from locale dictionaries.
- No lifecycle contract tests because lifecycle is not implemented in core.
- No route smoke coverage across all key locales and long German/Ukrainian strings.
- No import-boundary test preventing product code from using foundation internals or excessive subpath APIs.

### Likely regression points

- Parent event presentation accidentally exposing raw/sensitive data as parent surfaces become more polished.
- Web mapper profile defaults drifting from foundation profile specs.
- Child mode gaining product/debug controls that break the child-only experience.
- Runtime language fallback surprising users in Ukrainian UI.
- Late output pipeline changes breaking web because product assembles many subpath stages.

## 10. Workflow assessment

### Genuinely valuable

- `AGENTS.md` in both repos is concise and correctly reinforces the boundary.
- `.github/copilot-instructions.md` in product repo matches the same constraints.
- `AI_WORKFLOW.md` gives a useful spec/plan/implement/validate/review loop.
- `NEXT_PRODUCT.md` is actionable and points to real architectural cleanup.
- Task files under `tasks/*` are concrete enough to prevent chat-history drift.
- Graphify is useful for orientation, especially around runtime adapter and mapping paths.

### Redundant or noisy

- Workflow instructions repeat the same boundary language in several places. That is safer than under-documenting, but it can become maintenance overhead.
- Graphify generated cache/wiki files are numerous. They should be treated as navigation aids, not canonical architecture.
- Some demo/reference UI exposes the workflow/runtime internals to user-facing routes.

### Simplification recommendation

Keep:

- repo `AGENTS.md`
- `NEXT_PRODUCT.md`
- durable task files
- design canonical docs
- Graphify report/index as optional orientation

Avoid adding more workflow layers until MVP is shipped. The next architecture work should be contract and route cleanup, not more process documentation.

## 11. Must-fix now

Only these are truly important before MVP hardening:

1. **Add a minimal foundation session lifecycle contract.** Include lifecycle state, turn count, warning/hard-close decision, end reason, and safety suspension. Do not build full persistence yet.
2. **Move profile defaults into foundation.** Add a public `createAgeProfile`/profile resolver in `packages/core` or `packages/shared` and remove app-owned defaults from `apps/web/src/lib/runtime/input-mapper.ts`.
3. **Make `/child-mode` child-only.** Hide reviewer/admin controls, profile toggles, lifecycle toggles, and state selectors from the customer child surface. Keep them in a dev/demo route if needed.
4. **Lock parent summary redaction.** Ensure parent routes render only minimized summaries and demote technical `ParentEventDetail`/policy internals from customer-facing pages.
5. **Resolve localization scope.** Either add Ukrainian runtime/catalog support in foundation or explicitly contract that Ukrainian is product UI only for MVP while child runtime output falls back in a parent-approved way.

## 12. Should-fix soon

- Add an eval runner or test harness that consumes `packages/evals/scenarios/*.json`.
- Add route smoke tests for `/`, `/demo`, `/signup`, `/setup`, `/parent-dashboard`, `/parent`, `/parent-dashboard/settings`, and `/child-mode`.
- Add a simple adult gate / controlled transition from parent dashboard to child mode.
- Consolidate `/child/age-7` and `/child/age-12` as internal reference routes or remove them from product navigation.
- Expose a narrower foundation facade for "run governed child output pipeline" if the web runtime adapter remains central.
- Add a design primitive pass before deeper screen polish.
- Add import-boundary checks for product vs foundation internals.

## 13. Safe to defer

- Real LLM provider integration.
- Real STT/TTS and microphone capture.
- Auth, accounts, durable profile persistence, and database schema.
- Full structured long-term memory/progress.
- Full tutor curriculum flows.
- Mobile app implementation.
- Rich parent settings persistence.
- Full package publish migration, as long as local sibling dependency rules remain documented and stable.
- Polished copy for every child-output template, as long as current drafts remain clearly MVP/internal and safe.

## 14. Recommended next 5 architecture tasks

1. **Define and implement MVP session lifecycle contracts in foundation.**
   Add types and a small deterministic helper for lifecycle limits, warnings, hard close, end reason, and safety suspension. Keep storage out of scope.

2. **Add a foundation-owned age profile resolver.**
   Provide a public helper for age profile defaults and language policy. Update product task `tasks/runtime/foundation-profile-factory.md` once foundation exposes it.

3. **Clean the customer child route.**
   Make `/child-mode` a true child-only shell. Move state/profile/lifecycle controls to `/demo` or a dev-only reference route, and keep age adaptation driven by setup/profile data.

4. **Run a parent-summary redaction and UX pass.**
   Confirm parent views render minimized `ParentEventSummary` fields only, replace technical detail cards with parent-friendly insight cards, and add tests that raw child text never appears.

5. **Align localization contracts.**
   Decide whether `uk` is product-UI-only or child-runtime-supported for MVP. Encode that in foundation/product docs and tests, then update catalogs/runtime language support if child-facing Ukrainian is required.

