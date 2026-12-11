<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSelect, type SelectValue } from '../../../src';
  import { MANY_BUCKETS, MANY_OSDS } from '../select-data';

  const bucket = ref<SelectValue | null>('backups-2403');
  const osds = ref<SelectValue[]>(['osd.12', 'osd.4210']);
</script>

<template>
  <div class="select-virtual">
    <CField label="Bucket">
      <CSelect
        v-model="bucket"
        :options="MANY_BUCKETS"
        placeholder="Choose a bucket"
        filterable
        clearable
        virtual-scroll
      />
    </CField>

    <CField label="OSDs to drain">
      <CSelect
        v-model="osds"
        :options="MANY_OSDS"
        placeholder="Choose OSDs"
        multiple
        clearable
        virtual-scroll
      />
    </CField>
  </div>
</template>

<style scoped>
  .select-virtual {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--space-4);
    width: min(560px, 100%);
  }
</style>
