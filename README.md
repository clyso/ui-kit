# @clyso/clyso-ui-kit v2

Vue 3 + TypeScript component library implementing the CLYSO design system.

Not published yet. See `MIGRATION_PLAN.md` for status.

## Install

```bash
yarn add @clyso/clyso-ui-kit
```

Peer dependency: Vue 3.5 or newer. Nothing else — v2 has no Naive UI.

## Set up

Import the stylesheet once, at the application entry point. It carries the
fonts, the palette for all three themes, the density scale and the
component-level tokens.

```ts
import '@clyso/clyso-ui-kit/styles';
```

Wrap the application in `CConfigProvider`. It sets `data-theme` and
`data-density` on `<html>`, which is how every component — including modals and
tooltips rendered outside your component tree — picks up the theme.

```vue
<script setup lang="ts">
  import { CConfigProvider } from '@clyso/clyso-ui-kit';
</script>

<template>
  <CConfigProvider>
    <App />
  </CConfigProvider>
</template>
```

With no props it restores the stored choice, or follows the system: more
contrast means `hc`, dark mode means `dark`, otherwise `light`.

## Themes and density

Three themes — `light`, `dark`, `hc` (high contrast) — and three densities —
`compact`, `cozy`, `comfortable`. Neither is a component prop. Both are
attributes on an ancestor, so a component reads the resulting CSS variables and
knows nothing about which theme is active.

Change either from anywhere:

```ts
import { useDensity, useTheme } from '@clyso/clyso-ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // persisted
resetTheme(); // forget the choice, follow the system again
```

`theme` and `density` are read-only: writing to them would bypass persistence
and would fight the prop inside a scoped provider. Use the setters.

To run part of a page on a different theme — a dark panel on a light page, or a
widget embedded somewhere you may not touch `<html>`:

```vue
<CConfigProvider
  theme="dark"
  target="self"
>
  <Panel />
</CConfigProvider>
```

## Styling your own markup

Application markup should read the same tokens the components do, so it matches
automatically and follows every theme:

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

Literal colours and sizes are what design-system drift is made of. If a value
you need has no token, that is a gap in the design system worth reporting rather
than a reason to hardcode.

## Components

`COMPONENTS.md` is the full index — every component with its props, events and
slots. It is generated from the sources, so it cannot drift.

## Development

```bash
yarn          # install
yarn dev      # dev page: all themes, all densities, every component
yarn lint     # eslint + oxlint + stylelint + prettier
yarn test:unit --run
yarn build
```

`CONTRIBUTING.md` holds the definition of done for a component, including the
accessibility requirements.
