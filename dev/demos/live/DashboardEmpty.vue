<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CCard,
    CDashboard,
    CResult,
    CStack,
    CText,
    type DashboardItem,
  } from '../../../src';

  const layout = ref<DashboardItem[]>([]);

  // A new block goes under the others: a `y` past the bottom rises to the
  // first free row.
  function add(): void {
    const key = `chart-${layout.value.length + 1}`;

    layout.value = [
      ...layout.value,
      { key, x: (layout.value.length % 2) * 6, y: Infinity, w: 6, h: 3 },
    ];
  }
</script>

<template>
  <CStack
    class="dashboard-empty"
    gap="6"
  >
    <CStack gap="2">
      <CText
        size="sm"
        tone="muted"
        >When the user cannot add blocks, the dashboard shows its own
        result.</CText
      >
      <CDashboard :layout="[]" />
    </CStack>

    <CStack gap="2">
      <CText
        size="sm"
        tone="muted"
        >When the user can add blocks, put your own result with an add button in
        the #empty slot.</CText
      >
      <CDashboard
        v-model:layout="layout"
        editable
      >
        <template #empty>
          <CResult
            size="sm"
            icon="grid"
            title="No charts on this dashboard"
            description="Add the first one to start."
          >
            <template #actions>
              <CButton
                variant="solid"
                icon="add"
                @click="add"
                >Add a chart</CButton
              >
            </template>
          </CResult>
        </template>

        <template #item="{ item }">
          <CCard :title="`Chart ${String(item.key).split('-')[1]}`">
            <template #extra>
              <CButton
                variant="ghost"
                size="xs"
                icon="x"
                label="Remove"
                @click="layout = layout.filter((each) => each.key !== item.key)"
              />
            </template>
          </CCard>
        </template>
      </CDashboard>
      <CButton
        v-if="layout.length"
        icon="add"
        @click="add"
        >Add a chart</CButton
      >
    </CStack>
  </CStack>
</template>

<style scoped>
  .dashboard-empty {
    width: 100%;
  }
</style>
