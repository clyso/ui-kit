<div align="center">
<br>
<h1>
  <a href="https://clyso.github.io/ui-kit/"><img src=".github/assets/clyso-logo.svg" alt="CLYSO" width="220"></a>
  <br>
  UI Kit
</h1>

<p>The Vue 3 component library of the CLYSO design system.</p>

<p>
  <a href="https://www.npmjs.com/package/@clyso/ui-kit"><img src="https://img.shields.io/npm/v/@clyso/ui-kit/alpha?label=npm&color=d7ff84&labelColor=1d2531" alt="npm version (alpha)"></a>
  <img src="https://img.shields.io/badge/Vue-3.5.3%2B-42b883?labelColor=1d2531" alt="Vue 3.5.3+">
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

> [!NOTE]
> **Alpha.** Version 2 is published as pre-releases (`2.0.0-alpha.*`), and
> the API may change between them. Version 1 is
> [`@clyso/clyso-ui-kit`](https://www.npmjs.com/package/@clyso/clyso-ui-kit).

## Features

- **86 components** for storage consoles: tables, forms, charts, logs, a
  terminal, a command palette and the app shell.
- **Three themes and three densities**, switched at runtime.
- **Keyboard and screen-reader support** in every component.
- **No UI framework underneath**: the only peer dependency is Vue 3.5.3+.
- **Typed**, with every prop, event and slot documented.

## Install

```bash
npm install -E @clyso/ui-kit@alpha
```

While the kit is in alpha, pin the exact version (`-E`, no `^`).

## Requirements

- **Vue 3.5.3** or newer.
- **Browsers** from 2023 on: Chrome and Edge 117, Firefox 121, Safari 16.2.
- **TypeScript** with `"moduleResolution": "bundler"` (the default of Vite
  and Nuxt projects): the kit's types import without file extensions, which
  `node16` and `nodenext` do not resolve.

Server rendering takes one setting:
[Getting started](docs/getting-started.md#server-rendering). What the
stylesheet sets on the page:
[Themes and density](docs/theming.md#what-the-stylesheet-sets-on-the-page).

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

[The demo and the guides](https://clyso.github.io/ui-kit/): every component
in every state with its code, and how to build a console with them.

In the package, `COMPONENTS.md` lists every prop, event and slot, and
`llms.txt` points an assistant at the file of each component it uses.

## Contributing

```bash
yarn                   # install (Yarn 4, Node 22)
yarn dev               # the demo, locally
yarn lint              # every lint and the types
yarn test              # unit tests
yarn build             # the library
yarn build:playground  # the demo
yarn test:e2e          # the built demo in Chrome, Firefox and WebKit, with axe
```

How to report a bug or send a change: [`CONTRIBUTING.md`](CONTRIBUTING.md).
How the kit is built: [`DEVELOPMENT.md`](DEVELOPMENT.md); how it is released:
[`RELEASING.md`](RELEASING.md); who maintains it:
[`MAINTAINERS.md`](MAINTAINERS.md).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) © CLYSO GmbH
