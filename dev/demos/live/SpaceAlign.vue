<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CField,
    CSelect,
    CSpace,
    CStack,
    CText,
    CTitle,
  } from '../../../src';

  const cluster = ref<string | null>('ceph-prod-fra');
  const level = ref<string | null>(null);
  const clusters = [
    { value: 'ceph-prod-fra', label: 'ceph-prod-fra' },
    { value: 'ceph-dr-sto', label: 'ceph-dr-sto' },
  ];
  const levels = [
    { value: 'error', label: 'Errors' },
    { value: 'warning', label: 'Warnings and errors' },
  ];
</script>

<template>
  <CStack gap="6">
    <CSpace align="baseline">
      <CTitle :level="3">Pools</CTitle>
      <CText tone="muted">8 pools · 1.2 PiB</CText>
    </CSpace>
    <CSpace
      align="end"
      gap="3"
    >
      <CField label="Cluster">
        <CSelect
          v-model="cluster"
          :options="clusters"
        />
      </CField>
      <CField label="Level">
        <CSelect
          v-model="level"
          :options="levels"
          placeholder="Everything"
        />
      </CField>
      <CButton variant="solid">Show events</CButton>
    </CSpace>
  </CStack>
</template>
