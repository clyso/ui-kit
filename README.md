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
- [Themes and density](docs/theming.md): switching them, styling your own markup with tokens
- [Icons](docs/icons.md): the set, and adding your application's own icons
- [`COMPONENTS.md`](COMPONENTS.md): every component's props, events and slots, and every icon name. Generated from the sources.

The same guides, with every component shown live in all themes and densities,
are in the playground: `yarn dev`.

## Development

```bash
yarn          # install
yarn dev      # playground: guides and every component
yarn lint     # eslint, oxlint, stylelint, prettier, generated files up to date
yarn test
yarn build
```

`DEVELOPMENT.md` holds the pipeline for a component and its definition of done.
