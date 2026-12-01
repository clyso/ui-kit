# Vendored files

## colors_and_type.css

**Never hand-edit.** Copied verbatim from the design system, which is the single source of
truth for these values.

|                |                                                                                    |
| -------------- | ---------------------------------------------------------------------------------- |
| Source         | Claude Design, project `the CLYSO design system` ("My Design System") |
| Path in source | `colors_and_type.css`                                                              |
| Copied on      | 2026-11-02                                                                         |
| SHA-256        | `12e0fb43582fcdf5c4d8b17a101e5d0aebaa73d0f600c8a2c513d83beb12f46e`                 |
| Tokens         | 209                                                                                |

Excluded from stylelint (`ignoreFiles`) and prettier (`.prettierignore`): our rules must not
apply to a file we do not own.

Its TTF `@font-face` blocks and the NeueMachina one are dropped on the way into the page and
into `dist` (`scripts/drop-unshipped-faces.mjs`), never edited out of this file: the kit ships
Noto as the woff2 subsets in `fonts.css`, no TTF, and no NeueMachina.

### Updating

1. Fetch the current `colors_and_type.css` from the design system.
2. Replace this file wholesale. No local edits.
3. Recompute the hash with `yarn tokens:hash` and put it in the table above.
4. `yarn tokens:check` must pass.
5. Diff the vendored `@font-face` block against `src/tokens/fonts.css` — a face added or
   dropped upstream is silent otherwise, and `fonts.css` has to cover every one of them:

   ```bash
   diff <(grep -oE 'font-weight: [0-9 ]+' src/tokens/colors_and_type.css | sort -u) \
        <(grep -oE 'font-weight: [0-9 ]+' src/tokens/fonts.css | sort -u)
   ```

If a value is wrong, it gets fixed **in the design system**, through its `rfcs/` process —
not here.

## fonts/

### Noto Sans — `--font-sans`, `--font-display` fallback, `--font-marketing`

The text face for the whole system as of 2026-09. Replaced Poppins (product/docs) and
Source Sans 3 (marketing), both removed.

**Shipped as woff2 subsets, not as the TTFs the vendored CSS names.** The design system
declares seven static TTFs at ~600 KB each — 4.2 MB, which was most of the npm package.
`src/tokens/fonts.css` (ours, not vendored) re-declares the same family, weights and styles
against woff2 files from `@fontsource/noto-sans`, and is imported after the vendored file so
it wins the cascade. 740 KB for the whole font directory instead of 4.5 MB.

|         |                                                  |
| ------- | ------------------------------------------------ |
| Source  | `@fontsource/noto-sans` 5.3.0                    |
| Subsets | latin, latin-ext                                 |
| Weights | 200, 400, 600, 700, 900 normal · 400, 700 italic |
| Licence | SIL OFL 1.1 — `NotoSans-OFL.txt`                 |

Two things to keep true, or fonts silently fall back:

- **The weight ranges in `fonts.css` must mirror the vendored ones exactly** (`100 200`,
  `300 400`, `500 600`, `700 800`, `900`, italic `300 600` / `700 900`). Narrow one, and a
  request landing in the gap resolves to the vendored TTF declaration for a file that is not
  shipped.
- **`fonts.css` must stay imported after `colors_and_type.css`** in `src/styles/index.css`.

**No Light or Medium upright exists in this set**, which is why the ranges are two steps wide:
`font-weight: 300` resolves to Regular and **`500` resolves to SemiBold** rather than being
synthesised. Worth knowing before picking a weight — 500 is not a medium here.

Cyrillic, Greek, Vietnamese and Devanagari subsets are in the same package and deliberately not
shipped. Add one when a product needs it.

The right fix is upstream: if the design system shipped woff2 itself, `fonts.css` would be
deleted and the vendored declarations would describe reality again.

### JetBrains Mono — `--font-mono`

Reserved for literal machine text: code, terminal output, config, keys, IDs. Not a design
face — labels, eyebrows, table headers and pills are Noto Sans.

|         |                                                                              |
| ------- | ---------------------------------------------------------------------------- |
| Source  | https://github.com/JetBrains/JetBrainsMono, release `v2.304`                 |
| Taken   | `fonts/variable/JetBrainsMono[wght].ttf`, converted to woff2 via `fontTools` |
| Axis    | `wght` 100-800, matching the vendored CSS                                    |
| SHA-256 | `ba5517f50493bd61cf1a976f6b978c6e3e3d0652168e9a5a932fb0c4cc515e54`           |
| Licence | SIL OFL 1.1 — `JetBrainsMono-OFL.txt`                                        |

### NeueMachina — `--font-display`

Not shipped. PP Neue Machina, by Pangram Pangram, is a paid font: its licence does not let the
file be given away, so it is in neither the repository nor the package. The kit only names it
(`--font-display: "NeueMachina", "Noto Sans", …`); an app with a licence puts the woff2 among
its own assets and declares the face (`docs/theming.md`, "The heading font"). Elsewhere headings
are in Noto Sans. The vendored `@font-face` that points at `./fonts/NeueMachina.woff2` is dropped
on the way in, so no page asks for a file that is not there. The design system is asked to move
that face out of the shared file. v1's package (`@clyso/clyso-ui-kit`) still carries the file.

### Weight

The Noto Sans faces are TTF, ~600 KB each, 4.2 MB for the seven. That is most of the package.
The design system ships TTF and the vendored CSS names `.ttf`, so converting to woff2 here
would mean editing a file we do not own. Raise it upstream instead: woff2 would cut this to
roughly a third.

## ../icons/icons.svg

The design system's icon sprite of record, `assets/icons.svg`, copied 2026-11-02:
82 symbols on a 24-unit grid. Copied as is except the leading `<metadata>` block
(a C2PA content credential, about 8 KB of base64 that no consumer reads), which
is dropped.

`yarn icons:generate` turns each `<symbol id="ico-…">` into an entry of
`src/icons/icons.ts`, which `CIcon` draws inline; `yarn lint` fails while that
file is stale. To update: replace the symbols with the design system's, then
regenerate. A wrong icon is fixed in the design system, not here.

## density.css — not vendored

The design system has no standalone file for the `--d-*` tokens: `preview/_density.js` only
toggles the attribute. Since 2026-10-05 the three modes and the `--d-*` values are documented
in the Density section of `preview/spacing.html` (`density.html` was merged into it), and are
used inline in `preview/_lib.css`. `density.css` is this library's transcription of that
table, and the one token file that is edited by hand.

## scrollbar.css — not vendored

The design system's one scrollbar rule (its `_lib.css` SCROLLBAR block), as kit CSS: thin, a transparent track, the thumb in `--scrollbar-fg` from components.css, square and yellow in HC. Global on purpose: every scroll area of the app gets it, not only the kit's.

## components.css — not vendored

Our own layer. Component tokens (`--btn-*`, `--inp-*`, `--fld-*`) derived from the semantic
tokens above.
