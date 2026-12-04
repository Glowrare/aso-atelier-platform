# Dependency security maintenance

Last checked: December 4, 2026, with the workspace lockfile and pnpm audit. Counts are registry matches against installed dependencies, not independently reproduced exploits or a production sign-off.

The starting audit reported 60 advisories (5 critical, 34 high, 19 moderate, 2 low). Compatible overrides for cross-spawn 7.1.0 and tar 7.5.24 reduce that to **57** (4 critical, 32 high, 19 moderate, 2 low). The new Valibot 1.6.0 and sanitize-html 2.18.2 versions introduce no additional reported advisory in this scan. No Next.js, React, Tailwind, Firebase or editor major migration was performed.

## Scope and remediation order

| Priority | Installed path | Findings and action |
| --- | --- | --- |
| 1 | Both apps ? Next 14.2.35 | 26 matched framework advisories. Windows-hosted RCE has no known workaround. Current audit fixes extend through Next 15.5.29; selecting a supported target and assessing React, routing, caching and deployment compatibility needs a separate framework migration. Keep local services on loopback; this branch is not suitable for public Windows hosting. |
| 1 | Both apps ? Next/image ? sharp 0.35.5 | Native SVG/AVIF image advisories appear under Next's version range. The published SVG workaround requires sharp >=0.35.5, already installed in both apps. The SVG case describes glibc Linux. Do not equate that workaround with fixing the Windows framework vulnerability or all Next advisories. No exploit was run. |
| 2 | Admin ? react-quill 2.0.0 ? quill 1.3.7 | XSS advisory has no patched 1.x version in the audit. Server and sink sanitization constrain stored descriptions; upgrading/replacing the editor still requires a separate compatibility migration. |
| 2 | Root firebase-tools ? tar 7.5.24 | One compatible patch removes the non-finite PAX size finding; 19 other matched archive-parser findings require tar 8.0.2 or later. This is local CLI/download/extraction tooling, not the product API. Prefer a parent-supported toolchain upgrade over forcing a new tar major. Use trusted official emulator downloads. |
| 2 | Both apps ? firebase ? database ? faye-websocket ? websocket-driver 0.7.5 | Six denial-of-service findings require 0.8.2. The application uses Auth/Firestore, not Realtime Database; current application exposure was not established. The 0.8 pre-1.0 minor is outside the consumer's 0.7 range and is deferred to a supported Firebase/transitive migration. |
| 3 | firebase-tools / lint tooling ? glob and minimatch | One glob and two minimatch findings need glob >=13.0.7 and minimatch >=11.0.8. Existing installed major lines differ; do not force major overrides into the preserved ESLint/CLI stack. Review the upstream consumers together. |
| 3 | firebase-tools ? gaxios ? uuid 9.0.1 | Buffer bounds finding affects v3/v5/v6 with an explicit output buffer; fixed >=11.1.1. Application uuid is already 11.1.1; the CLI's older major remains. Reachability through current CLI use was not established. |
| 3 | firebase-tools ? pubsub ? @opentelemetry/core 1.30.1 | Baggage propagation allocation finding requires >=2.8.0. Updating this across a major should follow the upstream instrumentation/CLI dependency graph. |
| Applied | cross-spawn 7.0.6 ? 7.1.0 | Same-major maintenance update fixes both matched Windows command-spawn findings. Relevant to the local Firebase/toolchain command path. |
| Applied | tar 7.5.23 ? 7.5.24 | Same-major maintenance patch; broader tar 8 remediation remains deferred. |

