# Git delivery and hosted database check

2026-12-10, Asia/Saigon. Owner explicitly requested Git push and enabling unfinished-round saves on real Supabase.

- Delivery branch: `feature/spider-level-upgrade`, based on `32cffce`. The snapshot includes current Spider dependencies plus shared exit/save UI and all required replay fixtures. It is not a merge into `main`; Spider TASK08 approval and production release gates remain unchanged.
- Pre-push regression: `npm test`,358/358 PASS,0 failures/skips,33.3s. Full output: ignored local `release-tests.log`. Existing popup responsive/interaction evidence remains in this directory and `../exit-title-gecko/`.
- A live, read-only query against the configured Supabase database returned current_user=`buggo_runtime`,scores_owner=`postgres`,has_completed=`false`. No credentials or connection strings are recorded here. The runtime connection does not own the table and cannot apply the migration.
- `migrations/012-early-exit.sql` is prepared and explicitly authorized by this owner request; applying it still requires an administrator connection. Logging into an ordinary Chrome tab did not expose an administrative connection to this execution session. The existing Chrome process has no remote-debugging connection; a Supabase integration connection has been requested.
- Migration012 has NOT been executed at this check. No hosted score writes, production migration or production deployment were made. Unfinished online saving is not considered live until the column is verified and the released server is restarted/redeployed with this code.
- To complete: connect the BugGO Supabase project with an administrator; verify the project matches the server configuration; apply only migration012; verify column default/not-null and existing records; then test an actual authenticated partial save/continue/improved save and leaderboard update. Keep production records intact; use an identified test account.

No secrets, local environment files, unrelated root-level third-party skill downloads, or old release screenshot dumps belong in this delivery snapshot.
