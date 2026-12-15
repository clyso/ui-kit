<script setup lang="ts">
  import { ref } from 'vue';
  import { CAvatar, CButton, CDropdown } from '../../../src';

  const people = [
    { key: 'anna', label: 'Anna Schmidt', description: 'Storage' },
    { key: 'ben', label: 'Ben Carter', description: 'Network' },
    { key: 'chloe', label: 'Chloé Martin', description: 'Storage' },
  ];

  const assignee = ref('anna');
</script>

<template>
  <CDropdown
    v-model="assignee"
    :options="people"
    aria-label="Assignee"
  >
    <CButton
      icon="user"
      variant="outline"
      >Assign</CButton
    >
    <template #icon="{ option }">
      <CAvatar
        size="xs"
        decorative
        :name="option.label"
      />
    </template>
  </CDropdown>
</template>
