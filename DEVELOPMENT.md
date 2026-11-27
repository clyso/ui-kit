# Development

The one document for working on this library.

| File                     | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEVELOPMENT.md`         | this — pipeline, rules, status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `README.md`              | the front page: what the package is, links to the guides                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `docs/*.md`              | guides for the consumer, on what spans the whole kit: getting started, themes and density, icons. How one component behaves goes on its own playground page, not here. Also shown in the playground under Guides; a new guide is added to `ORDER` in `dev/guides.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `COMPONENTS.md`          | generated from JSDoc by `yarn docs:components`. Never edited by hand                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `CLAUDE.md`              | rules for the agent, loaded automatically                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `src/tokens/VENDORED.md` | how the vendored token files are updated                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `dev/`                   | the playground: `yarn dev`, built from the kit itself — `CLayout`, `CHeader` (search ⌘K → `CCommandPalette`, `CThemePicker`, `CDensityPicker`; on a phone they go to the header's sheet), `CSidebar` that does not fold (names without the `C`, words apart: "Input Number"; a dot at the end of a row not reviewed yet, the components not built yet greyed out), `CAnchor` beside each page. Addresses are paths, `/CButton`, `/guide/icons`, and the hash is the section's: `/CButton#sizes` (`dev/router.ts`, 2026-11-23; it was `#/CButton`). The dev server answers every path with `index.html`; a host serving the built playground must do the same (an SPA fallback), or a reload of `/CButton` is a 404. One page per component, every page the same: the name and its code name, Playground (props in a `CAccordion` under it; a frame for a whole-screen component), examples, API (on `CDataTable`), the API of its parts |

Design system: Claude Design project `the CLYSO design system`
("My Design System"). It is the source of truth for every value. Start at
`preview/library.html`, the index. Specs are the component pages in its
Components group; real values are in `preview/_lib.css` and
`colors_and_type.css`. Every design-system change since the fork (base v0.4.3)
is logged in `preview/divergence.html`. Read that log to see what changed since
the last vendoring.

---

## 1. Pipeline for one component

1. **Spec.** Read the component in the design system: its section on the
   component page (the `cmp-head` description and the `cmp-cases` list are the
   behaviour spec), `preview/_lib.css` for the values, and its rows in
   `preview/divergence.html` for recent decisions. Each component lives on
   exactly one page; other pages only reuse it. Check what it is composed of
   (a select uses the input's box, the command palette is input + menu) and
   build those parts first.
2. **Tokens.** Anything that differs per theme goes to `src/tokens/components.css`
   as `--<abbr>-*`, derived from semantic tokens. The component itself never
   names a theme.
3. **Implement.** `src/components/CX/CX.vue` — `<script setup lang="ts">`,
   `defineProps` + `withDefaults`, JSDoc on **every** prop.
4. **Export.** `src/components/index.ts`, plus `composables/index.ts` and
   `types/index.ts` if the component adds either.
5. **Demo.** `dev/demos/<c-name>.ts` with the examples, registered in
   `dev/registry.ts`. Then `yarn dev` and check by eye: 3 themes × 3 densities,
   360px wide, 200% font size, Tab for focus.
   `?theme=dark&density=compact` opens a given state directly.
   Draw its card for the overview page (`#/overview`): a 160 × 96 scheme in
   `dev/overview/art.ts`, shapes and classes only, never colours.
6. **Test.** `src/components/CX/__tests__/CX.spec.ts` — roles, attributes,
   keyboard, announced state. jsdom computes no CSS: never assert a colour or a
   size.
7. **Docs.** `yarn docs:components` — writes `COMPONENTS.md` and `dev/api.json`,
   which is what gives the playground its prop controls. `yarn lint` fails while
   either is stale, and nothing regenerates them for you.
8. **Status.** Mark the row in §5. Put any question the design system has to
   answer in §6 — not in a code comment.
9. **Verify.** `yarn lint && yarn lint:types && yarn test && yarn build && yarn tokens:check`
10. **Commit.** `git commit -s -m "feat: add CX"`.

## 2. Definition of done

**Tokens**

- Every value is `var(--…)`. No literal colours, no literal sizes.
- The component reads component tokens (`--btn-*`) and the density scale
  (`--d-*`). Never semantic (`--fg-1`), never primitives (`--clyso-*`).
- One rule per variant. A theme name in a component's CSS means the value
  belongs in `components.css`.

**Themes and density**

- Correct in `light`, `dark`, `hc` × `compact`, `cozy`, `comfortable`.
- In `hc` every semantic colour collapses to one yellow, so anything told apart
  by colour also needs a glyph, a shape or a border — as a real element, not CSS
  `content` (it does not render under forced colours and is not translated).

**Accessibility**

- `focus-visible` ring, never removed. Enter and Space activate; arrow keys
  where the pattern calls for them.
- Anything without visible text carries an accessible name. Nothing that shows
  text gets an `aria-label` (WCAG 2.5.3).
- State is announced, not only drawn: `aria-busy`, `aria-disabled`,
  `aria-invalid`, `aria-expanded`, `aria-checked`.
- Decorative content is `aria-hidden`.
- `prefers-reduced-motion` and `forced-colors: active` honoured.

**Responsiveness**

- Usable at 360px and at 200% font size.
- Container queries, not viewport media queries: a component does not know
  where it will be placed.

**Public API**

- Props are union types, not strings.
- No prop the design system does not describe.
- A third-party implementation used inside never leaks its props outward. That
  trap is why v2 exists.

**Done also means**

- A test exists, `COMPONENTS.md` is regenerated, the row in §5 is marked.

## 3. What a component is

The design system's `preview/*.html` shows how something **looks**. It is a
drawing, not an implementation: flat markup, no API, no states beyond the ones
on display. A component here is the real thing — a wrapper that owns its
structure, slots for icons and affixes on either side, states the preview never
draws, keyboard behaviour, and an accessible name it cannot be used without.
Copying the preview's markup produces something that looks right and is useless.

The design system will also keep changing (the button has no `active` state, the
spinner is a guess). Take the values from it, not the API.

## 4. Rules with no linter behind them

- **Token layers.** Primitives (`--clyso-lime`) → semantic (`--fg-1`,
  `--primary`, `--d-*`) → component (`--btn-primary-bg`, in
  `src/tokens/components.css`, the only file where a theme name appears).
  Components read the third layer and `--d-*`.
- **`src/tokens/colors_and_type.css` is vendored.** Never edit it; replace it
  wholesale and update the hash. `yarn tokens:check` fails otherwise. A wrong
  value is fixed in the design system, not here.
- **English only** — code, comments, docs, dev-page labels, script output,
  commit messages. The language of the conversation does not change this.
- **Conventional Commits, `Signed-off-by`** (`git commit -s`).

## 7. Pitfalls

Facts that cost time once and are not visible in the code.

- **A floating part teleports with `useOverlayTarget()`, never to `body` directly.** A `CModal` (and the palette) is a `showModal()` dialog in the top layer with the page inert: a list or a tooltip sent to the body is drawn under it and cannot be clicked. The dialogs and `CPopover` provide their own element as the target, so a select's list opened in a popover is inside its panel and picking from it does not count as a click outside. Use `<Teleport :to="overlayTarget" defer>`.
- **A dialog handles Esc on `keydown`, not only on `cancel`.** Chrome lets a page refuse the `cancel` once; a second Esc closes the dialog anyway. Prevent the keydown, and follow the native `close` event.
- `yarn lint` does not emit declarations; `yarn build` does, and fails with TS4025 ("`__VLS_export` … private name `Props`") on a generic component with a named `Props` interface, or on a component with a plain `<script>` beside `<script setup>`. Give a generic component its props inline (`defineProps<{ … }>()`), and keep module-level state in a `.ts` file next to the component. Run `yarn build` before reporting a component done.
- **A container query never matches the element that declares
  `container-type`.** It resolves against the nearest _ancestor_ container.
  An element that sets both on itself never gets its columns — the container
  has to move to a wrapper. Verified in Chrome.
- **`useId()` counts per app instance.** Two apps on one page produce colliding
  ids and a `<label for>` pointing at the wrong input. Consumers set
  `app.config.idPrefix`.
- **`:has(… :focus-visible)`, not `:focus-within`** — the latter also fires on a
  mouse click.
- **`inheritAttrs: false`** where a component draws a wrapper around the real
  control, so a stray `autocomplete` lands on the control.
- **The blanket `prefers-reduced-motion` rule in `density.css` freezes
  animations mid-frame.** Anything animated needs a deliberate static state —
  `CButton` closes its spinner ring instead of leaving a broken arc.
- **Fonts are woff2, never TTF.** The design system ships seven Noto TTFs
  (4.2 MB) that the kit does not; `src/tokens/fonts.css` declares the same faces
  as woff2 subsets and must stay imported _after_ `colors_and_type.css`, with
  weight ranges that mirror the vendored ones. The vendored TTF `@font-face`
  blocks are dropped on the way in (`scripts/drop-ttf-faces.mjs`: a PostCSS
  plugin for the dev server and the build, and `copy-assets` for `dist`); the
  vendored file itself stays verbatim. Left in, a character outside the woff2
  subsets (`↵`, `⌘`) asked for a TTF the server does not have.
- **That Noto set has no Light or Medium upright**: `300` resolves to Regular,
  `500` to SemiBold.
- **TypeScript is capped at 6.0.3.** `typescript-eslint` requires `<6.1`, and
  Yarn's compat patch cannot find `lib/_tsc.js` in the TS 7 Go rewrite.
- **`eslint-plugin-import` is out, `eslint-plugin-import-x` is in** — the
  original declares `eslint ^9` and breaks on ESLint 10.
- **`eslint-plugin-oxlint@1` returns an array** from
  `configs['flat/recommended']`; spread it or ESLint dies with
  `TypeError: Unexpected array`.
- **`vue/component-tags-order` is `vue/block-order`** in `eslint-plugin-vue@10`.
- **TS 6 dropped `baseUrl`** and needs an explicit `rootDir` for declaration
  output, or types land in `dist/types/src/` and miss the path in `exports`.
- **Vite 8 wants `import.meta.dirname`**, not `__dirname`.
- **The package is built one file per module** (`dist/es/`), each component
  importing its own CSS, and `sideEffects` in `package.json` names only the
  CSS. An app drops any module it uses nothing from, so nothing may work
  by being imported: no registration, listener or setting done at the top
  of a module that no one calls.
- **`stylelint-config-recommended-vue@2` pulls the SCSS config** as a peer —
  plain `stylelint-config-recommended` plus `postcss-html` via `overrides`.
- **Renaming the package** needs `yarn install`, or every script fails with
  `Package for @clyso/ui-kit@workspace:. not found`.
- **Vue puts the scope attribute on a child component's root element**, so
  `:deep()` is unnecessary to reach it.
- **Slot content is sized by the component that receives it.** An icon from the
  24-grid sprite carries `width="24"`; without a `:deep(svg)` rule it renders at
  24px inside a 14px slot and pushes the label out.
- **The dev server can serve a stale module after an edit here.** If a change
  does not show up in the playground, restart `yarn dev` before believing the
  screen.
