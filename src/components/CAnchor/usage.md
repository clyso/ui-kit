**Beside a page.** A long page of sections (settings, a report) puts the
anchor in a narrow column at its right, as the playground does on each of its
pages:

- a grid of the page, `minmax(0, 1fr)`, and the anchor's column,
  `var(--page-aside-w)`, `var(--space-8)` apart;
- the column sticks as the page scrolls (`position: sticky` at
  `top: var(--space-6)`) and scrolls on its own when the list is taller
  than the window; `offset` is that same top, `24`;
- on a phone it is left out (`v-if="!isMobile"`, from `useViewport()`) and
  the page takes the whole width. The playground also leaves it out until
  the window is 1100 px wide, where its pages beside the menu have room for
  both; `useViewport().width` gives such a step;
- each heading it names has that `id` and `tabindex="-1"`: a click moves the
  focus there.

The whole sample is in Building a page (`docs/pages.md`).
