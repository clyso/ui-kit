<script setup lang="ts">
  import { reactive } from 'vue';
  import {
    CButton,
    CField,
    CForm,
    CTreeSelect,
    type FormRules,
    type Key,
  } from '../../../src';
  import { CRUSH } from '../tree-select-data';

  // Moving a placement group's primary. The OSD must be a disk, and the
  // failure domain must be a host or a rack.
  const model = reactive({
    osd: 'osd.7' as Key | null,
    domain: null as Key | null,
  });

  const rules: FormRules<typeof model> = {
    domain: { required: true, message: 'Choose a host or a rack.' },
  };
</script>

<template>
  <CForm
    class="tree-select-crush"
    :model="model"
    :rules="rules"
  >
    <CField
      name="osd"
      label="Primary OSD"
      hint="Only an OSD can be picked. osd.5 is out, so it is disabled."
    >
      <CTreeSelect
        v-model="model.osd"
        :data="CRUSH"
        placeholder="Choose an OSD"
        leaf-only
        show-path
        filterable
      />
    </CField>

    <CField
      name="domain"
      label="Failure domain"
    >
      <CTreeSelect
        v-model="model.domain"
        :data="CRUSH"
        placeholder="Choose a host or a rack"
        show-path
        clearable
      />
    </CField>

    <template #actions>
      <CButton type="submit">Apply</CButton>
    </template>
  </CForm>
</template>

<style scoped>
  .tree-select-crush {
    width: min(380px, 100%);
  }
</style>
