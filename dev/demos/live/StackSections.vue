<script setup lang="ts">
  import { ref } from 'vue';
  import { CStack, CSwitch, CText, CTitle } from '../../../src';

  const versioning = ref(true);
  const objectLock = ref(false);
</script>

<template>
  <CStack
    gap="7"
    class="stack-sections"
  >
    <CStack gap="3">
      <CStack gap="1">
        <CTitle :level="4">Versioning</CTitle>
        <CText tone="muted">Keeps every version of an object.</CText>
      </CStack>
      <CSwitch
        v-model="versioning"
        label="Keep versions"
      />
    </CStack>
    <CStack gap="3">
      <CStack gap="1">
        <CTitle :level="4">Object lock</CTitle>
        <CText tone="muted"
          >Locked objects cannot be deleted or overwritten.</CText
        >
      </CStack>
      <CSwitch
        v-model="objectLock"
        label="Lock new objects"
      />
    </CStack>
  </CStack>
</template>

<style scoped>
  .stack-sections {
    width: min(520px, 100%);
  }
</style>
