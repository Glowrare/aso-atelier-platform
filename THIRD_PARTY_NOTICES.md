# Third-party notices

This document identifies the bundled third-party artwork and fonts listed below. Its licenses apply to those works only; this document does not grant an open-source license to the Aso Atelier workspace as a whole. Package dependencies retain their respective upstream licenses.

## Material Symbols

- Work: Google Material Symbols, `call-sharp`.
- Location: `apps/storefront/components/icons/Call.jsx`.
- Author and source: Google, https://github.com/google/material-design-icons; icon reference: https://icon-sets.iconify.design/material-symbols/call-sharp/.
- License: Apache License 2.0; complete upstream text: [MaterialSymbols-Apache-2.0.txt](licenses/MaterialSymbols-Apache-2.0.txt).
- Adaptation: SVG markup is wrapped as a React component with configurable dimensions and colour.

## IconPark

- Works: IconPark Solid `delete-five` and `success`.
- Locations: `apps/storefront/components/icons/Delete.jsx` and `apps/storefront/components/icons/Success.jsx`.
- Copyright 2019-present Bytedance Inc.
- Source: https://github.com/bytedance/IconPark; icon references: https://icon-sets.iconify.design/icon-park-solid/delete-five/ and https://icon-sets.iconify.design/icon-park-solid/success/.
- License: Apache License 2.0; complete upstream text and copyright notice: [IconPark-Apache-2.0.txt](licenses/IconPark-Apache-2.0.txt).
- Adaptation: SVG markup and mask identifiers are wrapped as React components with configurable dimensions and colour.

## Boxicons

- Works: regular `bx-chat`, `bx-cart`, `bx-search`, `bx-user`, `bx-heart`; solid `bxs-envelope`; brand `bxl-facebook-square`, `bxl-instagram`, `bxl-twitter`, `bxl-youtube`.
- Locations: `apps/storefront/components/icons/{Chat,EmptyCart,Mail}.jsx` and `apps/storefront/public/icons/boxicons/`.
- Copyright (c) 2015-2021 Aniket Suvarna.
- Source: https://github.com/box-icons/boxicons/tree/master/svg (regular, solid and logos collections).
- License: MIT; complete upstream copyright and permission notice: [Boxicons-MIT.txt](licenses/Boxicons-MIT.txt).
- Adaptations: SVG markup is wrapped as React components or standalone SVG files. Dimensions, colours and brand backgrounds were adapted to the application; an original cross was added to the empty-cart illustration. Original Boxicons path geometry is retained.

## EmojiOne artwork

- Work: EmojiOne `shopping-bags` artwork, maintained in the EmojiTwo collection.
- Location: `apps/storefront/components/icons/ShoppingBags.jsx`.
- Credit: Emoji One; source: https://github.com/EmojiTwo/emojitwo; icon reference: https://icon-sets.iconify.design/emojione/shopping-bags/.
- License: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), with [legal terms](https://creativecommons.org/licenses/by/4.0/legalcode).
- Upstream artwork license statement: [EmojiOne-LICENSE.md](licenses/EmojiOne-LICENSE.md).
- Adaptation: the SVG artwork is embedded in a React component; SVG attribute syntax and component dimensions were adapted. The existing artwork and colours are retained.

## Project imagery and typography

The neutral `apps/storefront/public/images/product-placeholder.svg` is an original project asset made from simple SVG geometry and system-font text. It incorporates no third-party artwork or embedded font and is intended for distribution with the platform.

Runtime catalog validation uses Valibot 1.6.0 ([source](https://github.com/fabian-hiller/valibot), MIT). Product rich-text sanitization uses sanitize-html 2.18.2 ([source](https://github.com/apostrophecms/apostrophe/tree/main/packages/sanitize-html), MIT). Their upstream license notices are distributed with the installed packages; this does not change the repository-wide licensing policy.

The project owner created the AI-generated Aso Atelier imagery for this project and has authorized its retention and publication. This statement does not assign that provenance or a third-party license to other inherited assets.

Both applications bundle the following Latin WOFF2 fonts in `assets/fonts/` and load them through `next/font/local`. One shared copy of each binary serves both applications; the Inter variable binary supplies the existing 400 and 700 weights, and Abel and Italianno each use weight 400. The existing `--font-inter`, `--font-abel` and `--font-italianno` CSS variables are retained. Production builds do not download fonts.

| Font | Upstream copyright | License notice |
| --- | --- | --- |
| [Inter](https://github.com/google/fonts/tree/main/ofl/inter) | Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) | [SIL Open Font License 1.1](licenses/Inter-OFL-1.1.txt) |
| [Abel](https://github.com/google/fonts/tree/main/ofl/abel) | Copyright (c) 2011, Matthew Desmond; Reserved Font Name Abel | [SIL Open Font License 1.1](licenses/Abel-OFL-1.1.txt) |
| [Italianno](https://github.com/google/fonts/tree/main/ofl/italianno) | Copyright 2009 The Italianno Project Authors (https://github.com/googlefonts/italianno) | [SIL Open Font License 1.1](licenses/Italianno-OFL-1.1.txt) |

The binaries are unmodified web subsets obtained from the official Google Fonts service. Exact download URLs, upstream notice revision and SHA-256 checksums are recorded in [the font provenance](assets/fonts/README.md). No Geist font binaries are bundled in this source repository. Build output and installed dependencies are excluded from Git.
