# Shadow App repository-wide AI implementation instructions

Read and follow `/AGENTS.md`, `/src/AGENTS.md` for application source, `/docs/SHADOW_WEB_APP_PARITY.md` and `/docs/AI_WORK_ORDER.md` **before proposing or modifying Shadow App code**. These files work together; the stricter security and release rule prevails. For historical project status use `/feature-registry.json`, `/feature-sync/AI-HANDOFF.md` and the `shadow-sync-memory` branch, not this note.

**Source of truth:** Mobile UI and flows must follow the current `Xiaonai888/Web-React-2` repository. Use `Xiaonai888/Shadow-Backend` only for verified existing API/authorization rules. Native target is this repo, `Xiaonai888/Shadow-App` (React Native / Expo). Never guess a Web UI from memory, a screenshot alone, or an existing approximate native screen. Read the complete relevant Web page and dependencies, then compare the App route/component with the same guest/login and theme/language states.

**Critical example:** `/me` is a fully rendered Mine page **even when logged out**. Clicking its profile/login affordance goes to the **separate login screen**. Never show LoginScreen in place of guest Mine. Preserve Web sections and ordering rather than inventing cards or labels.

Before each change, present a concise parity map with Web/App file paths and commit identifiers, functional differences, API permission/caching requirements and realistic verification. Finish one page/flow per stage. Preserve existing features, limits, security checks and platform adaptations. Avoid fabricated APIs, placeholder functionality masquerading as working UI, or unverified success claims. Record outstanding differences explicitly.

**Release policy:** GitHub source edits do not publish updates. `Shadow OTA - Publish Preview` is intentionally manually triggered by the owner; no auto-publish or auto-deploy. Once manually published, a compatible App may auto-download that update. OTA is different from data refresh. Do not touch release workflows without explicit request.

For deliveries: up to five complete New/Replace files per ZIP, each full path, note source versions, real tests, unverified device behavior, safe rollback and next step. No secret/env files, signing keys, binaries or backend/database changes in source deliveries.

## Mandatory Visual Parity

Follow docs/ui-reference/AI_UI_GATE.md
and docs/ui-reference/UI_HANDOFF.md
before modifying any UI.

Use measured Web styles and real assets.
Run visual comparison before parity approval.
Never substitute guessed layouts or icons.
