# @clyso/ui-kit v2

Vue 3 + TypeScript component library implementing the CLYSO design system.
Peer dependency: Vue 3.5 or newer. Nothing else.

Not published yet.

```bash
yarn add @clyso/ui-kit
```

```ts
import '@clyso/ui-kit/styles';
import { CButton, CConfigProvider } from '@clyso/ui-kit';
```

## Documentation

- [Getting started](docs/getting-started.md): install, set up, first component
- [The app shell](docs/app-shell.md): `CConfigProvider`, `CLayout` and the bars every console is built in
- [Building a page](docs/pages.md): list, detail, form and dashboard pages, and the rules every page follows
- [Themes and density](docs/theming.md): switching them, styling your own markup with tokens
- [Icons](docs/icons.md): the set, and adding your application's own icons
- [`COMPONENTS.md`](COMPONENTS.md): every component's props, events and slots, and every icon name. Generated from the sources.

The same guides, with every component shown live in all themes and densities,
are in the playground: `yarn dev`.

### For an AI assistant building an app with the kit

Read, in this order: `docs/app-shell.md` (build the frame once, in `App.vue`),
`docs/pages.md` (pick the recipe that matches the page), then `COMPONENTS.md`
for the exact props, events, slots and icon names. Compose kit components
only; never restyle them, never hand-build a top bar, menu, toast container or
theme switch. The guides and `COMPONENTS.md` ship in the package, under
`node_modules/@clyso/ui-kit/`.

## Development

```bash
yarn          # install
yarn dev      # playground: guides and every component
yarn lint     # eslint, oxlint, stylelint, prettier, generated files up to date
yarn test
yarn build
```

`DEVELOPMENT.md` holds the pipeline for a component and its definition of done.
