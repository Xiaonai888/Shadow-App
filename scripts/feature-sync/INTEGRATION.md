# Central integration
Read root AGENTS.md, feature-registry.json, index.json, checkpoints.json and AI-HANDOFF.md before work. Review changes/ and queue/pending.json if present. Never treat an absent queue as synchronized. Web and Backend must maintain their own ledgers; App copies are not authoritative. Every new feature needs stable ID, source commit, paths, API and permissions, native impact, verification and gaps. Never claim parity from file counts or close unresolved work automatically.

Clone Web and Backend separately with full history and correct origin. Fetch origin main in each before each scan. Run from App root:

    node --test scripts/feature-sync/*.test.mjs
    node scripts/feature-sync/sync-cli.mjs /path/to/web /path/to/backend

The command intentionally refuses null checkpoints or missing source ledgers. Review the historical baseline and explicitly approve commit SHAs before initialization; do not use current head merely to skip historical changes. After review, use the same command with --apply to record reports and rebuild queue, inspect diff, then manually commit the memory files. A failure after the first source may leave its durable report and cursor advanced; rerun after fixing the second source. No automatic commit or deploy. Scheduled workflow previews only and may fail until baseline and repository access are ready. Preview queue reflects persisted reports, not proposed reports. No production API or database calls.
