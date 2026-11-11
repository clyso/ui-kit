<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CPopover,
    CSearchList,
    type SelectValue,
  } from '../../../src';
  import { CLUSTERS } from '../select-data';

  const cluster = ref<SelectValue | null>('production');

  const name = computed(
    () =>
      CLUSTERS.flatMap((entry) =>
        entry.type === 'group' ? entry.children : [entry],
      ).find((option) => option.value === cluster.value)?.label ??
      'Choose a cluster',
  );
</script>

<template>
  <CPopover
    :width="300"
    placement="bottom-start"
    :show-arrow="false"
    flush
  >
    <CButton icon="cluster">{{ name }}</CButton>
    <template #content="{ close }">
      <CSearchList
        v-model="cluster"
        :options="CLUSTERS"
        placeholder="Search clusters or cities"
        autofocus
        @select="close"
      />
    </template>
  </CPopover>
</template>
