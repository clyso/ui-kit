<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CCommandPalette,
    CText,
    type SelectEntry,
    type SelectOption,
    type SelectValue,
  } from '../../../src';

  // One search across everything. While nothing is typed, it lists the recent
  // items. When the user types, it shows pages, clusters and buckets, each in
  // its own group with a count. The rows are small (`sm`) because the groups
  // are long.
  const show = ref(false);
  const opened = ref('');

  const clusters: SelectOption[] = Array.from({ length: 120 }, (_, i) => ({
    value: `cluster:${i}`,
    label: `ceph-prod-${String(i).padStart(3, '0')}`,
    description: ['Frankfurt', 'Stockholm', 'Lisbon'][i % 3],
    icon: 'cluster',
  }));
  const buckets: SelectOption[] = Array.from({ length: 300 }, (_, i) => ({
    value: `bucket:${i}`,
    label: `photos-${['frankfurt', 'oslo', 'vienna'][i % 3]}-${i}`,
    description: `${(i * 37) % 900} GiB`,
    icon: 'buckets',
  }));

  const EVERYTHING: SelectEntry[] = [
    {
      type: 'group',
      key: 'pages',
      label: 'Pages',
      children: [
        { value: 'page:/clusters', label: 'Clusters', icon: 'clusters' },
        { value: 'page:/buckets', label: 'Buckets', icon: 'buckets' },
        { value: 'page:/policies', label: 'Policies', icon: 'policies' },
      ],
    },
    { type: 'group', key: 'clusters', label: 'Clusters', children: clusters },
    { type: 'group', key: 'buckets', label: 'Buckets', children: buckets },
  ];

  const recent = ref<SelectOption[]>([
    clusters[3]!,
    buckets[12]!,
    { value: 'page:/policies', label: 'Policies', icon: 'policies' },
  ]);

  function go(value: SelectValue, option: SelectOption): void {
    opened.value = option.label;
    recent.value = [
      option,
      ...recent.value.filter((item) => item.value !== value),
    ].slice(0, 5);
  }

  function forget(value: SelectValue): void {
    recent.value = recent.value.filter((item) => item.value !== value);
  }
</script>

<template>
  <div class="palette-everything">
    <CButton
      icon="search"
      @click="show = true"
      >Search everything</CButton
    >
    <CText v-if="opened">
      Opened <CText strong>{{ opened }}</CText>
    </CText>
  </div>

  <CCommandPalette
    v-model:show="show"
    :options="EVERYTHING"
    :recent="recent"
    size="sm"
    placeholder="Search pages, clusters, buckets"
    :hotkey="false"
    @select="go"
    @remove-recent="forget"
  />
</template>

<style scoped>
  .palette-everything {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }
</style>
