**A dashboard the user arranges.** The layout is a list that the app keeps:
each block's `key`, its place (`x`, `y`) and its size (`w`, `h`), in
columns and rows. Bind it with `v-model:layout` and save it each time it
comes back. It changes when a block is dropped, or moved or resized with a
key, never during a drag. The content of each block goes in a slot named
after its key: a `CCard` or a `CStatCard`, which shows the grip that drags
the block while `editable` is on. Keep the titles in the slots, not in the
saved list.

```vue
<script setup lang="ts">
  import { ref, watch } from 'vue';
  import {
    CButton,
    CCard,
    CDashboard,
    CLineChart,
    CStatCard,
    type DashboardItem,
  } from '@clyso/ui-kit';

  const FIRST_LAYOUT: DashboardItem[] = [
    { key: 'used', x: 0, y: 0, w: 4, h: 3, minH: 3 },
    { key: 'objects', x: 4, y: 0, w: 4, h: 3, minH: 3 },
    { key: 'throughput', x: 0, y: 3, w: 8, h: 6, minW: 4, minH: 4 },
  ];

  // Your storage: the browser, or the user's settings on the server.
  const layout = ref<DashboardItem[]>(loadLayout() ?? FIRST_LAYOUT);
  const editing = ref(false);

  watch(layout, saveLayout);
</script>

<template>
  <CButton @click="editing = !editing">{{
    editing ? 'Done' : 'Edit layout'
  }}</CButton>

  <CDashboard
    v-model:layout="layout"
    :editable="editing"
  >
    <template #item-used>
      <CStatCard
        label="Raw capacity used"
        :value="64.1"
        unit="%"
      />
    </template>
    <template #item-objects>
      <CStatCard
        label="Objects"
        :value="1.24"
        unit="B"
      />
    </template>
    <template #item-throughput>
      <CCard title="Throughput">
        <!-- `fill`: the chart grows and shrinks with its block. -->
        <CLineChart
          :series="throughput"
          :x-labels="hours"
          fill
        />
      </CCard>
    </template>
  </CDashboard>
</template>
```

**A saved layout from an older version of the app.** It may lack a block
that the app has added since, and still hold one that the app has removed.
Compare its keys with the blocks the app has now: drop the keys the app no
longer has, and add the new blocks with `y: Infinity`. Such a block goes to
the bottom and then moves up until it meets another block.

**Arranging.** While `editable` is on, the grip at the top right of each
card drags the block; the rest of the card works as usual, so a chart can
still be zoomed and text selected. A block dropped on another trades places
with it. The bottom right corner resizes the block, within `minW`, `maxW`,
`minH` and `maxH`. On the keyboard, the grip moves the block with the arrow
keys and resizes it with Shift and the arrow keys. Esc during a drag puts the block
back. `static: true` pins a block: it keeps its place, has no grip and no
corner, and the others go around it. When the dashboard is narrower than 640 px, the blocks stand in one
column, in reading order, and cannot be arranged.
