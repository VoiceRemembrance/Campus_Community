# Campus Community Centre

Expo/React Native application with an Express + TypeScript API in `backend/`, Prisma 6, and PostgreSQL on Neon. Render hosts the API; EAS builds Android releases.

## Local development

1. Install Node.js 22.13 or later (required by the current Expo SDK) and npm.
2. Copy `.env.example` to `.env` and configure the mobile API URL for your development machine.
3. Copy `backend/.env.example` to `backend/.env`; configure a development database and distinct local JWT secrets. Never copy production secrets into the repository.
4. From the repository root, run `npm ci` and `npx expo start`.
5. In a separate terminal, from `backend/`, run `npm ci`, `npx prisma generate`, `npx prisma migrate deploy`, then `npm run dev`.

Use a disposable Neon development branch or local PostgreSQL database for development. The API health route is `GET /api/v1/health`; it reports HTTP 503 if the database check fails.

## Checks

The GitHub Actions workflow runs on pull requests to `main` and pushes to `main`. It checks mobile TypeScript and Expo config, then generates Prisma Client, validates the schema, typechecks the backend, and builds it. No automated application test suites are present yet; these checks do not prove database or third-party integration behavior.

Run the same checks locally:

```sh
npx tsc --noEmit
npx expo config --type public
cd backend
npx prisma generate
npx prisma validate
npm run typecheck
npm run build
```

## Monitoring and incident triage

- Render's health check should use `/api/v1/health`. It checks PostgreSQL with a read-only `SELECT 1`; HTTP 503 means the service process is answering but the database is unavailable. Check Render deploy events and logs, then Neon connection/compute metrics before restarting or rolling back.
- The API writes one JSON log per request with request ID, method, a path template with unknown/dynamic segments redacted, status, and duration. Server errors record the request ID, error class, and safe Prisma error code when present. Passwords, tokens, raw paths, query parameters, headers, request bodies, user identifiers, provider response bodies, and credentials are not logged.
- API responses include `X-Request-ID`; include that value when investigating a failed request. Do not send credentials or tokens in support reports.
- Email and push delivery failures emit safe provider-failure events. Invalid Expo device tokens are removed only when Expo reports `DeviceNotRegistered`; no periodic token purge is configured.
- Cloudinary, Resend, and Expo Push have no active synthetic checks or delivery dashboards configured by this repository. Review provider dashboards when their corresponding log events appear. Do not treat the API health endpoint as a check of those optional providers.
- No mobile crash-reporting SDK is configured. Review Android vitals in the Play Console and EAS build logs after a release; adding a crash provider requires a separate privacy, account, and dependency decision.
- Use Render's built-in deploy health checks and service logs/metrics. No paid error-monitoring vendor or additional credentials are required by this setup.

## Database backup, recovery, and maintenance

1. In the Neon project, review the configured history window and confirm it meets the recovery objective; availability and retention depend on the Neon plan. For stronger independent recovery, periodically create an encrypted `pg_dump -Fc` export and store it outside the repository and database account. Restrict access and test restores into an isolated database.
2. Before a production migration or recovery, preserve the current state with a Neon branch/snapshot or encrypted dump. For point-in-time recovery, first create a recovery branch and inspect it; restoring a production branch replaces its data and schema. Confirm the target timestamp and affected branch before approving the restore. See [Neon instant restore](https://neon.com/docs/postgres/backup-restore/instant-restore).
3. Develop and test migrations on a disposable Neon branch. Review generated SQL; make changes backward-compatible where possible (expand, deploy compatible code, migrate/backfill, then contract in a later release). Never edit an already-applied migration or use `prisma migrate reset` against production.
4. Apply approved migrations with `npx prisma migrate deploy` from `backend/` against the intended database, using protected environment variables. For Render paid services, a reviewed pre-deploy migration command can run before the new version starts; otherwise run the command as a controlled release step. Do not run migrations from CI against production.
5. If a migration fails, stop the release, inspect the migration and `_prisma_migrations` status, and prepare a forward fix. Do not delete migration history or restore production automatically. If data was damaged, validate a recovery branch first and follow an approved recovery plan.
6. Monitor Neon connection counts, compute, storage, and slow-query indicators. Investigate measured slow queries with `EXPLAIN` and add indexes only through reviewed Prisma migrations supported by query evidence. PostgreSQL handles routine vacuuming; do not schedule manual index rebuilds without a demonstrated need.
7. No retention policy currently authorizes deleting expired refresh-token or password-reset records, so no scheduled cleanup is configured. Agree on an audit-retention period first, then test a bounded cleanup against a non-production branch. Do not delete user records. File URLs lack complete Cloudinary ownership metadata; reconcile suspected orphaned files manually before deletion.

## Git and release workflow

1. Create a focused branch from the approved `main`: `git switch -c feature/short-description`.
2. Make a narrow change and add/update automated tests when a test harness is available.
3. Run the checks above, inspect `git diff --check` and the full diff, and confirm no `.env` or secret is staged.
4. Commit the focused change and push the branch. Open a pull request; merge only after CI passes and a human review approves it. Never force-push or rewrite shared history.
5. For backend release, merge the approved commit, review CI, apply any database migration using the migration procedure above, then deploy that commit to the Render Web Service. Verify its deploy status and call `GET /api/v1/health` over HTTPS; confirm HTTP 200 and `dependencies.database: "ok"` before release sign-off.
6. If the new backend version is unhealthy, use Render Dashboard → service → Deploys → Rollback to select the last successful deploy. The dashboard rollback disables automatic deploys; keep them disabled until the fix is ready. A code rollback does not undo a database migration, so ensure the previous code remains schema-compatible or use a reviewed forward fix. See [Render rollback guidance](https://render.com/docs/rollbacks).
7. For Android, build an internal preview with `npx eas-cli@latest build --platform android --profile preview`, verify it on representative devices, then build with the `production` profile and submit the approved artifact using EAS Submit. Keep the previous store release available for a new corrective release. Do not send JavaScript OTA updates unless EAS Update has been deliberately configured and the update is compatible with the installed native runtime.

## Mobile dependency maintenance

The app currently uses Expo SDK 58. Before changing Expo or React Native APIs, read the [SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) and current upgrade walkthrough. For routine dependency maintenance, review Expo's SDK-compatible versions, use `npx expo install` for Expo modules, run the TypeScript/Expo config checks, and verify an EAS preview build on Android. Upgrade major dependencies or the Expo SDK in a separate reviewed change; do not auto-apply major upgrades.

For each preview build, smoke-test fresh install and upgrade startup, API connectivity, login/session restoration/logout, navigation through protected screens, and push-permission behavior on the Android versions/devices you support. Record device/OS, app version, EAS build ID, and sanitized failure request IDs; never record account credentials or tokens.

## Operational limits

This repository has no application-level automated test suite, scheduled database maintenance job, external error-monitoring provider, or configured provider credentials. The CI checks are static/build checks only. Configure Render, Neon recovery retention, EAS environments, and provider dashboards in their respective accounts before production operation.
