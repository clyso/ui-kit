<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CField, CTreeSelect, type TreeKey } from '../../../src';
  import { CRUSH } from '../tree-select-data';

  // Moving a placement group's primary: the OSD must be a disk, and the
  // failure domain a host or a rack.
  const osd = ref<TreeKey | null>('osd.7');
  const domain = ref<TreeKey | null>(null);
  const tried = ref(false);

  const domainError = computed(() =>
    tried.value && domain.value === null
      ? 'Choose a host or a rack.'
      : undefined,
  );
</script>

<template>
  <form
    class="tree-select-crush"
    @submit.prevent="tried = true"
  >
    <CField
      label="Primary OSD"
      hint="Only an OSD can be picked; osd.5 is out."
    >
      <CTreeSelect
        v-model="osd"
        :data="CRUSH"
        placeholder="Choose an OSD"
        leaf-only
        show-path
        filterable
      />
    </CField>

    <CField
      label="Failure domain"
      :error="domainError"
      required
    >
      <CTreeSelect
        v-model="domain"
        :data="CRUSH"
        placeholder="Choose a host or a rack"
        show-path
        clearable
      />
    </CField>

    <CButton type="submit">Apply</CButton>
  </form>
</template>

<style scoped>
  .tree-select-crush {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    align-items: flex-start;
    width: min(380px, 100%);
  }

  .tree-select-crush > :not(:last-child) {
    align-self: stretch;
  }
</style>
