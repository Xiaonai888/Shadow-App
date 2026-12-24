# Shadow App AI work order / continuation template

Use this format at the beginning and end of **each** scoped App change. The actual Web/App/Backend sources, not this form, establish what needs implementation. Read root `AGENTS.md`, `src/AGENTS.md`, and `docs/SHADOW_WEB_APP_PARITY.md` first.

## Before coding

**Task:** [one page or flow; state the user-visible result]

**Repositories and verified revisions:**
- Web: `Xiaonai888/Web-React-2` commit `[full SHA]`; route `[path]`; source `[path(s)]`; imported assets/styles/translations `[paths]`
- App: `Xiaonai888/Shadow-App` commit `[full SHA]`; route `[path]`; source `[path(s)]`
- Backend, if needed: `Xiaonai888/Shadow-Backend` commit `[full SHA]`; actual route/handler/auth/limit `[paths and contract]`
- Sync memory: `shadow-sync-memory` last available checkpoint `[SHA or unavailable]`; related unresolved IDs `[IDs]`

**State-by-state comparison:** guest / logged in / author / dark / light / km / en / slow / offline / error / back / footer / scroll. State missing conditions explicitly instead of checking them off by assumption.

**Parity decision:**
- Match exactly: [Web-derived layout, copy, icon and behavior]
- Native-only necessary adaptation: [device/platform reason]
- Preserve: [working existing behavior and business/security constraints]
- Deferred/blocked: [exact missing data, API or feature and reason]
- Request budget: [cache TTL, rate limit, page size, request inflight limit, retry/backoff]
- Rollback point: [App commit SHA]

## Delivery / handoff

**Files (max five per ZIP unless justified):**
- `NEW` — `[full repo path]`: [purpose]
- `REPLACE` — `[full repo path]`: [purpose]

**Tests actually executed:** [command, result and environment]. If not run, explicitly write NOT RUN. Do not report screen parity/Android/iOS as passed without equivalent screenshots and user-flow verification.

**Current status:** source prepared / automated tested / Android user tested / iOS user tested / Web parity verified / blocked. Multiple statuses may apply to separate items; do not invent an overall completion percent.

**Known differences and risks:** [exact details]

**Release:** NOT PUBLISHED BY AI. Owner manually triggers the existing preview OTA workflow only when ready. Nothing should publish from a GitHub commit alone.

**Next step:** [one concrete action to finish or verify this same screen/flow]

## One-line instructions to the next AI

> Read current Web, App, Backend and `shadow-sync-memory` sources before editing. Follow `AGENTS.md`, `src/AGENTS.md` and `docs/SHADOW_WEB_APP_PARITY.md`. Treat the current Web mobile UI as source of truth, do not redesign. Preserve existing security, cache and feature-sync systems. Deliver complete 3–5 files as a tested ZIP. Keep OTA owner-manual; do not publish.

## Required UI Evidence Checklist

- [ ] Current Web and App commits recorded.
- [ ] Route-specific UI reference inspected.
- [ ] Measured design tokens reviewed.
- [ ] Real fonts and icons inspected.
- [ ] Shared native components reused.
- [ ] TypeScript and bundle checks executed.
- [ ] Web and native screenshots compared.
- [ ] Remaining differences documented.
- [ ] Device interactions verified.
- [ ] Owner approval recorded.

Unchecked items remain NOT VERIFIED.
Never publish OTA automatically.
