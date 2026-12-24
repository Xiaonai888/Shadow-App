# Shadow App — Mandatory repository instructions

Scope: all files in `Xiaonai888/Shadow-App` (Android and iOS). Applies to AI agents, humans, automation, fixes, reviews and release work. Read this file and any applicable nested AGENTS.md before editing. More-specific instructions may not weaken these protections. Owner decisions and higher-priority safety requirements take precedence.

## 1. Project contract and current checkpoint

- Shadow App is the official **React Native + TypeScript + Expo** mobile client, not a WebView wrapper of the whole website.
- Reuse the existing Shadow system:
  - Web reference: `Xiaonai888/Web-React-2` (mobile view, components, behavior, translations).
  - Backend API: `Xiaonai888/Shadow-Backend` (existing Render service).
  - Admin: `Xiaonai888/AdminDashboard`.
  - Existing Supabase and Cloudflare services remain authoritative; do not create parallel databases or services without explicit approval.
- Current native baseline: Stage 1A / 0.1.0. The sample reader is a demo; anonymous catalogue is only a limited read-only preview. Existing-account login, authorized real episode reading and author account functionality remain pending. The official production logo and exact Web mobile UI parity are not yet verified.
- Governance checkpoint: ensure all five repository-protection files are actually committed and the guard passes before feature work. Stage 1B governance completion restores the three missing dot-path files and establishes store-based testing and stricter Web parity. This checkpoint is not a functional migration and does not declare any existing feature complete.
- Do not change the application identifiers, scheme, Expo project ownership, signing identity, store listing, release channel or version numbering strategy without owner approval. Current provisional package/bundle identifier: `com.xiaonai888.shadow`. Confirm availability before first signing.
- Never migrate the entire site at once. Work in small, working, testable stages. The first useful release must provide an end-to-end reader experience: authentic Shadow home/catalogue, search, story detail, chapter list, existing-account login, authorized free reading, next/previous episode, reading-position/history behavior, qualified view tracking and read-only reader/author account/profile where supported by the current Web. Include as many additional fully verified features as practical in incremental batches; defer unfinished areas explicitly in the registry instead of presenting nonfunctional controls. Payment/paid unlock, chat, editing, commerce and other complex features require their own dependency, security and store-policy reviews. Do not silently substitute mock data for live functionality.

## 2. Mandatory AI startup and migration ledger

Before modifying anything:
1. Read this file and `feature-registry.json`, inspect Git status, the latest committed source and current dependency versions.
2. Locate the exact Web page, imported components/utilities, existing API client, and related backend route/controller/middleware/service/query. Read the corresponding Web and Backend AGENTS.md. Admin-managed features require inspection of the existing Admin behavior and flags.
3. Compare current Web route declarations, page/source files and hashes against the registry's baseline. Review changed code for behavior changes even when routes are unchanged. An inventory entry is not proof of feature parity.
4. Record a known-good revision for rollback. Identify the requested feature, its dependencies, intended status, unknowns, and regression risks before implementing.
5. If a dependency, current source, authorization contract or required test is missing, stop the affected change and report the blocker. Do not guess endpoints or authentication behavior.

### Feature registry is the source of truth for migration progress

- Preserve the baseline inventories, stable IDs, historical entries, paths, source hashes and provenance; do not auto-delete entries when Web changes. Record renamed, removed, deferred or web-only functions with reason and owner decision. Capture features implemented inside shared utilities or existing routes, not only new pages.
- Update the registry with each feature batch: feature ID/name, observed Web/Backend source paths and revision, API contract, App file paths, dependencies, current implementation status, platform test evidence, known gaps and next step.
- Do not mark a route migrated simply because its UI renders. Do not call a feature device-verified until the relevant real device test is recorded. Distinguish planned, deferred, source-prepared, automated-tested, Android-verified, iOS-verified and fully verified as appropriate; maintain the existing registry schema or explicitly review a compatible migration before changing it.
- Never invent a completion percentage or count paths as business features. If reporting percentage, state the defined scope and denominator. Stage 1A already has unverified/deferred items: retain them.
- When Web gains a new feature, add it to the pending inventory; do not force it into an existing App release. Production behavior is never removed just because App has not migrated it.

## 3. Change isolation and owner review

