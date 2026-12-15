**Beside a page.** On a long page of sections (settings, a report), put the
anchor in a narrow column on the right, as the playground does on each of its
pages:

- Lay out the page as a grid of two columns: the page, `minmax(0, 1fr)`, and
  the anchor, `var(--page-aside-w)`, with a gap of `var(--space-8)`.
- Make the anchor's column stick while the page scrolls (`position: sticky`
  with `top: var(--space-6)`). When the list is taller than the window, the
  column scrolls on its own. Set `offset` to the same top, `24`.
- On a phone, leave the anchor out (`v-if="!isMobile"`, from
  `useViewport()`), so the page takes the whole width. The playground also
  hides it until the window is 1100 px wide, because only then do its pages
  have room for both the menu and the anchor. Use `useViewport().width` for
  such a breakpoint.
- Give each heading that the anchor lists its `id` and `tabindex="-1"`. A
  click moves the keyboard focus to that heading.

The whole sample is in Building a page (`docs/pages.md`).
