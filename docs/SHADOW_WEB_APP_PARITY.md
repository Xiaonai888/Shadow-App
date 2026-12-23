# Shadow Web → Shadow App: binding source-of-truth contract

Status: implementation governance, **not a claim that App parity has been achieved**.

## Repositories and roles

| Source | Role | Permission |
| --- | --- | --- |
| `Xiaonai888/Web-React-2` / `main` | The current **mobile Web** design, state transitions, copy, navigation, components, behavior, semantics and business-facing UI | Read and compare; do not modify as an App side effect |
| `Xiaonai888/Shadow-Backend` / `main` | Real server routes, auth, data formats, limits and user entitlement decisions | Read and verify; do not modify as an App side effect |
| `Xiaonai888/AdminDashboard` / `main` | Admin-owned features only | Read when relevant |
| `Xiaonai888/Shadow-App` / `main` | Existing native behavior and target code | Make scoped, reviewed changes here |
| `Shadow-App` / `shadow-sync-memory` | Change-report checkpoints, unresolved work and previous reviews | Read latest; do not treat it as parity proof |

## Non-negotiable AI order of operations

1. Determine the exact **Web route and screen state** for the requested feature. Read latest code, imported child components, utilities, translations, icon/asset references, CSS/tailwind classes, dynamic flags and navigation. Read Web AGENTS.md.
2. Determine the exact **App native route and screen state** and read its current code plus dependencies and root/nested AGENTS.md. Identify last known-good revision. Read `feature-registry.json` and latest sync queue; never infer implementation from a file name.
3. Verify any required Backend route/service, authentication scheme, limits, server filtering/pagination, public/private data and error shape. Do not implement a guessed endpoint. Keep privileged work on the server.
4. Create the explicit parity matrix (below) and assign each line as matching / missing / different / platform adaptation / deferred / blocked. Compare both logged-out and logged-in views where relevant.
5. Implement only verified native equivalents using shared hooks and reusable native primitives. Preserve business rules and cost. No self-directed UI redesign.
6. Run existing tests/checks; compare real mobile Web and device screenshots for the same viewport, account state, language, theme and dataset. The test evidence must actually exist. Note platform-specific differences instead of declaring 100% parity.
7. Update feature-registry and handoff/queue records without erasing history. Deliver full-file ZIP and a truthful release-status note. **Do not publish OTA.**

## Required parity matrix (one per page or flow)

| Check | Web evidence | App evidence | Gap / action | Verification |
| --- | --- | --- | --- | --- |
| Route, guest state, login state | exact Web paths + revision | exact App paths + revision | required differences | screenshot + interaction |
| Header, footer, icons, spacing, fonts, colors | Web component/style/assets | native primitives/assets | missing or adaptation | same-size screenshots |
| Main components, order, tabs, filters, forms | Web JSX and handlers | native components | missing handlers or fields | taps and navigation |
| Loading, empty, error, offline, retries | data and UI logic | native data and UI | specific states | scenario tests |
| Account roles, paywalls, entitlements | Web and Backend rules | native API/auth flow | authorization differences | approved test accounts |
| Content refresh, cache, request limits | Web provider + API/TTL | native logic | TTL/trigger/dedup differences | network/request tests |
| Accessibility, languages, dark mode, scroll restoration | Web and mobile screenshots | native device behavior | platform adjustments | device tests |

## Mine page: explicit minimum target

Read `Web-React-2/src/pages/Me/Me.jsx` and its current dependencies before native Mine changes. This list is a **guide**, not a substitute for reading the latest Web implementation.

- Guest `/me` shows the whole Mine shell: support/inbox/settings, guest avatar and **Click to Login**, subtitle, 0 Diamond/Coin/Voucher, side-by-side Wallet/Check-in, Author Dashboard shortcut, Premium bar and the visible menu. It must **not** render the Login form as the Mine page.
- Login happens on a separate navigation destination only after tapping a login affordance or gated action; return appropriately without losing the Mine route.
- Authenticated Mine shows current avatar/name, safe account/profile switch, real wallet values, role-aware actions, premium status if available, unread badges where supported, and logout; use server-authorized responses and bounded private caching.
- Match actual Web card radii/spacing, icon treatment, font weight, banner text, row ordering and menu availability. Hide Web-only install prompt in the installed native client **only if owner-approved**; disclose intentional platform differences.
- Footer remains navigable; active tab and back behavior must be correct. Avoid placeholder pictograms where actual brand asset exists.

## Native visual comparison discipline

Read Web mobile CSS and visual assets and compare Web/App at approximately equal logical width and font scaling. Verify Khmer first, then English and other supported languages. Include both dark/light, no account/account, slow connection/no network and long scroll. Native touch target, safe area, device keyboard and hardware back are allowed platform adaptations. Keep the original intended hierarchy.

Do not claim "same as Web" based on component name, rough layout, JSX alone, build success or one screenshot. Give precise unmatched details. Do not fabricate screenshots or invent verification percentages.

## Content/data refresh vs. code update

- **Content refresh**: Existing Web `src/providers/SmartRefreshProvider.jsx` uses route-scoped change keys and `/api/public/content-versions`; inspect its current version and the Backend response before mirroring it. Native changes should use route-aware, foreground/visibility-aware checks, no hidden-page polling, bounded frequency, cache invalidation, dedup, request budget, preserve rendered data, and account isolation.
- **OTA code delivery**: Existing App `src/updates/AutoUpdateGate.tsx` checks already-published compatible Expo updates. This does not publish changes and does not replace content refresh.
- **Owner manual publish**: GitHub Actions `Shadow OTA - Publish Preview` (`.github/workflows/shadow-ota-publish.yml`), link: https://github.com/Xiaonai888/Shadow-App/actions/workflows/shadow-ota-publish.yml. Source commits, CI checks and ZIP installs must not auto-publish. Never add automatic triggers to release workflows.
- A new APK may be required for incompatible native dependencies/runtime/config changes. Always distinguish source readiness, CI success, OTA publish success and actual on-device verification.

## Existing synchronization system — do not duplicate or replace

The current `feature-sync/` framework, `shadow-sync-memory` branch, and workflows are **change inventory and project memory**. They are not full semantic UI parity tests. Use them to discover changes and keep unresolved work visible. A new static parity check can supplement them, but never equate a matching route or filename with a matching user experience.

## Stop and report rather than guessing

If source is unavailable, Web and Backend contracts disagree, user permission is unclear, or implementation would break existing functionality, isolate what is verified, explain the gap and do not silently improvise. Preserve the current source and do not release an unreviewed partial mock as a finished feature.