Inspect the upstream [Windows Next advisory](https://github.com/vercel/next.js/security/advisories/GHSA-p293-qw3h-jr36), [SVG advisory/workaround](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw), [AVIF advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2xp9-vwfh-vxw4), and [cross-spawn advisory](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-m6qr-m48x-3xhh). Sanitizer maintenance follows the current [Apostrophe monorepo](https://github.com/apostrophecms/apostrophe/tree/main/packages/sanitize-html), not its archived former repository.

Runtime schema bounds and product authorization do not remove vulnerable framework/toolchain packages. Other existing administrative mutation routes and production Firestore rules also need separate review. Review network exposure, authentication, storage/image-host policy, request timeouts and rate limits before any deployment.

## Remaining audit entries

This lockfile-specific list records the reported affected range and available patched range. Some upstream reports offer native-library mitigations or describe optional framework paths that this application does not use. The version match remains listed until the dependency graph is remediated.

| Dependency | Severity | Advisory | Affected range | Patched range |
| --- | --- | --- | --- | --- |
| @opentelemetry/core | moderate | [OpenTelemetry Core: Unbounded memory allocation in W3C Baggage propagation](https://github.com/advisories/GHSA-8988-4f7v-96qf) | `<2.8.0` | `>=2.8.0` |
| glob | moderate | [Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | `>=9.0.0 <13.0.7` | `>=13.0.7` |
| minimatch | moderate | [minimatch: minimatch.escape() output matches more or less than the literal input](https://github.com/advisories/GHSA-c859-jr93-m5j4) | `>=7.4.0 <=11.0.7` | `>=11.0.8` |
| minimatch | moderate | [minimatch has potential denial of service via globparts amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) | `>=7.0.0 <11.0.1` | `>=11.0.1` |
| next | critical | [Next.js: Unauthenticated Remote Code Execution in Image Optimization API when SVG files are used](https://github.com/advisories/GHSA-2464-fhr4-w9xw) | `>=10.0.0 <=15.5.27` | `>=15.5.28` |
| next | critical | [Next.js: Unauthenticated Remote Code Execution in Image Optimization API when AVIF files are used](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) | `>=10.0.0 <15.5.24` | `>=15.5.24` |
| next | high | [Next.js has a Middleware / Proxy bypass in Pages Router applications using i18n](https://github.com/advisories/GHSA-36qx-fr4f-26g5) | `>=12.2.0 <15.5.16` | `>=15.5.16` |
| next | low | [Next.js's Middleware / Proxy redirects can be cache-poisoned](https://github.com/advisories/GHSA-3g8h-86w9-wvmq) | `>=12.2.0 <15.5.16` | `>=15.5.16` |
| next | moderate | [Next.js: Unbounded next/image disk cache growth can exhaust storage](https://github.com/advisories/GHSA-3x4c-7xq6-9pq8) | `>=10.0.0 <15.5.14` | `>=15.5.14` |
| next | moderate | [Next.js: Cache confusion of response bodies for requests with bodies containing invalid UTF-8 byte sequences](https://github.com/advisories/GHSA-4633-3j49-mh5q) | `>=13.0.0 <15.5.21` | `>=15.5.21` |
| next | moderate | [Next.js: Unbounded Server Action payload in Edge runtime](https://github.com/advisories/GHSA-4c39-4ccg-62r3) | `>=13.0.0 <15.5.21` | `>=15.5.21` |
| next | moderate | [Next.js: Cache confusion of response bodies for requests with bodies](https://github.com/advisories/GHSA-68g3-v927-f742) | `>=13.0.0 <15.5.21` | `>=15.5.21` |
| next | high | [Next.js: Server-Side Request Forgery in Server Actions on custom servers](https://github.com/advisories/GHSA-89xv-2m56-2m9x) | `>=14.1.1 <15.5.21` | `>=15.5.21` |
| next | high | [Next.js Vulnerable to Denial of Service with Server Components](https://github.com/advisories/GHSA-8h8q-6873-q5fj) | `>=13.0.0 <15.5.16` | `>=15.5.16` |
| next | moderate | [Next.js: Unauthenticated disclosure of internal Server Function endpoints](https://github.com/advisories/GHSA-955p-x3mx-jcvp) | `>=13.0.0 <15.5.21` | `>=15.5.21` |
| next | moderate | [Next.js self-hosted applications vulnerable to DoS via Image Optimizer remotePatterns configuration](https://github.com/advisories/GHSA-9g9p-9gw9-jx7f) | `>=10.0.0 <15.5.10` | `>=15.5.10` |
| next | high | [Next.js vulnerable to server-side request forgery in applications using WebSocket upgrades](https://github.com/advisories/GHSA-c4j6-fc7j-m34r) | `>=13.4.13 <15.5.16` | `>=15.5.16` |
| next | moderate | [Next.js vulnerable to cross-site scripting in App Router applications using CSP nonces](https://github.com/advisories/GHSA-ffhc-5mcf-pf4q) | `>=13.4.0 <15.5.16` | `>=15.5.16` |
| next | moderate | [Next.js: HTTP request smuggling in rewrites](https://github.com/advisories/GHSA-ggv3-7p47-pfv8) | `>=9.5.0 <15.5.13` | `>=15.5.13` |
| next | moderate | [Next.js has cross-site scripting in beforeInteractive scripts with untrusted input](https://github.com/advisories/GHSA-gx5p-jg67-6x7h) | `>=13.0.0 <15.5.16` | `>=15.5.16` |
| next | high | [Next.js HTTP request deserialization can lead to DoS when using insecure React Server Components](https://github.com/advisories/GHSA-h25m-26qc-wcjf) | `>=13.0.0 <15.0.8` | `>=15.0.8` |
| next | moderate | [Next.js has a Denial of Service in the Image Optimization API](https://github.com/advisories/GHSA-h64f-5h5j-jqjh) | `>=10.0.0 <15.5.16` | `>=15.5.16` |
| next | high | [Next.js: Denial of Service in App Router using Server Actions](https://github.com/advisories/GHSA-m99w-x7hq-7vfj) | `>=13.0.0 <15.5.21` | `>=15.5.21` |
| next | critical | [Next.js: Unauthenticated Remote Code Execution on windows-hosted servers](https://github.com/advisories/GHSA-p293-qw3h-jr36) | `>=13.4.0 <15.5.24` | `>=15.5.24` |
| next | high | [Next.js: Denial of Service in App Router using Server Actions](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) | `>=13.0.0 <=15.5.27` | `>=15.5.28` |
| next | high | [Next.js: Server-Side Request Forgery in rewrites via attacker-controlled destination hostname](https://github.com/advisories/GHSA-p9j2-gv94-2wf4) | `>=12.0.0 <15.5.21` | `>=15.5.21` |
| next | moderate | [Next.js: Cross-client response injection and disclosure in self-hosted Next.js applications forwarding fetched responses](https://github.com/advisories/GHSA-pc58-hwjq-p385) | `<=15.5.28` | `>=15.5.29` |
| next | high | [Next.js has a Denial of Service with Server Components](https://github.com/advisories/GHSA-q4gf-8mx6-v5v3) | `>=13.0.0 <15.5.15` | `>=15.5.15` |
| next | low | [Next.js vulnerable to cache poisoning via collisions in React Server Component cache-busting](https://github.com/advisories/GHSA-vfv6-92ff-j949) | `>=13.4.6 <15.5.16` | `>=15.5.16` |
| next | moderate | [Next.js vulnerable to cache poisoning in React Server Component responses](https://github.com/advisories/GHSA-wfc6-r584-vfw7) | `>=14.2.0 <15.5.16` | `>=15.5.16` |
| quill | moderate | [Cross-site Scripting in quill](https://github.com/advisories/GHSA-4943-9vgg-gr5r) | `<=1.3.7` | `<0.0.0` |
| tar | high | [node-tar UnpackSync never completes sync-stream extraction after any failing entry (PEND/UNPEND imbalance)](https://github.com/advisories/GHSA-25mm-r35j-6hgm) | `>=7.5.22 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5)](https://github.com/advisories/GHSA-3wwj-8j6r-q339) | `>=7.5.5 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) | `>=7.5.5 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Nested symlink target can escape node-tar extraction root](https://github.com/advisories/GHSA-6wwr-g865-f46r) | `>=7.5.22 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar crashes the process with an uncaught exception on a 4-byte zstd magic header when the Node runtime lacks native zstd](https://github.com/advisories/GHSA-72fp-85cc-g945) | `>=7.5.22 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping](https://github.com/advisories/GHSA-7c32-79xj-j3jp) | `<8.0.2` | `>=8.0.2` |
| tar | high | [node-tar async extraction deadlocks permanently when an entry's linkpath is a hierarchical relative of its own path](https://github.com/advisories/GHSA-98v3-7xjr-fg83) | `>=7.5.22 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound](https://github.com/advisories/GHSA-9hmx-4f52-v64x) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) | `>=7.5.5 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check)](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows)](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) | `<8.0.0` | `>=8.0.0` |
| tar | moderate | [node-tar: ReadEntry pending PAX size reapplication permits metadata-body file smuggling ](https://github.com/advisories/GHSA-p96f-8xj2-g85p) | `>=7.0.0 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) | `>=7.5.0 <8.0.0` | `>=8.0.0` |
| tar | high | [node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) | `<8.0.0` | `>=8.0.0` |
| tar | high | [node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill](https://github.com/advisories/GHSA-xm6h-2993-3ch9) | `<8.0.0` | `>=8.0.0` |
| uuid | moderate | [uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided](https://github.com/advisories/GHSA-w5hq-g745-h8pq) | `<11.1.1` | `>=11.1.1` |
| websocket-driver | high | [websocket-driver: Memory exhaustion triggered by buffering of zero-length fragmented frames](https://github.com/advisories/GHSA-7487-9gcw-9w8w) | `<0.8.1` | `>=0.8.1` |
| websocket-driver | high | [websocket-driver: Denial of service triggered by client sending a single pong frame](https://github.com/advisories/GHSA-9g4r-f5gq-qjrr) | `<0.8.0` | `>=0.8.0` |
| websocket-driver | high | [websocket-driver: Denial of service triggered by malformed Sec-WebSocket-Key1 header](https://github.com/advisories/GHSA-c4gv-fww2-jp3r) | `<0.8.0` | `>=0.8.0` |
| websocket-driver | high | [websocket-driver: Memory exhaustion triggered by small fragment frames holding long-lived references to TCP reads](https://github.com/advisories/GHSA-j7r2-xppq-m353) | `<0.8.2` | `>=0.8.2` |
| websocket-driver | critical | [websocket-driver: Message corruption and denial of service triggered by crafted client message](https://github.com/advisories/GHSA-v36f-rjg3-3v46) | `<0.8.0` | `>=0.8.0` |
| websocket-driver | high | [websocket-driver: Memory exhaustion triggered by buffering of data received after socket is closed](https://github.com/advisories/GHSA-v674-7268-hvqh) | `<0.8.1` | `>=0.8.1` |
