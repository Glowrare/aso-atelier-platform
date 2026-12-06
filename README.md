# Aso Atelier Platform

Two independent Next.js applications in one pnpm workspace. Workspace packages remain private to prevent accidental npm publication.

```text
apps/storefront/       Customer storefront — http://127.0.0.1:3000
apps/admin/            Administrative dashboard — http://127.0.0.1:3001
packages/catalog/     Shared catalog types, runtime validation and presentation policies
packages/ui/          Private shared Button and FormField source and tests
infra/firebase/       Explicitly named emulator configuration and rules
scripts/              Local emulator lifecycle and safety checks
tests/                Catalog/workspace checks and local integration tests
```

The applications use Next.js 14.2.35, React 18.3.1 and Tailwind CSS 3.4.15, retaining their existing App Router routes and styling. There is one workspace lockfile. The private [UI package](packages/ui/README.md) supplies Button and FormField through the existing application adapters.

## Prerequisites

- Node.js 22.12.0 or newer within the 22.x line, tested with **22.22.3** (`.nvmrc`). The rich-text sanitizer requires at least 22.12.0.
- pnpm **10.33.4**, pinned in `packageManager`.
- Java 21 or newer for Firebase emulators; tested with Temurin 25.0.5.
- Docker Engine/Desktop with Compose for local MinIO-compatible object storage.
- Network access for initial packages and emulator downloads. Application fonts are bundled locally; production builds do not download fonts.

On PowerShell, use `pnpm.cmd` if execution policy blocks a PowerShell shim. If a corporate registry certificate is trusted by Windows but not Node's bundled roots, use `$env:NODE_USE_SYSTEM_CA='1'`; do not disable certificate verification.

If pnpm is not on PATH, use `corepack.cmd pnpm` in place of `pnpm.cmd`; Corepack reads the pinned version from `packageManager`. Activate Node 22 before installing or running commands (`node --version` should match `.nvmrc`).

## Install and configure

Run from this repository root:

```powershell
pnpm.cmd install --frozen-lockfile
Copy-Item .env.example .env
Copy-Item apps/storefront/.env.example apps/storefront/.env.local
Copy-Item apps/admin/.env.example apps/admin/.env.local
```

Copy templates only when the destination does not already exist. The files contain demo-only values and placeholders; original project credentials are not needed. Local environment files are ignored by Git. pnpm's download store is also ignored under `.cache/`.

Next.js loads each application's own `.env.local`. The root `.env` configures Docker Compose, not Next.js. If you change the demo storage credentials, update the admin's local R2 credentials to match. Existing shell environment variables take precedence over Next.js files: clear inherited Firebase/R2/Stripe values before sandbox verification. Integration tests explicitly validate local configuration and discard inherited service credentials.

## Source ZIP (Windows)

Run `pnpm.cmd package:source` to create a timestamped ZIP in `.local/archives/`. Alternatively, run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/package-source.ps1` without installing dependencies. To choose the destination, use `pnpm.cmd package:source -OutputPath C:\path\source.zip`. Existing output files are never overwritten.

The ZIP contains one `aso-atelier-monorepo/` folder with source, assets, documentation, workspace manifests and the lockfile. It excludes Git metadata, actual `.env*` files, dependencies, Next.js/build output, caches, local emulator exports, logs, editor/agent configuration, archive files and common credential-file names/extensions. Safe `.env.example` templates are included so the recipient can configure the project. Symlinks and junctions are skipped. This is a source package, not a deployable build; review source content before sharing, since filename exclusions cannot detect secrets embedded in arbitrary files.

## Local services

Start Firebase in its own terminal:

```powershell
pnpm.cmd emulators
```

The launcher uses **`demo-aso-atelier-local`**, binds to loopback and refuses occupied ports. It records ownership of this repository's emulator session; seeding and integration tests refuse an absent or stale session. Do not connect these commands to an unrelated existing emulator.

| Service | Endpoint |
| --- | --- |
| Firestore | `127.0.0.1:8180` |
| Firebase Auth | `127.0.0.1:9199` |
| Emulator inspection UI | `http://127.0.0.1:4100` |
| Emulator hub / logging / websocket | `4401` / `4501` / `9150` |
| Object storage API / console | `http://127.0.0.1:9200` / `http://127.0.0.1:9201` |

The launcher imports its own previous export when present and exports on a normal Ctrl+C shutdown. Data is stored in ignored `.local/firebase-data/`. While it is running, `pnpm.cmd emulators:export` explicitly saves a snapshot; this is useful before terminating a terminal/process abruptly. Inspection UI and saved data are local only.

In another terminal:

```powershell
pnpm.cmd minio
```

This starts Compose project `aso-atelier-monorepo`, creates bucket `aso-atelier-local`, and uses its own named storage volume. Both MinIO commands use the local Docker daemon and repository-local CLI configuration, discarding inherited Docker host/context settings, like `dev:all`. Bucket initialization retries while storage starts; wait for the initializer to finish before testing uploads. The demo bucket permits local image reads. `pnpm.cmd minio:stop` stops the containers and retains their data. It does not stop another Compose project or delete volumes.

