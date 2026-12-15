# Icons

One line icon set: a 24-unit grid, a 1.5 stroke with round ends, drawn in the
colour of the text around it. The set is the design system's; the playground's
CIcon page shows every icon with its name, and `COMPONENTS.md` lists the names.

## Use an icon

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

Only names from the set are accepted. A typo such as `refesh` is caught
by TypeScript: the editor marks it and the build fails, so the page never
shows an empty space where the icon should be.

**Sizes.** `sm` 14 in buttons and dense rows, `md` 16 inline (the default),
`lg` 20 in table rows and lists, `xl` 24 standalone, and `2xl`, `3xl`, `4xl`
(32, 40, 48) for the result icon of a card, a section or a page. `inherit` makes
the icon as big as the text it sits in. Inside a button the button picks the
size.

**Colour.** An icon has no colour of its own; set `color` on the text around it.

**Meaning.** Next to text that says the same thing, an icon is decoration and is
hidden from screen readers. Alone, give it an `aria-label`:

```vue
<CIcon
  name="warning"
  aria-label="Warning"
/>
```

In a button or a menu row the icon stands before the text: the `icon`
prop puts it there, and no prop puts it after.

## When the icon you need is not in the set

You do not have to wait for anyone. Add the icon to your application, use it,
and move on.

**1. Draw it, or take it from [Lucide](https://lucide.dev).** Lucide is drawn on
the same grid with the same round ends, so its icons sit well next to ours. Its
licence (ISC) only asks that you keep the notice, so leave a comment with the
source.

What makes an icon fit the set:

- a 24 × 24 grid;
- lines, not fills; a small solid part is drawn with `fill="currentColor"`;
- no `stroke`, `stroke-width` or colour attributes: `CIcon` sets them;
- only `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>`, `<polyline>`.

**2. Register it once, at start-up.** Keep all of the application's own icons
in one file:

```ts
// src/icons.ts
import { registerIcons } from '@clyso/ui-kit';

declare module '@clyso/ui-kit' {
  interface IconRegistry {
    'crush-osd': true;
    gauge: true;
  }
}

registerIcons({
  'crush-osd': '<path d="M6 3h12v18H6z" /><path d="M9 17h6" />',
  // Lucide `gauge` (ISC)
  gauge: '<path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" />',
});
```

```ts
// main.ts
import './icons';
```

From then on `<CIcon name="gauge">` and `<CButton icon="gauge">` work and are
type-checked like any icon of the set.

**3. When a second application wants the same icon**, it belongs in the design
system. Ask the designer to add it to the set; once it is in the kit, delete it
from the applications. If it keeps the same name, nothing else changes.

Icons that only make sense in one product, such as the CRUSH tree's `crush-osd`
or `crush-rack`, stay in that product for good.

## Replacing an icon of the set

`registerIcons` also replaces an icon of the set for your application. Use it
for a quick fix while the design system catches up, not as a way to restyle the
set.

## For maintainers: updating the set

The set is `src/icons/icons.svg`, copied from the design system's
`assets/icons.svg`. To bring in new icons:

1. Replace the `<symbol>` elements with the design system's.
2. Run `yarn icons:generate`. It rewrites `src/icons/icons.ts`, which `CIcon`
   reads, and `yarn lint` fails until you do.
3. Run `yarn docs:components`, so `COMPONENTS.md` lists the new names.

A wrong icon is fixed in the design system, not here.
