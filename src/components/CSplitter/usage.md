**Give it a height.** A splitter fills the width and the height of the
box it is in. Put it in a box that has a height (a page's content area, a
card's body), or set a height in its `style`. Each panel scrolls its own
content.

**Keep the sizes the user drags to.** Bind each panel's `v-model:size`
and save the values on `resize-end` and `collapse`, which fire once a drag
or a fold is over. Next time, pass the saved values as the sizes to start
at. A size comes back in the unit it was given: pixels for a panel given
pixels, percent for a panel given percent or no size. A double-click on a
bar puts the two panels beside it back to the sizes they started with.

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CSplitter,
    CSplitterPanel,
    CTree,
    LocalStorageHelper,
    type SplitterSize,
  } from '@clyso/ui-kit';

  const saved = LocalStorageHelper.get<SplitterSize[]>('editor-panels');
  const sizes = ref<(SplitterSize | undefined)[]>(saved ?? [240, undefined]);

  function save(): void {
    LocalStorageHelper.set('editor-panels', sizes.value);
  }
</script>

<template>
  <CSplitter
    style="height: 480px"
    @resize-end="save"
    @collapse="save"
  >
    <CSplitterPanel
      v-model:size="sizes[0]"
      :min="180"
      max="40%"
      collapsible
    >
      <CTree
        :data="resources"
        aria-label="Resources"
      />
    </CSplitterPanel>
    <CSplitterPanel v-model:size="sizes[1]">…</CSplitterPanel>
  </CSplitter>
</template>
```

**Pixels or percent.** Give a panel that holds a list or a tree a size in
pixels, so it keeps its width when the window grows. Give the main panel
no size, so it gets the rest of the room. Use percent for panels that
should share the room as the window changes. Give the side panels a `min`,
so their content stays readable.

**Nest splitters for a grid of panels.** A vertical `CSplitter` inside a
panel of a horizontal one splits that panel in two, for example a tree
above the code it describes.

**Not for the app's menu.** For the app's side menu, use `CSidebar` in
`CLayout`, which folds to a narrow column of icons. For a panel that only
opens and closes and has no size to drag, use `CDrawer`.
