# Contributing to @clyso/ui-kit v2

The design system is the source of truth for how anything looks. If a value
looks wrong, it gets fixed there — through its `rfcs/` process — not here.

## Definition of done for a component

A component is finished when all of this is true. Not "mostly true".

**Tokens**

- Every value comes from `var(--…)`. No literal colours, no literal sizes.
- The component reads only component-level tokens (`--btn-*`, declared in
  `src/tokens/components.css`) and the density scale (`--d-*`). It never reads
  semantic tokens (`--fg-1`, `--primary`) and never reads primitives
  (`--clyso-*`) — those are the layer above and the layer below.
- One rule per variant. No theme name appears in a component's own CSS; if a
  theme needs a different value, that belongs in `components.css`.

**Themes and density**

- Renders correctly in `light`, `dark` and `hc`.
- Renders correctly at `compact`, `cozy` and `comfortable`.
- In `hc`, colour is never the only signal. High contrast collapses every
  semantic colour to one yellow, so anything distinguished by colour needs a
  shape, a glyph or a border as well — and it has to be a real element, not CSS
  `content`, which does not render under forced colours and is not translated.

**Keyboard and assistive technology**

- Focus is visible via `focus-visible` and the ring is never removed.
- Enter and Space activate; arrow keys work where the pattern calls for them.
- An icon with no visible text has an accessible name.
- `prefers-reduced-motion` and `forced-colors` are honoured.

**Responsiveness**

- Checked at 360px wide and at 200% font size.
- Reacts to the space it is given, not to the size of the window. Container
  queries, not viewport media queries — a component does not know where it will
  be placed.

**Public API**

- Props are union types, not strings.
- No prop exists that the design system does not describe. States the system
  does not have should be impossible to express.
- If the implementation borrows a third-party component internally, its props
  do not leak outward. Otherwise that library's version becomes our public API.

**Tests**

- Render plus the main interaction, in `src/components/<Name>/__tests__/`.
- Note what tests cannot cover: jsdom does not compute CSS variables, so no
  snapshot will catch a wrong colour or a wrong height. Visual checking across
  themes needs a browser.

## Checks

```bash
yarn lint          # eslint + oxlint + stylelint + prettier
yarn lint:types    # vue-tsc
yarn test:unit --run
yarn build
yarn tokens:check  # the vendored token copy has not been edited
yarn dev           # by eye: three themes x three densities, narrow, Tab for focus
```

`src/tokens/colors_and_type.css` is vendored. Never edit it; replace it wholesale
from the design system and update the hash. See `src/tokens/VENDORED.md`.

Everything written into this repository is English — code, comments, docs, dev
page labels, script output.

Commits follow Conventional Commits, are scoped `v2`, and carry a
`Signed-off-by` trailer (`git commit -s`).
