<div align="center">
<br>
<h1>
  <a href="https://clyso.github.io/ui-kit/"><picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/clyso-logo-light.svg">
    <img src=".github/assets/clyso-logo-dark.svg" alt="CLYSO" width="220">
  </picture></a>
  <br>
  UI Kit
</h1>

<p>The Vue 3 component library of the CLYSO design system.</p>

<p>
  <a href="https://www.npmjs.com/package/@clyso/ui-kit"><img src="https://img.shields.io/npm/v/@clyso/ui-kit/alpha?label=npm&color=d7ff84&labelColor=1d2531" alt="npm version (alpha)"></a>
  <img src="https://img.shields.io/badge/Vue-3.5%2B-42b883?labelColor=1d2531" alt="Vue 3.5+">
  <img src="https://img.shields.io/badge/types-included-3178c6?labelColor=1d2531" alt="TypeScript types included">
  <a href="https://www.apache.org/licenses/LICENSE-2.0"><img src="https://img.shields.io/badge/license-Apache--2.0-blue?labelColor=1d2531" alt="License: Apache-2.0"></a>
</p>

<h3><a href="https://clyso.github.io/ui-kit/">Open the live demo →</a></h3>

<p>
  <a href="https://clyso.github.io/ui-kit/guide/getting-started">Getting started</a>
  ·
  <a href="https://clyso.github.io/ui-kit/overview">All components</a>
  ·
  <a href="https://clyso.github.io/ui-kit/guide/theming">Themes and density</a>
</p>

</div>

<p align="center">
  <a href="https://clyso.github.io/ui-kit/"><picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/console-dark.png">
    <img src=".github/assets/console-light.png" alt="A storage console built with the kit: a cluster's page with its numbers, its throughput over a day and its buckets" width="100%">
  </picture></a>
</p>

> [!NOTE]
> **Alpha.** Version 2 is published as pre-releases (`2.0.0-alpha.*`), and
> the API may change between them. Version 1 is
> [`@clyso/clyso-ui-kit`](https://www.npmjs.com/package/@clyso/clyso-ui-kit).

## Features

- **86 components** for storage consoles: tables, forms, charts, logs, a
  terminal, a command palette and the app shell.
- **Three themes and three densities**, switched at runtime.
- **Keyboard and screen-reader support** in every component.
- **No UI framework underneath**: the only peer dependency is Vue 3.5+.
- **Typed**, with every prop, event and slot documented.

## Install

```bash
npm install -E @clyso/ui-kit@alpha
```

While the kit is in alpha, pin the exact version (`-E`, no `^`).

## Requirements

- **Vue 3.5** or newer, the one peer dependency.
- **Browsers** from 2023 on: Chrome and Edge 117, Firefox 121, Safari 16.2.
  The kit draws with `:has()`, container queries, `color-mix()`, subgrid
  and `<dialog>` in the top layer, and does not fall back without them.
- **Server rendering** (Nuxt, Vite SSR): the kit renders on a server. Each
  component imports its own CSS, which Node does not load, so the server
  build takes the kit in rather than leaving it to Node, as with Vuetify:

  ```ts
  // vite.config.ts
  export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

  // nuxt.config.ts
  export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
  ```

  What only a browser can do waits for the page: the terminal loads xterm
  once it is mounted.
- **The stylesheet styles the page**, not only the components: the design
  system's text on `html` and `body`, headings, paragraphs and links, thin
  scrollbars, and less motion for those who ask for it. See
  [what it sets](docs/theming.md#what-the-stylesheet-sets-on-the-page).

## Usage

```ts
// main.ts
import '@clyso/ui-kit/styles.css';
```

```vue
<script setup lang="ts">
  import { CButton, CConfigProvider } from '@clyso/ui-kit';
</script>

<template>
  <CConfigProvider>
    <CButton variant="solid">Add cluster</CButton>
  </CConfigProvider>
</template>
```

`CConfigProvider` sets the theme and the density for everything inside it.

## Documentation

- **[Demo](https://clyso.github.io/ui-kit/overview)**: every component, every
  state, the code of every example.
- **Guides**: [getting started](https://clyso.github.io/ui-kit/guide/getting-started),
  [the app shell](https://clyso.github.io/ui-kit/guide/app-shell),
  [building a page](https://clyso.github.io/ui-kit/guide/pages),
  [themes and density](https://clyso.github.io/ui-kit/guide/theming),
  [typography](https://clyso.github.io/ui-kit/guide/typography),
  [icons](https://clyso.github.io/ui-kit/guide/icons),
  [API conventions](https://clyso.github.io/ui-kit/guide/api-conventions):
  one name for one idea in every component.
- **API reference**: `COMPONENTS.md` in the package, every prop, event, slot
  and icon name; the same, one file a component, in `docs/components/`.
- **For an assistant**: `llms.txt` in the package, the rules and the list of
  components with a line each, so it reads only the ones it uses.

Building with an AI assistant? Point it at
`node_modules/@clyso/ui-kit/llms.txt`: the rules, the guides
(`docs/app-shell.md` and `docs/pages.md` first) and the components, each in
a file of its own.

## Development

```bash
yarn                   # install (Yarn 4, Node 22)
yarn dev               # the demo, locally
yarn lint              # every lint and the types
yarn test              # unit tests
yarn build             # the library
yarn build:playground  # the demo
yarn test:e2e          # every demo page in a browser
```

See [`DEVELOPMENT.md`](DEVELOPMENT.md) and [`RELEASING.md`](RELEASING.md).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) © CLYSO GmbH
