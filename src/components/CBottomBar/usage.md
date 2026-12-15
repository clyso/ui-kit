In the `#bottombar` slot of `CLayout`, the bar is shown only on a phone. It
floats over the bottom of the screen, and the page keeps
`--layout-bottombar-room` free under it. If the page has its own bar stuck to
the bottom (Save and Discard under a long form), raise that bar by the same
room on a phone, or the bottom bar covers it:
`bottom: calc(var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px))`
while `useViewport().isMobile` is true. The full sample is in the notes of
`CLayout`.
