<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDrawer,
    CField,
    CInput,
    CSelect,
    useToast,
  } from '../../../src';

  const toast = useToast();
  const open = ref(false);
  const name = ref('');
  const region = ref<string | null>('frankfurt');
  const REGIONS = [
    { value: 'frankfurt', label: 'Frankfurt' },
    { value: 'stockholm', label: 'Stockholm' },
  ];

  function create(): void {
    open.value = false;
    toast.success(`Bucket ${name.value || 'untitled'} created`);
    name.value = '';
  }
</script>

<template>
  <CButton
    icon="add"
    @click="open = true"
    >New bucket</CButton
  >

  <CDrawer
    v-model:show="open"
    eyebrow="Production"
    title="New bucket"
    :closable="false"
  >
    <div class="drawer-form">
      <CField label="Name">
        <CInput
          v-model="name"
          placeholder="photos-2027"
        />
      </CField>
      <CField label="Region">
        <CSelect
          v-model="region"
          :options="REGIONS"
        />
      </CField>
    </div>
    <template #footer>
      <CButton
        variant="primary"
        @click="create"
        >Create bucket</CButton
      >
      <CButton @click="open = false">Cancel</CButton>
    </template>
  </CDrawer>
</template>

<style scoped>
  .drawer-form {
    display: grid;
    gap: var(--space-4);
  }
</style>
