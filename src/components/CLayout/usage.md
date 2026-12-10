**A sticky bar at the foot of a page.** On a phone the `#bottombar` floats
over the bottom of the screen, and the page keeps `--layout-bottombar-room`
free under it (plus the phone's safe area), so its end is not hidden. A bar
the page sticks to the bottom itself, Save and Discard under a long form,
would sit behind the bottom bar: on a phone, lift it by the same room.
`useViewport().isMobile` says when; an app with no `#bottombar` keeps
`bottom: 0`.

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
