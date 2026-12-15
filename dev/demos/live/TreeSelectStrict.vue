<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CText, CTreeSelect, type Key } from '../../../src';
  import { CRUSH } from '../tree-select-data';

  // Maintenance. The `noout` flag can be set on a whole host or rack as a
  // group, or on single OSDs. Flagging a host does not flag each of its OSDs.
  const flagged = ref<Key[]>(['ceph-fra-02', 'osd.7']);
</script>

<template>
  <div class="tree-select-strict">
    <CField
      label="Set noout on"
      hint="A host or a rack is flagged as a group. The OSDs inside it are not flagged one by one."
    >
      <CTreeSelect
        v-model="flagged"
        :data="CRUSH"
        placeholder="Choose hosts, racks or OSDs"
        multiple
        check-strictly
        clearable
        default-expand-all
      />
    </CField>

    <CText
      tag="p"
      size="xs"
      tone="muted"
      mono
    >
      {{ JSON.stringify(flagged) }}
    </CText>
  </div>
</template>

<style scoped>
  .tree-select-strict {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(420px, 100%);
  }

  .tree-select-strict > p {
    margin: 0;
    overflow-wrap: anywhere;
  }
</style>
