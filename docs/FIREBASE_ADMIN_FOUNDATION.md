# Firebase Admin foundation and role integrity

This foundation protects the administrator role field and provides reusable server identity and role helpers. The upload endpoint uses these helpers to verify bearer tokens and require strict administrator status before parsing input. The admin dashboard and its other mutation APIs are not comprehensively secured. This document describes local emulator verification, not production deployment approval.

## Ownership and server boundary

The private JavaScript workspace package `@aso-atelier/firebase-server` owns `firebase-admin` (resolved to 13.10.0) and `server-only` (0.0.1). Both apps depend on it. Application server modules import the package root, which uses Next.js's `server-only` boundary. Its `/internal` export is exclusively for controlled Node scripts such as seeding; its browser export throws without importing the Admin SDK. Runtime validation also rejects browser and Edge contexts. Never import these modules into client components. The editor-only catalog package is unchanged.

`getAdminServices()` lazily initializes the named app `aso-atelier-server` and returns `{ app, auth, db }`. Repeated calls and module reloads reuse it through process-local state; unexpected existing apps and configuration changes fail closed. Validation happens on every call, before obtaining services. There are no module-load network calls or service-account files in this package.

## Explicit local configuration

Both app `.env.example` templates include:

```dotenv
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-aso-atelier-local
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
FIREBASE_ADMIN_MODE=emulator
FIREBASE_ADMIN_PROJECT_ID=demo-aso-atelier-local
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9199
FIRESTORE_EMULATOR_HOST=127.0.0.1:8180
```

Add the four server settings to an existing ignored `.env.local`; do not overwrite unrelated local settings. Hosts have no URL scheme. Emulator mode accepts only this exact project and these loopback endpoints, and rejects conflicting public settings, credential environment variables, and metadata host overrides. Missing emulator settings never select production. The SDK sets `METADATA_SERVER_DETECTION=none` only in emulator mode to prevent Google metadata discovery. No service-account credential is needed or read for these tests.

Start services using `pnpm.cmd emulators` and `pnpm.cmd minio`. The existing Firebase launcher records its owned session and refuses occupied ports. Seed/tests/guarded local commands require that session and verify its hub identity and ports before accessing services. Do not attach to unidentified services or import real customer exports.

For future production use, an operator must deliberately select `FIREBASE_ADMIN_MODE=production`, `NODE_ENV=production`, an explicit non-demo `FIREBASE_ADMIN_PROJECT_ID`, matching public project settings, `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false`, and an explicit externally managed `GOOGLE_APPLICATION_CREDENTIALS` path for Application Default Credentials. All emulator variables must be absent. Never commit that file or configure this path during local tests. Production credential loading and Firebase services were not exercised here. `NODE_ENV=production` alone, including `next build` and `next start`, does not enable remote access.

## Trusted identity and roles

```js
import { verifyIdentity, lookupAdministrator } from '@aso-atelier/firebase-server';

const identity = await verifyIdentity(idToken); // Token comes from the bearer header.
const { uid, profile, isAdmin } = await lookupAdministrator(identity);
```

`verifyIdentity` uses Admin Auth token verification. Its frozen identity object is registered in a private WeakSet; passing a UID string, decoded client token payload, or constructed `{ uid }` is rejected. Never accept identity or role assertions from request JSON, queries, or forms. Emulator tokens are intentionally accepted only in the explicit emulator environment; production requires normal verified Firebase tokens.

`lookupAdministrator` reads `users/{uid}`. A missing document returns `profile: null` and `isAdmin: false`. Only the strict boolean `true` grants administrator status. Missing, false, string, numeric, array, map, and null role values never grant access. Configuration errors, invalid identity, and service unavailability are distinct sanitized `FoundationError` codes; an unavailable database never returns a successful role decision. Calls have a five-second service deadline. That deadline bounds the caller's wait, but does not cancel underlying SDK retries; a permitted profile update can finish after a timeout. There is no remote fallback or token/configuration logging.

`getAdminServices()` is privileged infrastructure: only trusted internal code may use it. The controlled seed uses UIDs obtained directly from the owned Auth emulator's synthetic account creation/sign-in process, not request input. Role provisioning uses Admin Firestore writes, bypassing client rules intentionally. Ordinary clients, including Ada, cannot assign or remove roles. No role-management HTTP endpoint is added.

## Rules and preserved operations

The emulator rules now treat `users` separately:

- Signed-in users can read only their own profile and create it with `isAdmin` absent or boolean false.
- Owners can update or replace their profile only if `isAdmin` is unchanged, including its presence and type. Merge, partial, replacement, and field-deletion writes are covered by `diff().affectedKeys()`.
- Cross-user writes and client deletion are denied. Denying deletion prevents removing a protected profile before recreating it.
- The permissive rule for other collections explicitly excludes `users`; it cannot override the user restrictions.

