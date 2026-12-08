In `CLayout`'s `#bottombar` it shows on a phone only, floating over the
bottom of the screen, and the page keeps `--layout-bottombar-room` free under
it. A bar the page sticks to the bottom itself (Save and Discard under a long
form) is lifted by that room on a phone, or the bottom bar hides it:
`bottom: calc(var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px))`
while `useViewport().isMobile`. The whole sample is in `CLayout`'s notes.