- Solve ONE confirmed issue or ONE approved feature at a time. Keep changes narrow and reviewable. Prefer batches of at most five changed files unless the owner approves a justified exception; never create broken intermediate stages simply to meet a file count.
- Do not remove working behavior, exported functions, authorization, middleware, rate limits, feature flags, routes, cache invalidation or compatibility fallbacks. Explicit owner approval is required before deliberate removal or any cross-repo/database/business-rule change.
- Reuse shared components, hooks, API utilities and constants; do not duplicate a business rule or build a second auth/payment/storage system. Separate platform-specific behavior only when it is actually required; test both platforms.
- Do not blindly upgrade Expo, React Native, React, TypeScript or dependencies. Verify actual SDK compatibility; isolate upgrades; do not run forced audit fixes, mass updates or regenerate a lockfile without reason. Commit the reviewed package-lock.json with dependency changes. Never commit node_modules.
- Do not modify the existing Web, Backend, Admin, Render, Supabase, Cloudflare or project settings without a separate authorized, scoped change.
- For every delivery: provide exact New/Replace paths, reason, protected functionality, tests actually run, failure/unverified items, rollback point and next stage. Stop after the current batch. “Done, next” confirms the owner's installation step; it is not automatic proof of runtime success.

## 4. UI/UX and localization

- Preserve the owner's existing Shadow mobile Web visual identity, layout, navigation, labels, cards, proportions and behavior as the reference; no redesign without explicit approval. Stage 1A demo layout is not evidence of final UI parity. The owner requires the same UI and user flow throughout: preserve screen order, tabs, menu items, routes, default states, filters, pagination, typography, colors, spacing, imagery, button/icon positions, forms, validation, dialogs, back behavior, account switching, access/error handling and feature semantics from the current mobile Web. No discretionary redesign; only modest animation refinements and necessary native platform accommodations (safe areas, keyboard, system back gestures, accessibility) are permitted without a separate design decision.
- Default white/black/grey base, restrained existing purple/yellow accents only. Preserve the real brand assets when provided, existing dark mode and reading themes. Existing back symbol: `<`. Search uses a header icon leading to its own page; standard feedback popups centered and auto-dismiss in roughly 2–3s when appropriate.
- For every migrated screen or flow, capture the Web reference source revision and route, inspect shared dependencies and record an explicit parity checklist in the feature ledger. Compare equivalent mobile screen states and real data (loading, empty, success, errors, access restrictions, dark mode, supported languages, navigation and scroll restoration) on both platforms; capture reference vs native screenshots at equivalent viewport sizes when possible. Report every observed difference, its reason and verification status; do not declare exact parity from source inspection or a bundle alone.
- Use reusable native header/footer/card/button, loading, error, empty, accessibility and theme primitives. Add safe areas, keyboard handling, appropriate touch targets, readable Khmer text, Android hardware back, iOS back gestures, safe tablet orientation/responsiveness and reduced-motion support.
- Keep optional splash/refresh animations lightweight; data readiness, responsiveness and accessibility take priority. No unnecessary full-screen reload or artificial delay. Remember scroll position where the Web feature expects it.
- Match current display languages `km`, `en`, `zh`, `ja`, `ko` and language/country preference/override behavior. Use the existing Web translation keys/meaning as reference and build one native translation layer, not per-page dictionaries. Localize labels, placeholders, errors, empty states, accessibility labels; preserve user-created story text and names. Do not mark production UI complete without light/dark and language checks.
- Data-driven screens require initial/loading-more, error, empty, success, end-of-list (when paginated) and retry handling. Do not expose unfinished screens as working production functions.

## 5. Data and cost discipline

- Use shared Backend API for existing business logic and authenticated requests. Inspect actual server registration, request fields, response shape, Auth/role/ownership, middleware, pagination and cache before using an endpoint.
- For growing lists use bounded server-side page sizes/cursors; default about 30 or the existing smaller verified limit, max normally 100 with explicit justification. Stage 1A preview keeps five items. Do not fetch entire datasets and slice only on device or create N+1 request loops.
- Prefer existing API and shared cache; deduplicate concurrent requests, cancel obsolete reads, prevent repeated refresh/background polling, set bounded retry/backoff and timeouts. Cache only with appropriate TTL/invalidation; isolate private data by account and never retain stale paid/private content after logout or access revocation.
- Do not change view counts, reading rewards, reading history, unlocks, balances, purchase/accounting or author payouts to simplify App work. Reuse qualified-view and anti-duplicate logic, idempotent operations and server entitlement checks. Do not report fake views from previews/tests.
- Keep production test traffic low. Never write real user data, payment transactions, storage or financial records as test shortcuts. Read-only or disposable test data by default. Record which endpoint is tested and which environment.
- When media is later added, reuse existing signed, authenticated direct Cloudflare paths, device-side compression and existing type/size rules. Do not introduce Render upload fallback, new storage buckets or secrets without permission.

