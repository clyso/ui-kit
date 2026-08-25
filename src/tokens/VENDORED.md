# Vendored files

## colors_and_type.css

**Never hand-edit.** Copied verbatim from the design system, which is the single source of
truth for these values.

|                       |                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| Source                | Claude Design, project `the CLYSO design system` ("Test CLYSO Design System")                   |
| Path in source        | `colors_and_type.css`                                                                                        |
| Copied on             | 2026-08-25                                                                                                   |
| Design system version | v0.5.1 (per its `GOVERNANCE.md`)                                                                             |
| SHA-256               | `174c22603e076969b62e7b9064f9d4168de24fa0ce161d5677e2b3969d0d53e2`                                           |
| Tokens                | 185, cross-checked against the token list in the design system's `_adherence.oxlintrc.json` — no differences |

Excluded from stylelint (`ignoreFiles`) and prettier (`.prettierignore`): our rules must not
apply to a file we do not own. Left in, they demand rewriting it (`#fff` vs `#ffffff`,
multiple declarations per line, and so on).

### Updating

1. Fetch the current `colors_and_type.css` from the design system.
2. Replace this file wholesale. No local edits.
3. Recompute the hash with `yarn tokens:hash` and put it in the table above.
4. `yarn tokens:check` must pass.

If a value is wrong, it gets fixed **in the design system**, through its `rfcs/` process —
not here.

## fonts/

Poppins (5 weights) and NeueMachina came from v1 (`src/assets/fonts`); those files are the
same ones the design system ships.

The design system also ships the two variable fonts below, but as binaries that cannot be
pulled out through Claude Design. Both were rebuilt from their upstream releases instead.

### JetBrains Mono — `--font-mono`

|             |                                                                     |
| ----------- | ------------------------------------------------------------------- |
| Source      | https://github.com/JetBrains/JetBrainsMono, release `v2.304`        |
| Taken       | `fonts/variable/JetBrainsMono[wght].ttf` (296 KB)                   |
| Conversion  | TTF -> woff2 via `fontTools` (`flavor = 'woff2'`), 111 KB           |
| Axis        | `wght` 100-800, matching `font-weight: 100 800` in the vendored CSS |
| Family name | `JetBrains Mono`, matching `--font-mono`                            |
| SHA-256     | `ba5517f50493bd61cf1a976f6b978c6e3e3d0652168e9a5a932fb0c4cc515e54`  |
| Licence     | SIL OFL 1.1 — `JetBrainsMono-OFL.txt` alongside the font            |

### Source Sans 3 — `--font-marketing`

|            |                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| Source     | https://github.com/adobe-fonts/source-sans, release `3.052R`, archive `VF-source-sans-3.052R.zip`     |
| Taken      | `VF/SourceSans3VF-Upright.ttf` (631 KB)                                                               |
| Conversion | TTF -> woff2 via `fontTools`, 166 KB                                                                  |
| Axis       | `wght` 200-900, matching `font-weight: 200 900` in the vendored CSS                                   |
| SHA-256    | `79f4279f7d6b3683c7a7f5ced85fb8159c69a0044cf20d890c9426288a3322db`                                    |
| Licence    | SIL OFL 1.1 — `SourceSans3-OFL.txt` (absent from the release archive, taken from the repository root) |

The font's internal family name is `SourceSans3VF` while the vendored CSS declares
`font-family: "Source Sans 3"`. That is fine and not a bug: in `@font-face` the family name
is a label set by the declaration, not something read out of the file. No renaming needed.

Italics were not taken for either font — the design system does not declare them.

### Still missing

- `NotoSansArabic.ttf` — present in the design system, but the vendored CSS does not declare
  it. Needed once RTL comes up.

Every font the vendored CSS _does_ declare is present; `yarn build` copies the whole
`fonts/` directory, so adding one is a drop-in.

## density.css — not vendored

The design system has no standalone file for the `--d-*` tokens: `preview/_density.js` only
toggles the attribute, and the values live as prose in `design_handoff_vue_library/README.md`
and inline in `preview/_lib.css`. `density.css` is this library's transcription of that
table, and the one token file that is edited by hand.
