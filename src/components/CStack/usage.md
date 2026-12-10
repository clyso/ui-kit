**Stacks and rows together.** A panel is a `CStack` of its blocks; a row of
buttons among them is a `CSpace`, so the buttons keep their width while the
blocks fill the column. Each stack keeps its own `gap`: a title and its line
`1` apart, the blocks `stack` apart.

```vue
<template>
  <CStack>
    <CStack gap="1">
      <CTitle :level="3">Scrubbing</CTitle>
      <CText tone="muted">Checks every object against its copies.</CText>
    </CStack>
    <CDescriptionList>
      <CDescriptionItem label="Schedule">Daily, 01:00–05:00</CDescriptionItem>
      <CDescriptionItem label="Last run">Finished 6 h ago</CDescriptionItem>
    </CDescriptionList>
    <CSpace>
      <CButton icon="play">Scrub now</CButton>
      <CButton
        variant="ghost"
        icon="edit"
        >Edit schedule</CButton
      >
    </CSpace>
  </CStack>
</template>
```

**A list.** `tag="ul"` (or `ol`) makes the stack a list without bullets,
which a screen reader still announces as a list; its children are `li`: a
`CSpace` or a `CStack` with `tag="li"`, or your own `<li>`.

**Side by side on a wide screen only.** Bind `direction` to the viewport:
`:direction="isMobile ? 'vertical' : 'horizontal'"`, with `isMobile` from
`useViewport()`, the same step the app shell takes its phone layout at.

**Not a grid.** A stack lines blocks up in one direction. Cards and charts in
columns that fill the row are a CSS grid, as Building a page (`docs/pages.md`)
shows.