## 6. Security and secret protection (non-negotiable)

- Never create, request, generate, upload, commit, package or suggest adding any environment file or environment template (including .env.example), signing key, certificate credential, database dump, unreleased private data or credential file to GitHub or deliverable ZIPs; not even placeholders in env files. Give necessary variable NAMES and purpose to the owner privately, not a credential/template file.
- Never commit actual secrets in ANY file, including app config, source, README, registry, Git history, issue comments or logs. No service-role/private database credentials, backend signing/JWT secrets, payment/HMAC keys, Cloudflare credentials, Telegram bot tokens, personal access tokens, passwords, private Apple/Android signing material or API secrets in mobile code.
- Treat the entire mobile binary, including JS bundle, Expo config, embedded resources and `EXPO_PUBLIC_*` values, as readable by end users. Expo build secret variables are only for build-time use and do not make an embedded client-side secret private. Store privileged credentials in trusted server/hosting dashboards or approved signing management; never copy them to the app.
- Use only server-authorized identity/access decisions. Preserve device key/network-ticket/login-verification/recovery/session limits, age/country/role checks, ownership, author permissions and all existing safety flags. Store session tokens using reviewed platform secure storage (Keychain/Keystore), not plaintext storage or logs. Never store passwords; clear per-account sensitive state and caches on logout or account change. Never implement auth by bypassing safeguards or using Admin credentials.
- App input, API data, rich text, links, deep links and media URLs are untrusted; validate type, bounds, destinations, schemes and origin where relevant. Render text safely; review sanitized rich content explicitly. No unsafe WebView or arbitrary redirect. Only request device permissions required by an approved feature.
- Payment and monetized content rules must be reviewed for each target store before implementing a purchase flow. Do not invent a billing bypass or use client-side balance mutation.
- Keep `.gitignore`, `.easignore`, repository-guard script and GitHub workflow synchronized and enabled. Do not force-add forbidden files, use no-verify, alter hook configuration, disable scans, dismiss valid alerts, or bypass a failed guard to ship. Review all changes to security controls separately.
- If a secret is suspected to have leaked: STOP, do not repeat its value, notify the owner privately, rotate/revoke it immediately, review provider access and sanitise affected history using an explicitly approved incident plan. Deleting the latest file alone is insufficient. Use private vulnerability reporting or an established private channel; no real secrets or private user data in public issues.
- Before every delivery inspect all ZIP/source files and confirm no secret, environment file, private user data or unwanted generated binary is included. Do not print matched secret values.

## 7. Source control policy and checks

The default branch is `main`. Use manual owner-controlled releases only. Source-control checks are NOT a deploy/build/upload automation.

- Install repository-local Git hooks once on each development computer:
  `node scripts/repository-guard.mjs --install-hooks`
  This installs pre-commit and pre-push protection only if no conflicting hooks or custom hook path exists. If it stops, inspect and integrate the existing hooks safely; never overwrite or bypass them.
- Before staging, inspect changed files. After staging, run:
  `node scripts/repository-guard.mjs --index`
  The guard checks tracked/staged paths and high-confidence secret patterns. Local hooks additionally check new commits before push. A file ignored by Git may still be uploaded via GitHub web UI or forced into Git, so do not treat ignore rules as server enforcement.
- GitHub Actions: `Shadow Repository Guard`, job `repository-guard`. It performs read-only source checks, including commit history, with no npm install, no production APIs, no store signing secrets and no deploy. Keep it required on main after the owner enables the ruleset.
- Owner setup required: GitHub Settings > Advanced Security: enable Secret Protection/Secret scanning and Push protection where available. Settings > Rules > Rulesets: target main, require a pull request and the repository-guard status check, block force pushes/deletion, avoid bypasses. A required check blocks merging to protected main, not the initial upload to another branch. File path push rules require eligible GitHub plans/repositories; do not claim they are active without verification.
- Keep `.easignore` exclusions at least as strict as `.gitignore` because EAS uses it when present. Inspect EAS archive before any real build; keep required tracked app sources, lockfile and config; never upload local credentials or forbidden environment files. Use managed signing/approved EAS file variables only when necessary and do not embed privileged secrets in the client.
- Do not commit build outputs (APK/AAB/IPA, dist, generated archives), credentials, caches, debug logs or OS junk. Use signed builds from Expo/approved storage for private testing. Do not auto-deploy from GitHub, auto-submit to Google Play/App Store, auto-publish EAS updates or create store releases without explicit owner approval.

