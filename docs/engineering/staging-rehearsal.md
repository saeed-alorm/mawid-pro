# Verified booking staging rehearsal

18 November 2026 · Candidate source `ea9cb26ce581899006c43d048cfdb4805fbda1b5`.

Saeed owns the staging target, deployment and recovery approval. The current work
covers local preparation and hosted reads. The hosted grants, booking writes,
scheduler, OTP and push sends, restore, rollback and target-device runs below
are steps for a separately authorized rehearsal. Keep `PILOT_ACCESS=disabled`,
use fictional accounts and fixtures exclusively, and keep staging separate from
production and the GitHub Pages demo.

## Target and read-only diagnosis

| Surface | Target and evidence |
| --- | --- |
| Email OTP staging | Historical origin `https://mawid-auth-staging.saeed-alorm.workers.dev`, Worker `mawid-auth-staging`. The baseline [manifest](../../wrangler.staging.jsonc) serves `staging/dist` with an SPA fallback and has no Worker entry point. The [identity handoff](issue5-identity-contract-2026-11-16.md) records the earlier hosted sign-in proof. Fresh public responses are recorded below. The active immutable version and route ownership remain unverified. |
| Verified booking staging | Proposed separate Worker `mawid-booking-staging`, entry point `scripts/database/hosted/worker.mjs`, source candidate `mawid-booking-staging@ea9cb26`, [reviewed manifest example](../../wrangler.booking-staging.example.jsonc). Route `/v1/*` on a dedicated approved HTTPS staging host, with that origin set in `MAWID_API_ORIGIN` and the exact rehearsal clients. The example has `workers_dev: false`, `preview_urls: false`, no attached route or assets, and required placeholders. Saeed must identify the Cloudflare account, zone, hostname, routing method and active version privately before execution. An approved Cloudflare Custom Domain is an option when the Worker will own the host. [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) |
| Supabase staging | Use the isolated staging Auth issuer and session pooler tied to the same project. Confirm their identity against the existing account inventory and reviewed operator configuration. Exact project, pooler, fictional subject and scope values belong in that private inventory. |

