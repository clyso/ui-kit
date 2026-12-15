<script setup lang="ts">
  import { watchEffect } from 'vue';
  import CButton from '../CButton/CButton.vue';
  import type { DashboardBlockContext } from './context';

  // The grip in the head of a card that stands in a `CDashboard`'s block,
  // there while the dashboard is edited: the one handle that drags the
  // block, and the focus for the keys that move and resize it.
  const props = defineProps<{
    /** The context of the block the card stands in. */
    block: DashboardBlockContext;
    /** The block's name, from the card's title: read out on the grip and after a move. */
    name?: string;
  }>();

  watchEffect(() => props.block.setName(props.name));
</script>

<template>
  <CButton
    v-if="block.editable.value"
    class="c-dashboard-handle"
    variant="ghost"
    size="xs"
    icon="grip-vertical"
    :label="block.handleLabel(name)"
    :aria-describedby="block.hintId"
    data-dashboard-grip
    @pointerdown="block.onPointerDown"
    @keydown="block.onKeydown"
  />
</template>

<style scoped>
  .c-dashboard-handle {
    cursor: grab;
    touch-action: none;
  }
</style>
