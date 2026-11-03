# Themes and density

Three themes: `light`, `dark` and `hc` (high contrast). Three densities:
`compact`, `cozy` and `comfortable`. Neither is a component prop. Both are
attributes on an ancestor, so a component reads the resulting CSS variables and
never knows which theme is active.

## Change them from anywhere

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` and `density` are read-only. Writing to them would skip the stored
choice and fight a scoped provider, so use the setters.

## Part of a page in another theme

A dark panel on a light page, or a widget embedded where you may not touch
`<html>`:

```vue
<CConfigProvider
  theme="dark"
  target="self"
>
  <Panel />
</CConfigProvider>
```

## What density changes

`md` controls (buttons, inputs) are 30, 36 or 44 px high in `compact`, `cozy`
and `comfortable`, and paddings, table rows and text follow. The fixed sizes,
such as a button's `sm`, `lg` or `touch`, stay the same in every density.

## Styling your own markup

Read the same tokens the components do, and your markup follows every theme
and density for free:

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

Never write a literal colour or size. If a value you need has no token, that is
a gap in the design system: report it rather than hardcode it.

The tokens you will reach for most:

| What | Tokens |
|---|---|
| Text | `--fg-1` (primary), `--fg-2` (body), `--fg-3` (muted) |
| Grounds | `--bg` (page), `--card-bg`, `--bg-deep` |
| Lines | `--border`, `--card-border`, `--line` |
| Status | `--success`, `--warning`, `--error`, `--info`, and `-ink`, `-tint` of each |
| Spacing | `--space-1` … `--space-12` (4 px steps) |
| Density | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px` |
| Type | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1` |

The full list is in `src/tokens/colors_and_type.css`, copied from the design
system.