- The [native completion handoff](native-completion-public-handoff.md#verification-record)
  records a signed GET-only probe at 2026-11-17 20:20:49 UTC. On the historical
  Auth origin, `/v1/workspaces` and `/v1/session` both returned 404
  `NOT_FOUND`. The probe reused an existing session.
- On 18 November 2026, anonymous curl GETs reached the historical Auth origin
  using the permitted network retry after sandbox DNS failures. The initial
  `/v1/session` attempt timed out before HTTP. The successful responses were:

  | UTC | GET and request type | Response |
  | --- | --- | --- |
  | 09:58:55 | `/`, browser navigation headers | 200 `text/html`, MAWID staging page marker |
  | 09:59:00 | `/v1/workspaces`, JSON | 404 `application/json`, `NOT_FOUND` |
  | 09:59:25 | Unknown `/v1/` control path, JSON | 404 `application/json`, `NOT_FOUND` |
  | 10:00:05 | `/v1/session`, JSON retry | 404 `application/json`, `NOT_FOUND` |
  | 10:00:07 | `/v1/workspaces`, browser navigation headers | 404 `application/json`, `NOT_FOUND` |

  The successful API responses carried `Cache-Control: no-store` and
  `X-Content-Type-Options: nosniff`.
- The tracked Auth manifest is assets-only, and Cloudflare can return SPA HTML
  for navigation to an unmatched asset path. The fresh JSON responses, including
  navigation to `/v1/workspaces`, are consistent with the prior local permissions
  Worker for the same script name. That build claimed `/v1/*`, used the same
  404 body and headers, returned 404 when the allowlist or pilot guard failed,
  and omitted the `/v1/session` handler. The deployed implementation, runtime
  guard state and source SHA remain unverified. A scoped read can also return
  intentional 404. The original intermittent fixture 500 exception was never
  captured. The cause remains unresolved. [Cloudflare SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)
- The cached Wrangler OAuth session had expired and the existing dashboard
  session could not be accessed. Deployment and version metadata remain pending
  an authenticated read-only check.

The next read-only check is to inspect the existing Workers dashboard for both
script names, active immutable versions, attached routes/DNS, deployment source,
asset handling and binding names. Compare that metadata with the probe time
and the intended source. For the verified API, compare browser navigation to
`/` on the Auth origin and `Accept: application/json` GETs to the two API paths
on the approved API origin. Record status, content type and recognized
error code only. An unauthenticated GET reaching the configured shared API
returns JSON 401 `SESSION_REQUIRED`. With an already-valid fictional session
and known allowed scope, `GET /v1/workspaces` returns only current staff
memberships and `GET /v1/session?workspace_id=<uuid>&location_id=<uuid>`
returns the authorized actor, roles, scope and customer IDs. Record the
projection shape or counts. A deliberately wrong scope should return generic
404. The booking scope transaction acquires database locks. Confirm its runtime
principals in the authorized rehearsal before relying on a signed GET probe.
The shared HTTP bridge checks both the request host and any browser
`Origin` against the configured API origin. Connected browser acceptance
needs a reviewed same-origin serving arrangement. Earlier hosted OTP evidence
covers sign-in only.

### Booking API rehearsal before the sender is available

For a Cloudflare account without an active zone, the [HTTP rehearsal manifest](../../wrangler.booking-staging-http.example.jsonc) uses the dedicated `mawid-booking-staging.<account-subdomain>.workers.dev` origin. With `MAWID_HOSTED_NOTIFICATIONS=disabled`, the Worker uses only the actor, session reader and booking roles. Use only reviewed fictional subjects. The example sets `MAWID_HOSTED_PROBE_ONLY=true` and serves only `GET /v1/session` and `GET /v1/workspaces`. Booking schedule reads can expire holds, so keep the probe guard on for the initial route and scope checks. Preview URLs and cron stay disabled.

#### Bounded Hyperdrive rehearsal

From the reviewed Booking source worktree, generate two values from the approved
private window file. It supplies the workspace and location, approved UTC start
and end, Management label, and the three distinct fictional Auth subjects.
For a rehearsal with a bounded customer catalog, include the optional
`serviceIds` array with exactly two distinct canonical lowercase service UUIDs
from the approved workspace and location. Confirm both service IDs and their
eligible professionals against the private fixture before generating the config.
Omit the field to use the standard catalog. Keep the IDs in private working files.
Choose an absolute path under private storage for `$GeneratedConfig` and use the
pinned Node toolchain. Run the PowerShell examples in PowerShell 7.

```powershell
node scripts/database/hosted/rehearsal-config.mjs "$WindowFile" > "$GeneratedConfig"
if ($LASTEXITCODE -ne 0) { throw 'Rehearsal configuration failed' }
$Generated = Get-Content -LiteralPath $GeneratedConfig -Raw | ConvertFrom-Json
```

Copy `wrangler.booking-staging-http.example.jsonc` into private working
configuration. For an out-of-tree copy, use
`(Resolve-Path -LiteralPath 'scripts/database/hosted/worker.mjs').Path` from the
reviewed source root as the absolute `main` in the copied manifest. Set the
approved API origin and staging Auth issuer and use exactly the three subjects
from the window file in `STAGING_SUBJECTS`. Add the three approved Hyperdrive
binding IDs from the private inventory and check every origin before use.

| Hyperdrive binding | Origin login |
| --- | --- |
| `MAWID_STAGING_ACTOR_HYPERDRIVE` | `mawid_staging_actor` |
| `MAWID_STAGING_SESSION_HYPERDRIVE` | `mawid_staging_session` |
| `MAWID_STAGING_BOOKING_HYPERDRIVE` | `mawid_staging_booking` |

Confirm that all three origin connections use the approved Supabase staging
project, the Tokyo region and their respective logins. Keep
`placement.region = "aws:ap-northeast-1"` and record the effective placement for
the later authorized rehearsal alongside the reviewed version and verified
binding origins. Keep the filled manifest and inventory private.

Set `MAWID_HOSTED_DB_TRANSPORT=hyperdrive` and copy the string at
`bookingVars.MAWID_HOSTED_REHEARSAL` into `vars.MAWID_HOSTED_REHEARSAL`. Retain
`MAWID_HOSTED_MODE=staging`, `PILOT_ACCESS=disabled`,
`MAWID_HOSTED_PROBE_ONLY=true`, `MAWID_HOSTED_NOTIFICATIONS=disabled`, empty cron
triggers and disabled preview URLs. With its regular operator settings and no
rehearsal variable, the closed template serves the two GET probes above.
During the approved window, the [route guard](../../scripts/database/hosted/rehearsal.mjs)
admits authorized visit views with optional pagination, slot search, availability
checks, visit creation, reads of a specified visit, confirmation and cancellation
under the one configured workspace and location. The guard starts at the approved
start rounded up and closes at the approved expiry rounded down to whole UTC
seconds, with a maximum span of one hour. After OTP, verify that the exact
rehearsal customer can load **My visits** through the scoped
`GET /visit-core/view` route. Keep the 15-second customer read deadline.
If the private window includes `serviceIds`, read this endpoint with the
approved customer session before booking and compare the IDs in `services` with
the private input. Require exactly two returned services and the exact same set
of IDs. Verify that the approved professional assignments appear in the returned
eligibility lists. Stop the preflight if either service is missing, any extra
service appears, or an approved assignment is unavailable.
Select the approved Beirut date and both approved service assignments. Record the
selected date and require the connected calendar to offer the expected start
with both segments in order before submitting the authorized single booking.
Record whether the search completed or returned an incomplete result if the
calendar offers no time.

#### Scoped Management artifact

From the reviewed Management candidate worktree, verify the checked-out SHA
against the approved candidate receipt. In a dedicated PowerShell 7 build shell,
use the approved `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the
same staging project. Use the pinned Node and npm and an absolute, fresh output
directory `$FreshStageDist` under private storage. Read the same generated file
used for Booking.

```powershell
if (-not $FreshStageDist -or -not [IO.Path]::IsPathFullyQualified($FreshStageDist) -or
    (Test-Path -LiteralPath $FreshStageDist)) {
  throw 'Choose an absolute, fresh staging output directory'
}
$Generated = Get-Content -LiteralPath $GeneratedConfig -Raw | ConvertFrom-Json
$ScopeJson = $Generated.managementEnv.VITE_MAWID_MANAGEMENT_SCOPES
if ([string]::IsNullOrWhiteSpace($ScopeJson)) { throw 'Missing prepared Management scope' }
$env:VITE_MAWID_MANAGEMENT_SCOPES = $ScopeJson
npm run build:staging -- --outDir "$FreshStageDist"
if ($LASTEXITCODE -ne 0) { throw 'Management staging build failed' }
```

In the same build shell and Management worktree, check the fresh `assets/*.js`
before upload. The installed TypeScript parser reads the JavaScript without
executing it. Compare decoded string values to the exact compact scope JSON
so that minifier escaping does not change the result. Require both Management
markers.

```powershell
@'
const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const ts = require("typescript");

const scope = process.env.VITE_MAWID_MANAGEMENT_SCOPES;
if (!scope?.trim()) throw new Error("Missing prepared Management scope");
const assets = join(process.argv[2], "assets");
const scripts = readdirSync(assets, { withFileTypes: true })
  .filter((file) => file.isFile() && file.name.endsWith(".js"))
  .map(({ name }) => ({ name, source: readFileSync(join(assets, name), "utf8") }));
if (scripts.length === 0) throw new Error("No JavaScript assets in the Management build");

function hasExactScope(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text === scope;
  }
  return ts.forEachChild(node, hasExactScope);
}

const scopeMatches = scripts.some(({ name, source }) =>
  hasExactScope(ts.createSourceFile(name, source, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)),
);
const markersMatch = ["/__booking_api", "Visit approvals"].every((marker) =>
  scripts.some(({ source }) => source.includes(marker)),
);
if (!scopeMatches || !markersMatch) process.exitCode = 1;
'@ | node --input-type=commonjs - "$FreshStageDist"
if ($LASTEXITCODE -ne 0) { throw 'Management staging artifact failed the scope or app check' }
```

Record the exact candidate SHA and the SHA-256 hashes of the assets that will
be uploaded in the private operator record. Close the build shell when finished.

#### Separately authorized full-route rehearsal

The full-route recipe uses the direct session pooler and its reviewed staging
configuration. Supply the three database URL secrets and the Supabase root CA
where needed. After its own probes pass and fictional writes are authorized,
that recipe sets `MAWID_HOSTED_PROBE_ONLY=false` to enable the full booking routes.
Notification registration, inbox routes, job processing and push delivery still
require separate configuration. Booking writes preserve the booking events and
scheduled jobs defined by the database contract, so reconcile rehearsal state
and queued jobs before enabling dispatch. The [full staging manifest](../../wrangler.booking-staging.example.jsonc)
requires the notification database login, push key, app scopes and private
sender. Complete real delivery checks against that configuration.
[Cloudflare workers.dev routing](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

## Operator preflight and migration order

1. Bind the candidate to a reviewed exact source SHA and artifact hash. Inventory
   the current staging deployment/route, trigger state, active secret versions,
   actual DB migration history, extension and role inventory, function ownership,
   effective transitive privileges and current rows/jobs by aggregate count.
   Keep that inventory in the restricted ops record. Verify the runtime against
   a staging-only target and keep dispatch stopped until the test recipient
   boundary is verified. Confirm PR validation stays `contents: read` and has
   no hosted credentials.
2. Quiesce staging application writes and scheduled jobs for the authorized
   change. Prepare and successfully restore the pre-change backup to an isolated
   database as described below. Rehearse the exact ordered SQL on both an empty
   fictional database and a copy with the actual applied prefix. Check
   `btree_gist` and the expected `mawid_local_actor` and
   `mawid_local_maintenance` NOLOGIN groups before their first use. Check for
   schema/role collisions, migration-created group attributes and any legacy
   grants. Keep synthetic SQL logins and auth-fixture policies out of staging.
3. Compute the SHA-256 of each exact checked-in SQL file at the deployment SHA,
   and compare the version, filename, checksum and schema evidence with the
   hosted applied prefix. Apply only the reviewed pending suffix in order,
   stopping on the first failure. Each successful transactional file and its
   history entry must agree. Treat missing, partial or conflicting history as a
   reconciliation blocker. The [local migration runner](issue6-step4-migration-recovery-2026-11-14.md)
   is restricted to marked fictional fixtures. Its journal is local rehearsal
   evidence. The candidate order in [the migration directory](../../supabase/migrations/)
   is:

   ```text
   20261114162225_tenant_model.sql
   20261114162232_local_authorization.sql
   20261114162239_assisted_transfers.sql
   20261114162405_retention_and_constraints.sql
   20261114172144_authorization_export_scope.sql
   20261114174231_protected_local_maintenance.sql
   20261115063746_local_booking_worker.sql
   20261115101500_local_notifications.sql
   20261116130000_verified_shop_identity.sql
   20261117132037_professional_scope_late_cancellation.sql
   20261117144500_visit_segments.sql
   20261117150000_caller_visit_intake.sql
   20261117151500_scheduled_booking_notifications.sql
   20261117153000_visit_reviews.sql
   20261117220000_native_notification_packages.sql
   ```

4. After the migration, review and apply only the approved portions of
   [staging-grants.review.sql](../../supabase/hosted/staging-grants.review.sql)
   in a separately recorded change. Reconcile any existing actor/session roles
   first. The review SQL creates dormant NOLOGIN booking and notification
   roles. The session pooler runtime requires separate usable credentials for
   those exact role names. Resolve and record the explicit login activation,
   custody and applicable write settings before deployment. The staged actor's
   write enablement is a separate operator gate. The booking and notification
   roles require their scoped writes for the rehearsal. The session reader
   remains read-only throughout.
5. Provision only the fictional fixture's reviewed identity bindings, memberships,
   professionals and customer records through the trusted operator path.
   Confirm the private allowlist, issuer/audience, role grants and app mappings,
   one scope at a time. Bind the four credentials and sender through restricted
   operator configuration. Verify public exposure and the real API error shape
   with cron stopped before enabling test writes and then the scheduled run.

| PostgreSQL principal | Bindings and checks |
| --- | --- |
| `mawid_staging_session` | `STAGING_SESSION_DATABASE_URL`. Session-reader privilege group `mawid_identity_reader`, no actor or job memberships. Confirm function execution in a READ ONLY transaction targeting only the currently verified issuer, subject and session with a live binding. Compare owner, fixed `pg_catalog` search path, fully qualified inputs and no PUBLIC execute on `mawid_core.staging_auth_session()`. Supabase-managed Auth grants and policies stay intact. The reader has no direct Auth table grants. |
| `mawid_staging_actor` | `STAGING_SCOPED_DATABASE_URL`. Inherits `mawid_verified_actor`, resolves the actor only from verified session context, and cannot assume booking, notification or maintenance roles. Verify an unbound session resolves no actor. |
| `mawid_staging_booking` | `STAGING_BOOKING_DATABASE_URL`. Inherits only the reviewed booking worker group `mawid_local_booking`. Verify it cannot assume actor, notification or maintenance roles. |
| `mawid_staging_notify` | `STAGING_NOTIFICATION_DATABASE_URL`. Inherits only the reviewed notification worker group `mawid_local_notify`. Verify it cannot assume actor, booking or maintenance roles. |

For each runtime login, verify its exact identity, membership, role flags and lack
of object ownership or unintended grants. Verify RLS and FORCE RLS on protected
tables where defined. Test that `PUBLIC`, `anon`, `authenticated` and Data API
`service_role` cannot access the private core via direct schema/table/function
exposure. The migration/restore owner and maintenance roles stay separate from
the four runtime credentials. Use the provider's staging session pooler on
5432, database `postgres`, TLS with hostname and certificate verification and
`STAGING_DB_CA` where required. Each URL uses its expected role qualified to the
pinned project. The [runtime config](../../scripts/database/hosted/config.mjs)
enforces role/host/issuer agreement and checks the TLS configuration.
[Supabase connection and SSL guidance](https://supabase.com/docs/guides/database/connecting-to-postgres)

Use Worker secrets for the database URLs, the optional CA and the retained
32-byte `MAWID_PUSH_KEY_BASE64`. Keep the push key, recovery material and
rotation/re-registration evidence under separate private custody. Rollback uses
only the authorized key version matching stored ciphertext. If rotating the key,
pause dispatch, replace the key through the operator’s vault, exercise fresh
registrations and verify that queued jobs resume only with usable current tokens. Put
`STAGING_AUTH_ISSUER`, the bounded `MAWID_SESSION_POLICY`, `STAGING_SUBJECTS`
(one to eight fictional Auth subjects) and `MAWID_APPLICATION_SCOPES` with
reviewed workspace/location values in operator-controlled staging configuration.
Keep private UUIDs, addresses, connection URLs, bearer/refresh tokens, OTPs,
FCM registration tokens, sender credentials and secret values out of Git and
logs. Limit the fictional cohort to customer, both partners, own-assignment
employee, unrelated customer and cross-shop principal, with an unallowlisted
or revoked identity for denial cases. Use current provider sessions and
operator-provisioned bindings. Maintain the staging SMTP credentials in Supabase
Auth settings and restrict OTP rehearsal to approved fictional inboxes.

## Recovery and intermittent-error evidence

Before activation, record a UTC restore point, schema/migration manifest,
immutable Worker versions and artifacts, route/cron state and vault references.
Keep a consistent encrypted independent core export and protected deletion ledger
copy, plus a private role/grant inventory. Review backup coverage for Auth
identity mappings, files and external configuration separately. Restore to
an isolated compatible target with outbound SMTP/FCM and scheduled dispatch
disabled. Reapply approved roles/RLS, reconcile deletion ledger actions before
opening any API and verify restored visit segments, allocations, versions,
idempotency, event/outbox state, cross-tenant denials and exact manifest.
Record duration, coverage and results. The approved pilot objectives are 24 h
RPO, four staffed hours RTO, seven daily encrypted backups in owner-controlled
Google Drive plus a local copy, and separate key custody. This rehearsal must
measure restoration and confirm available destinations. [P1 operations and exit](p1-operations-and-exit-2026-11-14.md#backup-and-exit-scope)
· [Supabase backup coverage](https://supabase.com/docs/guides/platform/backups)

On migration failure, retain the committed prefix and stop the batch. On unsafe
behavior, route failure or rising 5xx during the rehearsal, pause test writes
and scheduled/provider activity, preserve the UTC window and confirm the last
known compatible staging version. Use that version or detach the candidate
route if there is no compatible prior API. Verify route, binding and trigger
state independently during rollback. Preserve committed additive migrations and
any data, and prepare a reviewed forward correction. If a restore is necessary,
recover to an isolated target first and explicitly reconcile writes, deletion
ledger and external delivery since the cut-off before cutover. Job state must
prevent stale or duplicate dispatch following restore. Record the rollback
version, health and denial probes and the owner decision to resume.
[Cloudflare Worker rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

### Bounded rehearsal closeout

Before activating the window, match the private approved receipt
`$ApprovedWindow` and both SQL files against the exact `$WindowFile` used by
the generator. Check the workspace, location, three fictional subjects, and
the applicable approved UTC bounds in both SQL files, including the reviewed
actor and fixture identifiers. Compare the configured guard to the generated
workspace, location and rounded UTC bounds, and compare `STAGING_SUBJECTS` to
the window subjects. Record the match in the private receipt and record the
effective guard, subjects and immutable Booking version at activation.

`$RollbackSql` must run as one transaction and target those exact rehearsal records.
Count distinct matching visits before making changes and abort the transaction
if the count exceeds the single authorized booking. Reconcile the specific
visit and its dependent records, queued outbox rows and temporary access.
Restore role expiries and the revoked customer binding to the recorded baseline
from the exact temporary state. Stop on unexpected drift and preserve the
original booking count and unrelated records. Review
`$ReadbackSql` separately as a read-only file that returns the actual counts,
role expiries and customer binding state. Both files and their results stay
in private storage. After review, use `Get-FileHash -Algorithm SHA256` to
record the hashes of `$WindowFile`, `$GeneratedConfig`, `$RollbackSql` and
`$ReadbackSql` in the approved receipt under `sha256.window`,
`sha256.generated`, `sha256.rollback` and `sha256.readback`, respectively.
Use absolute private paths and retain the approved copies for all three CLI steps.

For preflight, load the approved receipt for this rehearsal. At closeout, load
it from the activation record for the Booking version that served the rehearsal.
Before cleanup and again before independent readback, the operator and verifier
respectively match the receipt, window and SQL scope and bounds to that record's
version, effective guard and subjects. Record each match privately. If a check
fails, reconcile against that record before running SQL. Keep the recorded
hashes for comparison.

With the operator's authenticated Supabase CLI, confirm the target and read-only
access before activation. These command flags were checked with CLI 3.1.0.
`$StageRef` is the supplied staging ref, and `$ApprovedWindow.projectRef` comes
from the approved private receipt. Confirm the CLI's `Target:` line names that
project and save the baseline output privately. Define the input check in the
operator shell and in the verifier shell.
[Supabase CLI database queries](https://supabase.com/docs/reference/cli/supabase-db-query#supabase-db-query)

```powershell
function Confirm-StagingCloseoutInputs {
  if ($StageRef -isnot [string] -or $StageRef -cnotmatch '^[a-z0-9]{20}\z' -or
      $StageRef -cne $ApprovedWindow.projectRef) {
    throw 'Staging project does not match the approved window'
  }
  $Files = [ordered]@{
    window = $WindowFile
    generated = $GeneratedConfig
    rollback = $RollbackSql
    readback = $ReadbackSql
  }
  foreach ($File in $Files.GetEnumerator()) {
    $ExpectedHash = $ApprovedWindow.sha256.($File.Key)
    if ($ExpectedHash -isnot [string] -or $ExpectedHash -cnotmatch '^[0-9A-Fa-f]{64}\z' -or
        (Get-FileHash -LiteralPath $File.Value -Algorithm SHA256 -ErrorAction Stop).Hash -ine $ExpectedHash) {
      throw "Approved window file does not match the receipt ($($File.Key))"
    }
  }
}
```

```powershell
Confirm-StagingCloseoutInputs
supabase db query --agent=no "--remote=$StageRef" --file $ReadbackSql --read-only --output-format json
if ($LASTEXITCODE -ne 0) { throw 'Staging read-only preflight failed' }
```

1. Start rollback by minute 45 from the approved UTC start, or immediately on a
   stop condition. Restore the recorded Booking and Management Worker versions
   and their baseline traffic, routes, bindings and triggers. Confirm the
   rehearsal versions have stopped serving traffic. Disable the temporary Auth
   email hook and restore its baseline settings.
2. Run the reviewed transaction using the exact target check below. Sign out
   the rehearsal clients, revoke the marked test sessions and remove only the
   marked temporary identities and their access through the approved operator
   path. Preserve the baseline customer identity and its revoked binding.
   Remove the temporary Sandbox Edge Function and secret entries, revoke its
   temporary Sandbox credentials, preserving prior credentials by their private
   inventory references. Complete all identity and Sandbox cleanup before asking
   for independent readback.

```powershell
Confirm-StagingCloseoutInputs
supabase db query --agent=no "--remote=$StageRef" --file $RollbackSql --output-format json --yes
if ($LASTEXITCODE -ne 0) { throw 'Staging cleanup requires reconciliation' }
```

By minute 60 from the approved UTC start, the named independent verifier runs
the readback against the same approved target and checks the current Cloudflare
and Supabase Auth settings directly.

```powershell
Confirm-StagingCloseoutInputs
supabase db query --agent=no "--remote=$StageRef" --file $ReadbackSql --read-only --output-format json
if ($LASTEXITCODE -ne 0) { throw 'Staging cleanup is still unverified' }
```

The verifier compares the readback to the saved baseline. Every item must pass.

- Both Worker versions and their traffic, routes, bindings and triggers match
  the baseline. The temporary Auth email hook is disabled, its settings match
  the baseline, and temporary Sandbox function and credentials are cleared.
- The role expiries and original booking count match the baseline. The original
  customer binding matches its recorded revoked state.
- The query returns zero rehearsal visits, linked outbox rows, temporary
  fixture records, test sessions and marked temporary identities or access.

Record the rollback start and each verification time in UTC, the restored
versions and traffic, the independent database counts and comparisons, and
whether the minute-45 and minute-60 deadlines were met. Keep cleanup open if
any readback item fails or evidence is missing. Record any failure or missed
deadline and reconcile the discrepancy before recording cleanup as verified.

For the intermittent 500, keep an operator-only record keyed by a short random
correlation value or a Cloudflare Ray ID. Record UTC timestamp, normalized path
template, method, status, allowlisted error code, latency, build/version and a
fixture role label. Correlate with the actual request-serving Worker version and
boundary outcomes for host/origin, session/JWKS, reader, actor/booking/notify
connection and privilege checks, schema/SQL and downstream sender as applicable.
If current telemetry cannot identify the boundary, review a staging-only,
time-bounded instrumentation change before deploying it. Capture reason categories
or allowlisted SQLSTATE only. Exclude headers, query values, paths containing real
IDs, credentials, IPs, raw exceptions, SQL parameters, provider bodies and
customer data. Compare a failed sample with a successful same-version,
same-scope sample using sequential read-only GETs first. Test TLS/principal and
schema history by read-only inventory before proposing a fix. In current source,
the Worker catches setup/bridge exceptions as 503 `TEMPORARILY_UNAVAILABLE`.
The shared HTTP API maps recognized dependency outages to 503 and other
uncategorized errors to 500 `INTERNAL_ERROR`. A different response could
come from routing, a different deployment or another layer. No correlated
500 was obtained in the current read-only investigation.
[Worker entry](../../scripts/database/hosted/worker.mjs) · [Shared HTTP API](../../scripts/database/api/http-server.mjs)

## Hosted acceptance after authorization

1. **#5 identity and #7 booking.** Sign in the fictional customer and each
   partner with staging Email OTP in the exact native customer and management
   packages. Enter the email and received code in the app, then read and verify
   the current workspace/location projection before any booking write. Check
   sign-in expiry, logout and revoked-session reuse on a second device, and deny
   forged app/scope, revoked,
   unrelated-customer and cross-shop requests. Exercise employee access to
   their own assignment and deny employee management or other appointments.
   Test a confirmed multi-segment visit from pending through approval, a
   proposal/retry or reschedule, and cancellation. Confirm full visit and
   version consistency across customer and partner clients, real Beirut hours,
   no duplicate under concurrent requests, and restart/reconnect. Exercise
   the late-cancellation count with boundary fixtures: exactly 60 minutes
   excludes the visit, less than 60 minutes before start counts once, and four
   qualifying cancellations in 90 days flag the customer only in partner
   context. Keep authority server-side. [Visit contract](visit-phase-contract.md)
2. **#8 sender prerequisites.** Review and bind a private `FCM_SENDER` service
   implementing the [sender contract](native-completion-public-handoff.md#hosted-adapter-and-reviewed-configuration).
   The adapter requires the binding during startup, including the HTTP path;
   hold cron until the sender's staging project, least-privilege permission,
   short-lived keyless identity and refresh behavior are verified. An approved
   platform-managed identity or narrowly scoped workload federation are
   candidate authentication mechanisms. Account, project, identity, quotas and
   route are operator decisions. Preserve package restrictions, replacement
   tags, generic EN/AR message text, bounded retry and the in-app fallback.
   Validate staging device registrations for `com.mawid.customer.platinum`
   and `com.mawid.management` against exact scope and co-installation.
   Exercise token replacement, logout/revoke, stale destinations, wrong
   package, isolated workspace, invalid token and transient provider errors.
   [FCM HTTP v1 authentication](https://firebase.google.com/docs/cloud-messaging/send/v1-api)
   · [Google workload identity federation](https://docs.cloud.google.com/iam/docs/workload-identity-federation)
3. **#8 real-time scheduled evidence.** With the approved version and
   configured one-minute cron, create and confirm a real fictional staging
   visit with two consecutive services. Use the normal API/client and a real
   server clock. Write down the final scheduled end in UTC and its Beirut
   display. At final end plus exactly two minutes the single current-revision
   invitation becomes due, with no manual completion. Check it is absent
   before that boundary, including between the two services. Capture the due
   time, UTC scheduled/actual cron execution, inbox creation, FCM acceptance,
   physical device receipt and tap separately. The due time measures the
   policy. The next scheduler tick, processing and provider transport contribute
   to receipt latency. Report the measured delay and investigate missed
   ticks or excessive lag before acceptance. Only the verified customer
   receives the review invitation. Tapping uses the visit-aware inbox open endpoint with `contract=2` and loads
   the currently authorized visit and review. The customer can submit one rating
   per distinct assigned professional. Check duplicate cron/retry, stale revision after reschedule,
   cancelled visit, logged-out installation and other customer denial. In a
   separate controlled visit, verify that the first after-hours staff push
   waits for opening and the later 15-opening-minute reminder goes once to
   both current partners. Use an eligible weekday or configured fictional
   opening and record the actual calculation. [Visit policy](visit-phase-contract.md)
   · [Cloudflare Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
4. **#11 and #12 evidence.** Record the staged source/service/mobile commits,
   artifact and migration hashes, exact Android package/build/signing
   fingerprints, authenticated web build, device/OS versions, locale,
   sanitized probe and receipt times, tests, restore/rollback outcomes and Saeed's
   review. Check exact customer and management packages on physical devices, in
   EN/LTR and AR/RTL. Repeat a fresh eligible event with each target in the
   foreground and background with notification permission granted. Record
   in-app foreground behavior and any displayed notification, background/lock-screen
   display, process restart, launch from a notification and the authorized
   workspace/account refresh after opening. Record provider acceptance, device
   display, opening and authorized refresh as distinct observations. Keep real
   identities, recipients and evidence with private branding in restricted
   records. [Release evidence](release-evidence.md)

Hosted results remain pending under [#5 identity](https://github.com/saeed-alorm/mawid-pro/issues/5),
[#7 booking](https://github.com/saeed-alorm/mawid-pro/issues/7),
[#8 notifications](https://github.com/saeed-alorm/mawid-pro/issues/8),
[#11 operations](https://github.com/saeed-alorm/mawid-pro/issues/11) and
[#12 acceptance](https://github.com/saeed-alorm/mawid-pro/issues/12).
P1 follow-on includes reporting, approved salon content, brand/link/QR checks,
identity binding/invitations/recovery and abuse controls, customer A/B plus
management acceptance, operational backups, signing and release readiness. Those release gates remain open. [P1 implementation gates](p1-architecture-decision-2026-11-14.md)

## Public engineering handoff

The local `codex/native-staging-rehearsal` branch starts at fetched main
`dc4bad2f60612a69b3fdfffab3f60e91fa179832` ([PR #35](https://github.com/saeed-alorm/mawid-pro/pull/35)).
Commit `a021397e044e7114f2203b6602831890e164c918` exercises the current
customer visit detail, a first service inside the final hour while the second
starts outside it, exactly 60 minutes, just under 60 minutes, the start cutoff
and one counted cancellation after idempotent replay. Commit
`ea9cb26ce581899006c43d048cfdb4805fbda1b5` applies the optional visit cancellation
acknowledgement to first submissions and replays. The guard checks the same
server clock used to record cancellation. A new customer operation with false
acknowledgement returns 409 `LATE_CANCELLATION_CONFIRMATION_REQUIRED` when late.
After showing the warning, the client can retry with true and the original
operation key and version. The replay fingerprint excludes this acknowledgement.
Already committed outcomes replay as before and existing clients may omit the
field. The public CI workflow is unchanged. The companion private branch
`codex/native-ui-rehearsal` contains the Android candidates and evidence.

**Suggested PR title**

Verify the multi-service cancellation boundary and rehearse verified booking staging

**Suggested PR description**

Guard late cancellation using the existing booking clock and preserve exact
replay across acknowledgement. Verify one count per multi-service visit. Record the active sign-in origin’s read-only results and the checks for
a separate verified booking deployment. Include migration, grant, recovery,
native Email OTP, device and provider acceptance steps for the isolated
fictional cohort.

### Local verification

Node 24.22.1/npm 11.9.0, locked `npm ci`, existing disposable fixture Docker
images and a local Chromium browser. Command logs and sanitized receipts are
under `visit-phase-evidence/work-order-public/` in the shared workspace.

| Command | Final local result |
| --- | --- |
| `npm ci`, `npm test`, `npm run typecheck`, `npm run verify:toolchain` | Passed. 30 unit tests. |
| `npm run lint` | Equivalent ESLint CLI passed in an LF-normalized snapshot with 11 existing Fast Refresh warnings. The initial CRLF checkout failed Prettier formatting. |
| `npm run build`, `npm run build:pages`, `npm run verify:pages`, `npm run test:browser` | Passed after allowing loopback prerender on retry. 2 Pages smoke checks. |
| `npm run build:staging` | Passed with the existing approved publishable browser settings supplied in memory. |
| `npm run test:data-api`, `npm run test:data-auth`, `npm run test:data-csv` | Passed 32, 282 and 14 checks. |
| `npm run test:identity`, `npm run test:identity-email` | Passed 36 token/session/config unit, 282 signed, and 19 disposable real Email OTP/Auth checks. OTP stayed within the local mail catcher. |
| `npm run test:booking`, `npm run test:visits`, `npm run test:meeting-policy`, `npm run test:reviews`, `npm run test:booking-clients` | Passed. Booking 23, meeting policy 17 synthetic plus 17 signed, connected browser 12. |
| `npm run test:notifications` | Passed 9 unit plus 15 integration. |
| `npm run test:data-migrations`, `npm run test:visit-migration`, `npm run test:data-maintenance`, `npm run test:data-db` | Passed. Recovery 8 unit and 23 integration, maintenance 6 scheduler and 28 integration, foundation 61. Transient disposable PostgreSQL startup failures required serial retries. The visit-migration and maintenance integration scripts passed under pinned `node --import file:///…/postgres-readiness-probe.mjs` with the redacted readiness probe. |
| `python -m py_compile scripts/github-setup.py`, `python -m unittest discover -s tests -p test_github_setup.py` | Passed. 5 setup tests. |

`wrangler deploy --dry-run --config wrangler.booking-staging.example.jsonc --outdir <local bundle directory>`
passed with pinned Wrangler 4.162.0 (494.63 KiB upload estimate, 102.60 KiB gzip).
The three-file dry-run bundle tree SHA-256 is
`6e0d8cc88f14c4363698e61ed6eb3a06bf07e201d8683326e848b0a707599d05`.
The checkout config SHA-256 is
`67d1085c3598fa89f376932868592ba122c2a7beec2bc9c6905b176e006b02d0`.
Dry run covers the tracked manifest and adapter bundle. The signed and real
Auth fixtures cover the shared HTTP and database behavior and restricted Auth
reader. The cancellation guard reruns passed visits, reviews, notifications,
meeting policy, data API and connected Chromium. Exact commands, checkout
source hashes and the bundle receipt are in the local
`work-order-public/guard/guard-verification.json`. Effective hosted routes,
grants, binding values and TLS remain
deployment checks. The merged PR’s web and data jobs passed with the original
CI coverage. [PR #35 CI](https://github.com/saeed-alorm/mawid-pro/actions/runs/44249430680)

The simulated delivery suites verify the 15-opening-minute reminder boundary
for both current partners on `com.mawid.management`. The signed review fixture
checks the current due time at final assigned end plus 120,000 ms, package
scope to `com.mawid.customer.platinum`, cancellation/rescheduling suppression,
stale opening and revoked grants. Notification/identity fixtures exercise
token replacement, invalidation and revocation. Simulated acceptance is a
local sender result. Real provider acceptance, device display, notification
opening and authorized refresh are separate hosted observations.

The private Notion plan could not be opened. The work order and the committed
[meeting decision record](../decisions/2026-11-16-pilot-workflow-delta.md) supply
the cancellation, staffing and review policy for local review.
