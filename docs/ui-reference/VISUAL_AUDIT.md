# Shadow Web vs Native — Mine guest visual audit

**Scope:** Mine, guest (logged out), English, light theme, 390x844 and 430x844 logical px. This Stage 5 is a **measurement and review tool**, not a program that converts JSX/CSS to React Native, and not an assurance of pixel parity.

## Run

1. Commit these five files to `Xiaonai888/Shadow-App` main. No OTA update or APK build required for the audit scripts.
2. Run **Shadow UI Visual Audit - Mine Guest** manually: `https://github.com/Xiaonai888/Shadow-App/actions/workflows/shadow-ui-visual-audit.yml`.
3. Download the `shadow-ui-visual-audit` artifact. It contains actual Web viewport PNGs, geometry drift JSON, a visual report, and (if device screenshots exist) side-by-side/difference PNGs.
4. For image comparison, first capture a **guest-only** Mine native screenshot without personal data. Crop it without scaling to **390 x 844** for `visual-input/mine-390.png` and **430 x 844** for `visual-input/mine-430.png`. Commit these optional screenshots to the App repository, and rerun the audit. These paths are inputs, **not part of this ZIP**. Never put signed-in screenshots, receipts, secrets or user information in GitHub. Android/iOS screenshot safe areas and system bars must be normalized before comparison; do not stretch photos to satisfy size.
5. Read `VISUAL_REPORT.md`, `geometry-drift.json` and comparison PNGs. Correct the target App component, not the reference evidence, unless the Web source has legitimately changed.

## What each status means

- `web_reference_stable`: measured Web geometry is close to the stored Web reference; says nothing about App.
- `web_reference_drift` / `review_anchor_mapping`: the current Web has changed, or reference indices are no longer reliable; review anchors before trusting dimensions. The index-based check is deliberately provisional.
- `awaiting_native_screenshot`: browser evidence is available, but native UI has **not been compared**.
- `manual_review_required`: native screenshot exists and a pixel difference report was generated. A green workflow is not approval of UI similarity; a human must inspect safe areas, icons, fonts, screen states and interactions.
- `dimension_mismatch`: wrong screenshot viewport; comparison is not valid. No implicit resize.

The visual comparator reports a fraction of pixels with RGB-channel difference over 24 and a mean channel difference. It intentionally has no automatic PASS threshold: different renderers/antialiasing can cause false differences, while apparently similar screenshots can hide broken interactions. Web geometry drift is reported independently of the device image score.

## Safety and workflow policy

- This Action runs on `workflow_dispatch` only. It never invokes `shadow-ota-publish.yml`, EAS, Backend, Supabase, Render or private accounts.
- Web page is built locally; the browser blocks API requests. The same allowlist of public CSS/font resources as the existing `measure.mjs` is used. This creates an offline **guest fixture**, not a complete production state.
- The script installs Playwright and Pillow in isolated runner directories only; app `package.json` and lockfiles are unchanged.
- Do not compare logged-in, Khmer or dark-mode screenshots to this reference. These are separate coverage tasks and have not been measured yet.
- Preserve root and `src/AGENTS.md`, Stage 1–4 references, business logic, caching, permissions and manual OTA release.