Other collections remain permissive for existing synthetic application behavior. These rules are not production database security and must never be deployed. Existing owner profile reads in both AuthProviders and signup's `isAdmin: false` creation continue to work. Signup's current Firebase client SDK flow is preserved.

The `/api/profile/update` route verifies a bearer token, requires `body.userId` to match that identity, and targets the verified UID with Admin Firestore. POST allowlists `firstName`, `lastName`, and optional `phoneNumber`; the existing read-only `email` input is accepted but ignored. PATCH retains its existing `newEmail` profile update. This does not change the Firebase Auth email. `isAdmin` and unknown fields are rejected. Writes use `update`, so a missing document cannot be created. Error statuses are 400 invalid input, 401 missing/invalid identity, 403 ownership mismatch, 404 missing profile, and 503 unavailable/misconfigured service. The profile form sends `user.getIdToken()` as a bearer token.

Inspection found no additional request handler writing `users.isAdmin`: signup fixes it to false, and the seed is the explicit trusted provisioning path. Other existing admin mutation APIs still require separate authorization remediation. The current admin AuthProvider's client-side truthiness checks are not a server security boundary.

## Reproduce verification

Use Node 22, pnpm 10.33.4, Java 21+, and local Docker. From the monorepo root:

```powershell
$env:NODE_USE_SYSTEM_CA='1' # If the local registry proxy requires Windows trust roots.
pnpm.cmd install --frozen-lockfile
pnpm.cmd emulators # Keep running in its own terminal.
pnpm.cmd minio
pnpm.cmd local:check seed
pnpm.cmd local:check validate
pnpm.cmd local:check start:storefront # Own terminal, after build completes.
pnpm.cmd local:check start:admin      # Own terminal, after build completes.
pnpm.cmd local:check test:security
pnpm.cmd local:check test:integration
```

`local:check` validates local app configuration, removes inherited service/credential environment variables from its child environment, injects explicit demo Admin settings, verifies owned emulators, and runs only named repository commands. Do not run a build while a server is using that app's `.next` directory. Seed remains repeatable and creates Ada (`isAdmin: true`), Tunde and Amina (`false`), 60 products, four colours, and three orders. These are synthetic `.test` accounts only.

Tests use the existing Node test runner. The offline unit suite covers configuration rejection and blocks network attempts during missing-configuration initialization. Security tests use real authenticated/anonymous Firebase client SDK writes to exercise rules and compare stored documents after rejection; Admin writes only set up/inspect/clean synthetic fixtures. HTTP tests exercise actual signup and profile POST/PATCH on port 3000. The outage test uses an isolated child, intercepts all socket connections to simulate refusal, checks that only local endpoints are attempted, and expects controlled role failure and profile HTTP 503. It leaves the running emulators untouched and removes its temporary process. Synthetic test users/documents are cleaned up.

## Original foundation verification record

The checks below record the original local foundation verification, before the later upload and shared UI changes. They do not establish the current test counts or replace a fresh validation run. Earlier failures caught a seed timestamp interoperability issue, test assumptions about private SDK properties, and metadata discovery; each was corrected before that run. The reload regression is covered by a fresh module import that reuses the same Admin app.

| Check | Result |
| --- | --- |
| pnpm install and frozen lockfile, including offline recheck | PASS |
| Workspace validation: both lints, eight workspace tests, both production builds | PASS |
| Role integrity, trusted identity, profile HTTP and outage tests (12 tests) | PASS |
| Existing local integration suite | PASS: five passed; one pre-existing authorization test skipped |
| Synthetic roles and repeatable seed | PASS |
| Upload implementation/forms/storage and existing integration tests unchanged | PASS |
| Production credential loading or service access | NOT RUN; intentionally excluded |
| Deployment / push | NOT RUN; intentionally excluded |
| Browser navigation/hydration | NOT RUN; HTTP/build verification only |

## Upload authorization and remaining work

The upload route verifies server identity and strict administrator status before parsing multipart input. It validates PNG/JPEG filenames, media types, signatures, decoded image data and size limits before creating an object key and writing to local storage. The service-independent upload tests exercise the real handler and image decoder with identity and storage stubs. The integration suite separately checks anonymous and customer denial, administrator malformed-input handling, and synthetic local storage upload/read.

Apply equivalent server-side authorization to the remaining admin mutation routes in future work. Production Firestore rules, claims/session architecture, payments and deployment remain separate tasks. Local upload checks do not establish comprehensive application or production security.

## Product management

Existing product POST/PATCH operations now use server administrator authorization and trusted Admin transactions. See [catalog and product management](CATALOG_FOUNDATION.md) for runtime validation, body limits, error statuses and compatibility. Other legacy mutations remain outside that authorization coverage.
