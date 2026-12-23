# Shadow Permanent AI Handoff

## Current checkpoint

- Feature Sync foundation S1 is operational.
- Web and Backend change reporters are installed.
- Central Sync Memory workflow run #1 passed.
- Persistent memory branch: shadow-sync-memory.
- Initial queue: 197 needs_review records.
- Legacy inventory and feature parity remain unverified.
- Shadow App development resumes at Stage 5H.

## Mandatory startup

Before implementing any feature:

1. Read root AGENTS.md on main.
2. Read feature-registry.json on main.
3. Read feature-sync/index.json on main.
4. Read feature-sync/INTEGRATION.md.
5. Read feature-sync/PERSISTENCE.md.
6. Read the latest checkpoints, queue and change reports
   from the shadow-sync-memory branch.
7. Inspect current Web, Backend and App source code.
8. Identify affected feature IDs and unresolved changes.

Never use stale main-branch checkpoints as current memory.
Never rely on ChatGPT conversation memory alone.

## Permanent memory source

Repository: Xiaonai888/Shadow-App
Branch: shadow-sync-memory

Required paths:

- feature-sync/checkpoints.json
- feature-sync/queue/pending.json
- feature-sync/changes/web/
- feature-sync/changes/backend/

## Development rules

- Preserve stable feature IDs and historical evidence.
- Review unresolved changes before affected App work.
- Compare behavior, not only filenames or routes.
- Record missing features, API changes and dependencies.
- Update the feature registry after each delivery.
- Record tests, known gaps, rollback and next action.
- Never mark untested features as verified.
- Never manually advance checkpoints to hide changes.
- No automatic deployment or production database traffic.
- Preserve all existing security and performance rules.

## Remaining synchronization improvements

- Complete granular feature inventory and ID reconciliation.
- Semantic feature comparison and API contract verification.
- Review resolution and feature-level version tracking.
- Android, iOS and Web regression automation.
- Admin App Sync Center.
- Release parity gate.

These improvements may proceed incrementally alongside
App development. Do not rebuild the working S1 foundation.

## Next App task

Stage 5H: Account Profile and First App Test Preparation.

Inspect existing account/profile APIs and current source.
Verify committed dependency manifests.
Prepare real Android and iOS testing.
Do not claim device verification without actual results.