## 8. Verification and release gate

For a feature/code change, as applicable rather than fabricating test evidence:

1. Run `node scripts/repository-guard.mjs --self-test`, `--index` and GitHub guard after committing.
2. Review full diff, including security/performance, registry and dependency changes; confirm protected behavior is unchanged.
3. Run `npm run check:types`, relevant tests and `npm run bundle:check`. Check Expo compatibility when deps change. Metro bundles are not signed native builds or device tests.
4. Test relevant flows (normal/failure/permission rejection, empty/slow network, retry/cache, back navigation, account switch, offline behavior) with approved test accounts. Verify real Android and iOS (including supported iPad/tablet where relevant) using signed store-test builds (Google Play testing and TestFlight) before marking those platforms verified.
5. Record exact results and what could not be tested. Never state 100% completion or successful install based only on syntax/bundle checks.
6. Only with owner approval, manually build store-distribution Android AAB and iOS build using the EAS preview profile (production is reserved for the later public release). Upload through Google Play Console internal/closed testing and App Store Connect TestFlight; send authorized tester installation/invitation links via Telegram, not Android APK or arbitrary IPA files. Do not publish publicly or auto-submit. Preserve stable package/signing identity and comply with account, review, OS and device eligibility requirements. A store-test build is not automatically a publicly released app.
7. If a regression occurs, stop subsequent stages, compare the known-good commit, repair only the responsible change and repeat tests. Do not roll back unrelated functionality.

Open issues from Stage 1A: actual native signed build and physical-device tests, secure real-account login, author authorization/profile, real episode reading and view integrity, full UI/translation/theme parity, verified app logo/identifier, and device-supported distribution. Do not conflate repository governance with completion of these features.

## Mandatory Feature Sync and Permanent Project Memory

Before any implementation, including work resumed in a new AI chat:

1. Read feature-registry.json, feature-sync/index.json,
   feature-sync/checkpoints.json, feature-sync/AI-HANDOFF.md
   and feature-sync/INTEGRATION.md.
2. Read feature-sync/queue/pending.json and relevant change
   reports when available.
3. Inspect the latest committed Web and Backend sources.
4. Check for missed commits and unresolved feature changes.
5. Identify the exact feature IDs, dependencies and API contracts.
6. Never assume that a feature is synchronized merely because
   its page or source file exists.

After every implementation:

- Update the feature registry and permanent project memory.
- Record source revisions, affected files, tests, known gaps,
  rollback points and the next required action.
- Preserve historical records and unresolved changes.
- Verify Web and App behavior, including buttons, dialogs,
  permissions, validation and business rules.
- Never mark Android or iOS as verified without actual evidence.
- Never advance checkpoints manually to hide missing changes.
- Keep synchronization outside the mobile runtime.
- Do not introduce Render or Supabase requests for source audits.

The permanent project memory is authoritative across AI chats.
Chat history alone is not sufficient evidence of project status.

Preserve all existing security, performance and release rules.
Never automatically deploy or release an App update.

## Authoritative Sync Memory Branch

The latest synchronization memory is stored in the
shadow-sync-memory branch, not main.

Before every App development task, AI must inspect:

- feature-sync/checkpoints.json
- feature-sync/queue/pending.json
- Relevant feature-sync/changes/ reports

Read these files from shadow-sync-memory.

Read AGENTS.md, feature-registry.json and AI-HANDOFF.md
from main.

If memory is unavailable or stale, report the limitation.
Never assume missing records mean feature parity.

The central workflow records source changes, not proof
of native implementation or device verification.

Preserve the working synchronization foundation and
continue improving it incrementally.

## Mandatory UI Reference System

Before any UI implementation, read:
- docs/ui-reference/AI_UI_GATE.md
- docs/ui-reference/UI_HANDOFF.md
- docs/ui-reference/VISUAL_AUDIT.md

Use current Web measurements, verified design
tokens, real assets and shared native components.

Never guess UI dimensions or redesign Web layouts.
Missing native evidence means NOT VERIFIED.
Keep OTA publication manual and owner-controlled.
