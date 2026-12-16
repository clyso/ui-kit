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

## No light flash on load

The theme is set when the app starts, so on a page with a dark system, or a
stored dark choice, the light theme shows for a moment first. `themeScript()`
returns a small script that sets the theme and the density on `<html>` before
the app runs, the same way the kit will: it reads the same stored choice and
follows the system without one. Put it at the top of the page's `<head>`; with
Vite:

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { themeScript } from '@clyso/ui-kit/theme-script';

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'theme-script',
      transformIndexHtml: () => [
        { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
      ],
    },
  ],
});
```

Take it from the package rather than copying its text: it stays in step with
the kit's storage keys and themes. A Content Security Policy that forbids
inline scripts needs its hash or a nonce.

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

| What    | Tokens                                                                     |
| ------- | -------------------------------------------------------------------------- |
| Text    | `--fg-1` (primary), `--fg-2` (body), `--fg-3` (muted)                      |
| Grounds | `--bg` (page), `--card-bg`, `--bg-deep`                                    |
| Lines   | `--border`, `--card-border`, `--line`                                      |
| Status  | `--success`, `--warning`, `--error`, `--info`, and `-ink`, `-tint` of each |
| Spacing | `--space-1` … `--space-12` (4 px steps)                                    |
| Density | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`               |
| Type    | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                        |

The full list is in `src/tokens/colors_and_type.css`, copied from the design
system.

## The heading font

Headings (`CTitle`, `--font-display`) are set in NeueMachina (PP Neue
Machina, by Pangram Pangram), a paid font: the kit names it but does not
ship the file. An app with a licence puts the woff2 among its own assets
and declares it once, under the name the kit asks for:

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

Without it, headings are in Noto Sans, which the kit ships.

## What the stylesheet sets on the page

`@clyso/ui-kit/styles` carries the design system's base as well as the
components, and it reaches past them:

| What                                                                                 | On                                    |                                                                                                  |
| ------------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------ |
| The font, its size and line height, the text colour, the ground                      | `html`, `body`                        | the design system's text and page                                                                |
| `box-sizing: border-box`; no margin around the page                                  | every element; `body`                 | a box is measured with its padding and border; a part that needs `content-box` sets it on itself |
| The display font, weight and margin; the text font and margin                        | `h1`–`h5`; `p`; `code`, `kbd`, `pre`  |                                                                                                  |
| The link colour, no underline                                                        | `a`                                   |                                                                                                  |
| A thin scrollbar in the theme's colours                                              | every element                         | the system's is 17 px wide on Windows                                                            |
| Animations and transitions cut to an instant, under `prefers-reduced-motion: reduce` | every element, the app's own included | the design system asks it of every product                                                       |
| Variables without a prefix: `--primary`, `--bg`, `--fg-1`, `--space-4`…              | `:root`                               | the design system's own names                                                                    |

A rule of the app's own with more weight wins over all of them:
`.article a { … }` over `a`. A movement that must go on for those who ask
for less, as a spinner's does, sets its duration with `!important` in a
`prefers-reduced-motion` block of its own, as `CSpinner` does. Under the
rule no transition runs, so no `transitionend` fires: the app's code that
waits for one also goes on where the element's `transition-duration` is
`0s`, as Vue's `<Transition>` does; an `animationend` still comes. A variable
of the app named as one of the design system's takes another name.
