# Getting started

`@clyso/ui-kit` is the Vue 3 component library of the CLYSO design system. It
has one peer dependency, Vue 3.5.3 or newer, and no UI framework underneath.

## Install

```bash
yarn add -E @clyso/ui-kit@alpha
```

While the kit is in alpha, install from the `alpha` tag and pin the exact
version (`-E`; with npm, `npm install -E @clyso/ui-kit@alpha`): without it
the next alpha, which may rename a prop, arrives on its own.

## Set up

Import the stylesheet once, at the application entry point. It carries the
text fonts (the heading font is your app's, see
[Theming](theming.md#the-heading-font)), the palette for all three themes, the density scale and the
component-level tokens.

```ts
// main.ts
import { createApp } from 'vue';
import '@clyso/ui-kit/styles.css';
import App from './App.vue';

createApp(App).mount('#app');
```

Wrap the application in `CConfigProvider`. It sets `data-theme` and
`data-density` on `<html>`, which is how every component, including the ones
rendered outside your component tree such as modals and tooltips, picks up the
theme.

```vue
<script setup lang="ts">
  import { CConfigProvider } from '@clyso/ui-kit';
</script>

<template>
  <CConfigProvider>
    <RouterView />
  </CConfigProvider>
</template>
```

With no props it restores the visitor's stored choice, or follows the system:
more contrast means `hc`, dark mode means `dark`, otherwise `light`.

## Use a component

Every component is a named export. Import only what a file uses:

```vue
<script setup lang="ts">
  import { CButton } from '@clyso/ui-kit';
</script>

<template>
  <CButton
    variant="solid"
    icon="add"
    @click="addCluster"
  >
    Add cluster
  </CButton>
</template>
```

Buttons that navigate take `to` (vue-router's `RouterLink`, so the router has
to be installed) or `href`.

## Type-check templates

With `vue-tsc`, turn on `strictTemplates` in the app's `tsconfig.app.json`: a
misspelled prop (`nowrap` for `wrap`) is then an error instead of an
attribute that silently does nothing.

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

A component also takes the native attributes and listeners of the element
they reach: `id`, `aria-label`, `autocomplete` on a `CInput`, `@focus`. Its
section in `COMPONENTS.md` names that element. `dataAttributes` lets `data-*`
through, on the kit's components and on plain elements alike.

## Server rendering

The kit renders on a server (Nuxt, Vite SSR). Each component imports its own
CSS, which Node does not load, so the server build takes the kit in rather
than leaving it to Node, as with Vuetify:

```ts
// vite.config.ts
export default defineConfig({ ssr: { noExternal: ['@clyso/ui-kit'] } });

// nuxt.config.ts
export default defineNuxtConfig({ build: { transpile: ['@clyso/ui-kit'] } });
```

What only a browser can do waits for the page: the terminal loads xterm and
its stylesheet once it is mounted.

## Where to look things up

- **The playground** (`yarn dev` in this repository) shows every component in
  every state, with the code for each example. Switch theme and density in its
  header.
- **`COMPONENTS.md`** lists every component with its props, events and slots,
  and every icon name; `docs/components/` has the same, one file a component.
  Both are generated from the sources, so they are never out of date. Point
  your editor's assistant at `llms.txt`: the rules and the list of
  components, from which it opens only the files of the ones it uses.
- **The other guides**: [The app shell](app-shell.md) (the frame every
  console is built in), [Building a page](pages.md) (recipes for list, detail,
  form and dashboard pages), [Themes and density](theming.md) and
  [Icons](icons.md).

## Two Vue apps on one page

Ids come from Vue's `useId()`, whose counter is per app. Two apps mounted on the
same page generate the same ids, and a `<label for>` can end up pointing at the
wrong input. If you mount more than one app, embedding a widget into someone
else's page for instance, give each a distinct prefix:

```ts
app.config.idPrefix = 'chorus';
```
