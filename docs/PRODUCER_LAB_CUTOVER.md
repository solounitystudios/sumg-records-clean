# SUMG Producer Lab cutover — December 21, 2026

The official label deployment must not execute YouTube delivery. This branch removes the website cron, redirects old admin pages to a handoff, denies legacy server actions and core delivery entry points, and decouples automatic audio-inbox intake from general label asset upload. Older deployment code remains recoverable in Git; no master, media, channel, or upload record is deleted.

## Safety gates

- Deployment baseline: review/sumg-owner-creative-lab @ 84c1879832106f1e578ecd1a7eaaca2cf4b2747c.
- Production channel scheduling paused and a reversible database hold rejects active queue transitions and legacy channel credential edits. Existing credential pairs copied to encrypted storage; do not remove legacy columns until cutover is verified.
- The handoff link remains disabled by default. Set PRODUCER_LAB_HANDOFF_READY only once the independent HTTPS service is verified at lab.sumgrecords.com.
- Do not adopt stale branches or deploy a second writer. Review PRs #28, #37, and #38 for reusable implementation and tests.
- Do not turn on delivery, reconnect with expanded Google scopes, or clear legacy data until both Vercel targets are verified retired and the private Producer Lab runtime has a narrowly scoped connection, rights authorization, channel verification, approved media hash, and one successful private upload pilot.
- The separate pilot source / SQL package is retained outside the public repository. No secrets belong in Git, public storage, logs, or deployment manifests.

## Verification required before release

Full application typecheck, lint, existing tests, production build and signed-in owner handoff; verify label public pages remain accessible. Confirm legacy cron produces no new runs and old endpoints return 410 on every deployment. Review any automatic preview activity. Do not deploy or merge based solely on source-level checks.
