**Stacks and rows together.** Build a panel as a `CStack` of its blocks. Put
a row of buttons among them in a `CSpace`, so the buttons keep their width
while the other blocks fill the column. Each stack has its own `gap`: here a
title and the line under it are `1` apart, and the blocks are `stack` apart.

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

**A list.** `tag="ul"` (or `ol`) turns the stack into a list without
bullets, which screen readers still announce as a list. Its children must be
`li` elements: a `CSpace` or a `CStack` with `tag="li"`, or your own `<li>`.

**Side by side on a wide screen only.** Bind `direction` to the viewport:
`:direction="isMobile ? 'vertical' : 'horizontal'"`, with `isMobile` from
`useViewport()`. This is the same breakpoint at which the app shell switches
to its phone layout.

**Not a grid.** A stack lines up blocks in one direction only. For cards and
charts in columns that fill the row, use a CSS grid, as shown in Building a
page (`docs/pages.md`).
