# Catalog and product management

`@aso-atelier/catalog/catalog.js` retains the global editor types. Runtime modules are separate subpath exports: `constants`, `validation`, `rich-text` and `images`. Both applications depend on the package at runtime; importing the JSDoc file as application code is unnecessary.

## Canonical values and inventory

Stored category IDs are Men, Women, Kids, Accessories and Matching. Stored subcategory IDs are African, Tops and Dresses; African Print is a display label. Both applications re-export the same constants. Accessories permit no subcategories; Matching may retain an empty legacy list or use the shared subcategories. Standard garments need a compatible subcategory.

Standard products support multiple colours and ordinary size/count arrays. One-size accessories use a single `os` stock entry; existing one-size `xs` entries remain readable and valid, and changing their quantity writes the canonical `os` entry. Matching combinations use the named groups in `COMBO_TYPES`; top/bottom garments use Top and Bottom. Grouped colour entries are retained independently by the editor. Zero stock is valid, including a completely sold-out product.

Prices must be finite, positive dollar amounts between 0.01 and 1,000,000. Stock counts must be nonnegative safe integers. Duplicate size/colour IDs, missing default colours and incompatible inventory structures are rejected. Sparse legacy size lists remain supported. Names are trimmed and limited to 200 characters; descriptions to 64,000 characters; images to ten URLs/paths; colour groups to 32. These are explicit write limits, not a data migration.

## Authoritative writes

Existing admin POST `/api/products` and PATCH `/api/products/by-id?docId=...` require a Firebase bearer identity and a server-verified administrator profile. The clients obtain a current token with `user.getIdToken()`. Public read routes retain their existing behavior.

`requireAdministrator` reuses the trusted Firebase server foundation, including fail-closed configuration and service handling. Authorized writes use Firebase Admin, not the browser Firestore SDK. Input is validated before writes, and existing colour references are checked in the same transaction as the single product write.

`validateProduct` requires a complete writable product. `validateProductUpdate` accepts a nonempty allowlisted patch. `mergeProductUpdate` validates that patch against the current full product. The transaction reads current state so concurrent partial edits cannot bypass cross-field invariants. Arrays replace whole arrays; dotted field paths and unknown input keys are rejected. Unknown metadata already stored on a document is retained by update writes and is not made newly writable.

Expected statuses: 400 invalid product/JSON/document ID, 401 absent/invalid identity, 403 customer role, 404 missing product, 413 oversized body, 415 unsupported JSON content type, 503 unavailable/configuration failure. Validation errors include field paths. SDK/internal error details are not returned for service failures. A service failure or lost response can leave a write outcome uncertain; callers should verify current state before retrying a creation.

Valibot provides small composable runtime schemas and structured issues. Repeating handwritten type checks across forms and routes would make complete-versus-partial validation and nested error reporting harder to maintain. Domain compatibility checks remain explicit code. The shared package does not depend on React or Firebase.

## Request bodies

The server package's HTTP utilities count stream bytes before decoding, regardless of Content-Length. JSON decoding rejects invalid UTF-8 and malformed JSON. Product writes allow 256 KiB for rich descriptions, images and grouped stock. Existing profile/signup operations use 32 KiB. Uploads bound the entire multipart envelope at 6 MiB before form parsing, while the existing image validator still enforces a 5 MiB image and decoded image limits.

`readJsonBody`, `readBodyBytes` and `HttpInputError` are small server utilities, not a general routing framework. Set reverse-proxy upload timeouts and concurrency limits when deploying; byte limits alone do not prevent slow uploads or bound proxy buffering. Other legacy mutation routes have not all been migrated to the utility.

## Descriptions and images

Descriptions are rich text, not plain text. The shared sanitizer preserves paragraphs, line breaks, bold/emphasis/underline/strike, block quotes and ordered/unordered lists. It removes scripts, embedded media, URLs, styles, classes and event attributes. Sanitization runs on authoritative writes, when descriptions enter the existing editor, and at the storefront's HTML rendering sink so existing records also receive protection. It does not rewrite stored legacy records until they are saved. Other text fields continue to use React's normal text escaping; do not treat the rich-text sanitizer as a future plain-text encoding function.

Missing images use the original `/images/product-placeholder.svg`. The asset contains only simple geometry and system-font text, with no third-party artwork or external resources. Storefront product images also fall back after a load failure. Admin previews resolve local paths against the shop origin. Existing image arrays and the existing default colour are preserved during an ordinary edit. Explicit changes to inventory type can reset/restructure the affected groups; changing matching combinations retains stock in groups whose names remain present.

The current Next image remote-host allowlist remains in effect. Syntax validation of an HTTP(S) image URL does not establish image ownership or existence. Uploaded images continue to use the existing authenticated upload service.

## Local regression checks

`escapeHtmlText(value)` from the `rich-text` subpath encodes a string for HTML element text (`&`, `<`, `>`). It rejects non-strings, preserves quotes and Unicode, and escapes existing entities again. It is not an attribute, URL, script or rich-text encoder; ordinary React text needs no manual encoding.

`SUPPLIER_CSV_COLUMNS` in `constants` is the frozen supplier column order (`sku` through `xxl`). It defines an interchange header only, with no parser, accepted-value policy, product mapping or import behavior.

Tests share `LOCAL_ADMIN_ORIGIN` and `LOCAL_STOREFRONT_ORIGIN` from `tests/helpers/local.mjs`. The existing loopback restrictions still apply. `tests/helpers/csv.mjs` provides `csvRow(values)` for cell quoting and `csvDocument(header, rows, { lineEnding, bom })` for assembly of already encoded records. These helpers do not interpret values or validate column counts. Empty cells are quoted so an empty one-column record remains explicit; null and undefined become empty cells. Malformed raw records can be supplied to the document helper unchanged.

`tests/fixtures/catalog-csv.mjs` contains synthetic rows, the shared header and `supplierCsvRow(overrides)` for changing flat input cells. Its defaults use existing synthetic colour IDs. Fixed sample identifiers are test inputs; tests that write records must use their own ownership identifiers. Production code must not import test helpers or fixtures. CSV escaping preserves formula-like text and does not make an exported file safe for spreadsheet execution.

Run `pnpm test`, `pnpm test:components`, `pnpm lint`, and both application builds. With owned local emulators, MinIO and both apps running, run `pnpm local:check test:security` and `pnpm local:check test:integration`.

`tests/helpers/local.mjs` shares safe environment preparation, restricted loopback requests, in-memory synthetic sign-in, readiness checks and ownership-checked temporary product cleanup. `tests/helpers/products.mjs` creates independent fixture copies. HTTP product regressions verify denied mutations, complete/partial validation, safe rich text, byte limits, standard/one-size/grouped inventory and exact preservation of the pre-existing catalog. No fixture product is edited by those tests.

Product authorization does not remediate other legacy administrative operations or make the emulator rules deployable. Review [dependency security](DEPENDENCY_SECURITY.md) before deployment. Production rules, broader endpoint authorization, request throttling and framework/editor migrations remain separate work.