The Firestore rules protect user role integrity; other collections remain permissive. They are explicitly **emulator-only** and live beside the emulator configuration. There is no default `firebase.json`, project binding, deployment script or production rules configuration. **Never deploy the emulator rules.** See [Firebase Admin foundation](docs/FIREBASE_ADMIN_FOUNDATION.md) for server configuration, profile API ownership checks, tests, and upload authorization.

## Seed synthetic records

After the Auth and Firestore emulators are ready:

```powershell
pnpm.cmd seed
```

The fixture generator upserts 60 products across five categories, four colours, three synthetic accounts and three orders. It requires this repository's owned demo emulator session and refuses production mode. Repeated seeding restores only known fixture records; products created separately during local development are retained. Images use existing repository demo assets. The catalog data lives in `apps/storefront/scripts/fixtures/catalog.mjs` and can be inspected or tested without services.

Useful records include `seed-cream-tunic` (two equally priced colours, sold-out default colour and mixed alternate sizes), `seed-archive-tunic` (sold out), `seed-sunday-set` (Men, Top/Bottom groups), `seed-mother-daughter` (matching groups), `seed-brass-cuff` (one size) and `seed-archive-cuff` (sold-out one size). Existing subcategories include African, Tops and Dresses. Seeding restores edits to these reserved IDs, so create a separate product to retain exploratory changes.

| Account | Role |
| --- | --- |
| `ada@asoatelier.test` | Demo administrator |
| `tunde@asoatelier.test` | Demo customer |
| `amina@asoatelier.test` | Demo customer |

The synthetic password is `Atelier#2026`. It is fixture data, not a real account credential. No original database exports or customer data are included.

## Development

Start the complete local stack in one terminal (Docker Desktop must be running):

```powershell
pnpm.cmd dev:all
# Stop from another terminal, or press Ctrl+C in the dev:all terminal:
pnpm.cmd dev:stop
# Equivalent aliases:
pnpm.cmd dev all
pnpm.cmd dev stop
```

`dev:all` validates local configuration, starts the owned Firebase emulators, starts MinIO and waits for bucket initialization, then launches storefront and admin in development mode. It stays in the foreground and prints the local URLs when ready. Logs are in ignored `.local/dev-stack/`. It refuses occupied ports or an existing stack; stop independently started services before using it. Startup failures shut down services started by this command. Shutdown explicitly exports Firebase data and stops only its app/emulator process trees and the dedicated Compose project; MinIO volumes are retained. `dev:stop` contacts the authenticated local supervisor rather than killing arbitrary processes by port or a stale PID. It does not stop independently launched services.

Existing emulator data is imported automatically. A first-time environment still needs `pnpm.cmd local:check seed` after Firebase is ready; startup never resets products or reseeds automatically. Keep both app `.env.local` files configured from their safe templates. These commands use the local Docker daemon with repository-local Docker CLI configuration, not a remote Docker context. Child processes default to Node's system CA trust (`NODE_USE_SYSTEM_CA=1`) to support local certificate proxies; an explicit value is respected.

For app-only startup with services already running, the original commands remain available:

```powershell
pnpm.cmd dev
# Or run either independently:
pnpm.cmd dev:storefront
pnpm.cmd dev:admin
```

The storefront uses port 3000 and admin uses 3001. Keep the same Firebase demo project configured in both applications. The admin resolves relative storefront product-image paths using `NEXT_PUBLIC_SHOP_URL`.

The made-to-order storefront page uses `/aso-custom`. Both applications name their logo component `AsoLogo`.

For direct package commands, use `pnpm.cmd --filter @aso-atelier/storefront dev` or `pnpm.cmd --filter @aso-atelier/admin dev`. Their app-level lint/build/start commands remain independently available.

## Build, validation and production-mode local verification

Installation, lint, Node tests, component tests and builds do not require running services. Configure both applications from the safe templates before building. For service-backed tests, start the emulators and MinIO and seed first.

```powershell
pnpm.cmd lint
pnpm.cmd test
pnpm.cmd test:components
pnpm.cmd build:storefront
pnpm.cmd build:admin
# Or build both, one at a time:
pnpm.cmd build
# Overall lint, both test suites and both builds:
pnpm.cmd validate
```

Do not run simultaneous builds against the same application, or run development and production builds against the same `.next` directory at the same time.

`pnpm.cmd test` retains the existing Node test runner and also validates synthetic catalog fields and images. `pnpm.cmd test:components` runs Vitest 4.1.12, Vite 6.4.6, jsdom 26.1.0 and React Testing Library without Firebase, MinIO or payment services. Use `pnpm.cmd test:components:watch` for watch mode or `pnpm.cmd test:components --project storefront` for one application. Tests use `.test.js` or `.test.jsx`; JSX in either extension is supported. Application projects resolve `@/` within their own app. The workspace project discovers `tests/components/` and future `packages/` tests. DOM matchers and cleanup are configured in `tests/components/setup.js`. The `.mjs` configuration loads natively under Node 22, avoiding a config-bundling step.

