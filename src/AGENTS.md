# Shadow App source instructions — required for all edits in `src/`

This adds to root `AGENTS.md`; it does not override existing security, account, rate-limit or release rules. Read root `AGENTS.md` first. These instructions apply to all App source, including guest and authenticated screens, shared UI, APIs and native behavior.

## Mandatory AI workflow before each code change

1. Read root `AGENTS.md`, this file, `docs/SHADOW_WEB_APP_PARITY.md`, `docs/AI_WORK_ORDER.md`, `feature-registry.json`, `feature-sync/AI-HANDOFF.md`, `feature-sync/INTEGRATION.md`, and the latest checkpoint and pending changes from `shadow-sync-memory`. Report unavailable/stale sources; do not assume they are synchronized.
2. Read **current committed main** of `Xiaonai888/Web-React-2`: the exact mobile route, page/component, imported children, assets, CSS, icons, localization, navigation, state, refresh, error/empty handling and feature flags. For API work read the actual `Xiaonai888/Shadow-Backend` route/controller/security contract; read `Xiaonai888/AdminDashboard` only when relevant.
3. Read **current committed main** of this `Xiaonai888/Shadow-App` repository: navigation, exact target component, dependencies, cache and security logic. Record both source commits. Use the latest real sources, not screenshots or earlier chat summaries alone.
4. Map Web-to-App parity by route and identical screen state (guest/logged-in, account role, locale, theme, loading, error, offline, permissions). List matching, different, missing and blocked behaviors and known platform accommodations before editing. Determine a known-good rollback commit.
5. Implement one complete and verified page/flow at a time. Keep working features and backend authorization. Use real Web labels and icon assets, not guessed UI, fake APIs or placeholder interactions disguised as functioning features. Capture true differences. No discretionary redesign.
6. Run available static/TypeScript/bundle tests and relevant scenario checks. Only claim device-tested if actual Android/iOS evidence was observed. Note explicitly what was not tested. Update feature-registry and handoff documentation with true status and missing work.
7. Deliver at most five complete New/Replace files per ZIP unless justified, give separate exact paths, sources, tests, rollback and next task. `Done, next` confirms only that the owner installed the files, not device verification.

## Critical UI examples and cost rules

- **Mine guest page is a full Mine page**, not a login form. Clicking guest avatar/login opens a distinct Login page. Preserve real Web layout and order: header actions, avatar/profile, balances, wallet/check-in, author shortcut, premium and menu rows. Authenticated Mine uses actual account-scoped private API data. Never invent balances or expose private data to guests.
- Preserve Web's visual structure, fonts/colors, icons, buttons, spacing, dialogs and navigation, except necessary native safe-area/keyboard/touch targets. Compare at similar mobile viewport sizes, including dark mode, Khmer and all supported languages, error and slow-network states. UI similarity alone is not feature parity.
- **Content refresh ≠ OTA update.** Check Web `src/providers/SmartRefreshProvider.jsx` and verify Backend `/api/public/content-versions` before any native version-check implementation. Bound frequency, cache TTL, page size, concurrent requests and retry; use route visibility, account isolation and stale-while-refresh. Avoid new Render/Supabase load.
- Reuse backend, Cloudflare and existing app infrastructure. Never create an extra service, credentials in App, fake endpoint or direct privileged data access.

## Manual owner-controlled OTA (no exceptions without explicit approval)

- Source edits in GitHub must NOT publish to the installed App. Passing CI must NOT publish. The owner decides when to release.
- **Only manually triggered** `Shadow OTA - Publish Preview`: `.github/workflows/shadow-ota-publish.yml` at https://github.com/Xiaonai888/Shadow-App/actions/workflows/shadow-ota-publish.yml. Keep its `workflow_dispatch` trigger. Never add push/schedule/PR triggers or chain CI to OTA publication.
- Once explicitly published, compatible installed Apps can check/download/restart to apply OTA. Native runtime changes may require a new signed build. Keep these distinctions in every status report.
- Automated read-only audits/checks are permitted, but must never deploy, release, write Backend/DB or leak credentials.

Use the work order in `docs/AI_WORK_ORDER.md` at the beginning/end of each implementation. Preserve existing `feature-sync` system; a change inventory is not proof of native UI parity.

## Required UI Evidence

All UI changes must follow
docs/ui-reference/AI_UI_GATE.md.

Inspect route-specific Web measurements and
reference screenshots before implementation.

Reuse verified tokens and native components.
Do not reuse Mine tokens for unrelated pages.

Run relevant visual audits and record differences.
Never claim parity without native device evidence.
