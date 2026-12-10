# Git delivery and hosted database status

Latest update2026-12-10: after the explicit release request, commit8da9e7d is now deployed production/READY at https://game-bug-go.vercel.app/. Guest Chrome flows12/12 and6 leaderboard APIs PASS. No main merge or additional Spider task execution. Details:`../release-8da9e7d/README.md`. Earlier deployment-pending notes below describe the pre-release status.

## Current status: migration applied

2026-12-10. Owner completed official Supabase CLI login directly in the local PowerShell/browser flow. No verification code or token passed through chat or Git. Project `aabbjysxevyoroxbpcwq` (dashboard name BugGO Local, hosted production branch) matches the server configuration and the main Vercel site's Google OAuth redirect host.

Applied only migration012 through `supabase db query --remote=<verified ref> --file migrations/012-early-exit.sql --yes`; no bulk db push/reset or unrelated migration ran.

- `scores.completed`: boolean, NOT NULL, default true.
- Live audit found missing runtime UPDATE rights. Grant column-only UPDATE to trusted buggo_backend: score,caught,level,duration_ms,played_at,completed,perfect. No table-wide UPDATE or permission to rewrite user_id/round_id.
- Restrictive UPDATE RLS policy allows only existing rows with completed=false; completed rows stay immutable. Browser write restrictions remain in place and RLS remains enabled.
-26 existing scores before and after; all26 still completed,0 null flags. No player scores rewritten/deleted or synthetic leaderboard entries created.
- Real buggo_runtime EXPLAIN of upsert PASS without ANALYZE or executing writes. Metadata evidence: `hosted-before.json`, `hosted-after.json`, `hosted-runtime.json`.
- Main site's Google redirect matches migrated project (`production-target.json`); all6 production leaderboard APIs200/valid after migration (`production-leaderboards.json`). No private player identities recorded.
- Full regression359/359 PASS,0 failures/skips,30.4s; focused permission/early-exit6/6 PASS. Tests include actual endpoint partial INSERT→completed UPDATE under buggo_backend in PostgreSQL fixtures, immutable completed scores and denied ownership/round/delete permissions.
- Local server restarted at http://127.0.0.1:4173 to refresh cached schema capability.

Git snapshot1db6222 is already on `feature/spider-level-upgrade`; this follow-up carries the permission fix and hosted evidence on the same branch. Main merge/Vercel application deployment was NOT performed. Database prerequisites are now ready; the main site still needs an approved application release. A real Google-authenticated hosted partial save/Continue/improved save remains unverified. Spider TASK08/release gates remain unchanged.

## Earlier pre-migration snapshot (historical; superseded above)

2026-12-10, Asia/Saigon. Owner explicitly requested Git push and enabling unfinished-round saves on real Supabase.

- Delivery branch: `feature/spider-level-upgrade`, based on `32cffce`. The snapshot includes current Spider dependencies plus shared exit/save UI and all required replay fixtures. It is not a merge into `main`; Spider TASK08 approval and production release gates remain unchanged.
- Pre-push regression: `npm test`,358/358 PASS,0 failures/skips,33.3s. Full output: ignored local `release-tests.log`. Existing popup responsive/interaction evidence remains in this directory and `../exit-title-gecko/`.
- A live, read-only query against the configured Supabase database returned current_user=`buggo_runtime`,scores_owner=`postgres`,has_completed=`false`. No credentials or connection strings are recorded here. The runtime connection does not own the table and cannot apply the migration.
- `migrations/012-early-exit.sql` is prepared and explicitly authorized by this owner request; applying it still requires an administrator connection. Logging into an ordinary Chrome tab did not expose an administrative connection to this execution session. The existing Chrome process has no remote-debugging connection; a Supabase integration connection has been requested.
- Migration012 has NOT been executed at this check. No hosted score writes, production migration or production deployment were made. Unfinished online saving is not considered live until the column is verified and the released server is restarted/redeployed with this code.
- To complete: connect the BugGO Supabase project with an administrator; verify the project matches the server configuration; apply only migration012; verify column default/not-null and existing records; then test an actual authenticated partial save/continue/improved save and leaderboard update. Keep production records intact; use an identified test account.

No secrets, local environment files, unrelated root-level third-party skill downloads, or old release screenshot dumps belong in this delivery snapshot.