The UI package's internal `cn` helper combines clsx 2.1.1 with tailwind-merge 2.6.0, the Tailwind 3-compatible line. Both Next.js configurations transpile the UI source, and both Tailwind configurations scan it using config-relative paths. Existing application control imports remain unchanged. The workspace component project covers three Button, five FormField and two cn tests; the admin project adds a legacy submit-button check alongside the existing editor regressions.

After building, start independent production-mode servers in two terminals:

```powershell
pnpm.cmd --filter @aso-atelier/storefront start
pnpm.cmd --filter @aso-atelier/admin start
```

Once both respond and local services are ready, run:

```powershell
pnpm.cmd test:integration
```

These tests check HTTP rendering (including Add/Edit Product) and route isolation, matching synthetic product IDs, emulator sign-in, the actual admin storage utility's synthetic upload/read, and upload authentication/authorization before malformed-input validation. They never invoke payments or modify original seed products or orders. Product mutation regressions create and clean up test-owned records to exercise administrator success, anonymous/customer denial, invalid input, concurrent partial updates and preserved catalog records. `pnpm.cmd test:security` separately checks profile ownership, role integrity and service-failure denial. Browser navigation/hydration requires a real browser check; HTTP results alone do not establish it.

An invalid filter should fail with a nonzero exit:

```powershell
pnpm.cmd --filter @aso-atelier/does-not-exist --fail-if-no-match exec node --version
```

## Shared catalog package

The private `@aso-atelier/catalog` package contains global JSDoc declarations and separate runtime subpath exports. Both apps declare it with `workspace:*` as a runtime dependency and include its JavaScript file in their own `jsconfig.json`. Their `@/*` aliases remain local to each app.

Open either app in VS Code to use `Product`, `ProductCategory`, `ProductColour`, `Order`, `Cart` and `CheckoutRequest`. `pnpm.cmd test:catalog` verifies a complete valid product, all six type names, field completion, an invalid category, correction and a missing-module diagnostic. Temporary probes are removed even after assertion failures. Import runtime behavior from the package subpaths, not its declaration file. See [catalog and product management](docs/CATALOG_FOUNDATION.md) for validation, authorization, rich-text policy, request limits and compatibility.

## Known limitations

- Product creation/update and uploads enforce server-side administrator authorization. Other legacy administrative mutation endpoints still need authorization review. Client-side login checks do not secure those APIs.
- Existing Stripe code is preserved. The environment examples contain nonfunctional test placeholders so local builds need no real keys. Do not use the local setup to attempt checkout payments; payment transactions and provider integrations are outside these checks.
- An unused PayPal component still references an undeclared package. It remains dormant; no payment functionality was activated.
- Remote Firebase/R2 configuration remains app-scoped for later deployment work. No production environment was accessed, copied or deployed by this migration.
- The December 4, 2026 dependency audit reports 57 advisories (4 critical, 32 high, 19 moderate, 2 low), after compatible cross-spawn/tar maintenance updates reduced the starting total of 60. Framework, editor and toolchain migrations remain deferred. See [dependency security and remediation order](docs/DEPENDENCY_SECURITY.md); this is not a production security sign-off.
- Earlier local Chrome smoke checks covered synthetic sign-in, shared fields, inventory controls, validation and keyboard focus. Product save/persistence now has component and local HTTP regression coverage. These checks do not establish complete cross-browser or assistive-technology coverage; repeat browser smoke checks after changing the components.
- sharp 0.35.5 is installed in both applications for image processing and fixes upstream native-library advisories. This does not resolve the separate Next.js Windows advisory. Edit Product loads its existing browser-only editor without SSR, matching Add Product.
- ESLint 8 and several transitive packages remain deprecated under the preserved Next.js 14 toolchain. Builds may emit webpack dependency-snapshot cache warnings; integration tests may emit Node's existing module-type warning for the admin storage utility.
- Comprehensive authorization and production Firestore rules remain separate tasks.

## License

Original project source code is licensed under the [MIT License](LICENSE), copyright (c) 2026 Glowrare. Third-party material remains under its applicable upstream licenses.

Bundled fonts and adapted icon artwork retain their upstream licenses and notices: [font provenance](assets/fonts/README.md), [Material Symbols](licenses/MaterialSymbols-Apache-2.0.txt), [IconPark](licenses/IconPark-Apache-2.0.txt), [Boxicons](licenses/Boxicons-MIT.txt) and [EmojiOne](licenses/EmojiOne-LICENSE.md).

Package-managed dependencies retain their upstream licenses; ordinary installation does not automatically require an individual manual attribution entry. When distributing bundled software, include the applicable license texts, copyright, permission, attribution and modification notices with the artifact or accompanying documentation as each license requires. Installation and bundling do not guarantee their preservation.

The neutral `apps/storefront/public/images/product-placeholder.svg` is an original project asset made from simple SVG geometry and system-font text. It incorporates no third-party artwork or embedded font and is intended for distribution with the platform.

The project owner created the AI-generated Aso Atelier imagery for this project and has authorized its retention and publication. This statement does not assign that provenance or a third-party license to other inherited assets.
