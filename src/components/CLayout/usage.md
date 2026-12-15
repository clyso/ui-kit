**A sticky bar at the bottom of a page.** On a phone the `#bottombar` floats
over the bottom of the screen. The page keeps a space of
`--layout-bottombar-room` free under it (plus the phone's safe area), so the
end of the page is not hidden. A bar that the page itself sticks to the
bottom, such as Save and Discard under a long form, would sit behind the
bottom bar. On a phone, lift such a bar by the same space.
`useViewport().isMobile` tells you when the app is on a phone. An app without
a `#bottombar` keeps `bottom: 0`.

```vue
<script setup lang="ts">
  import { CButton, useViewport } from '@clyso/ui-kit';

  const { isMobile } = useViewport();
</script>

<template>
  <div
    class="save-bar"
    :class="{ 'save-bar--phone': isMobile }"
  >
    <CButton type="reset">Discard</CButton>
    <CButton
      type="submit"
      variant="solid"
      >Save</CButton
    >
  </div>
</template>

<style scoped>
  .save-bar {
    position: sticky;
    bottom: 0;
    display: flex;
    gap: var(--space-3);
    justify-content: flex-end;
    padding: var(--space-3) 0;
    background: var(--bg);
    border-top: var(--bw-hair) solid var(--border);
  }

  .save-bar--phone {
    bottom: calc(
      var(--layout-bottombar-room) + env(safe-area-inset-bottom, 0px)
    );
  }
</style>
```
