# Bundled application fonts

Both application layouts use these shared, unmodified Latin WOFF2 files with `next/font/local`. Downloads happen only when deliberately updating these assets, never during installation or builds.

The official Google Fonts CSS endpoint used to select the normal-style Latin subsets was:

<https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Abel&family=Italianno&display=swap>

| Local file | Official binary source | SHA-256 |
| --- | --- | --- |
| `inter-latin.woff2` | <https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2> | `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62` |
| `abel-latin-400.woff2` | <https://fonts.gstatic.com/s/abel/v18/MwQ5bhbm2POE2V9BPQ.woff2> | `8bea498aed7cc1366e8b966e467b98219c803107d728eab8a6c4c9b045def699` |
| `italianno-latin-400.woff2` | <https://fonts.gstatic.com/s/italianno/v18/dg4n_p3sv6gCJkwzT6RXiJwo.woff2> | `518325fe367d195cd5e8e120a219f5d83440eddd4c9b6be9321a8c44f7450a9b` |

Google Fonts returns the same Inter variable binary for both requested weights. Each layout registers it at 400 and 700 without duplicating the asset. Abel and Italianno are registered at 400. All use normal style, `display: swap`, and the existing CSS variables; Next.js preloads and emits the local assets.

The CSS service labels these files with the Latin coverage range:

```text
U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA,
U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122,
U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD
```

Each font retains its upstream copyright and SIL Open Font License 1.1 notice in `../../licenses/{Inter,Abel,Italianno}-OFL-1.1.txt`. Those notices were copied verbatim from `ofl/{inter,abel,italianno}/OFL.txt` at Google Fonts revision [`659809eda7ec80537c26fcc286990c183a71dab0`](https://github.com/google/fonts/tree/659809eda7ec80537c26fcc286990c183a71dab0/ofl).


## Copyright and license notices

| Font | Upstream copyright | License notice |
| --- | --- | --- |
| [Inter](https://github.com/google/fonts/tree/main/ofl/inter) | Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) | [SIL Open Font License 1.1](../../licenses/Inter-OFL-1.1.txt) |
| [Abel](https://github.com/google/fonts/tree/main/ofl/abel) | Copyright (c) 2011, Matthew Desmond; Reserved Font Name Abel | [SIL Open Font License 1.1](../../licenses/Abel-OFL-1.1.txt) |
| [Italianno](https://github.com/google/fonts/tree/main/ofl/italianno) | Copyright 2009 The Italianno Project Authors (https://github.com/googlefonts/italianno) | [SIL Open Font License 1.1](../../licenses/Italianno-OFL-1.1.txt) |
