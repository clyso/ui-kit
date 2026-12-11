<script setup lang="ts">
  import { CCopyButton, CSpace, CStack, CTag, CText } from '../../../src';

  const keys = [
    { id: 'AKIA4F2KX7Q', owner: 'Anna Berg', active: true },
    { id: 'AKIA9LM3PZD', owner: 'Jonas Weber', active: true },
    { id: 'AKIA2TB8WNE', owner: 'Lena Ho', active: false },
  ];
</script>

<template>
  <CStack
    tag="ul"
    gap="4"
    aria-label="Access keys"
    class="stack-list"
  >
    <CSpace
      v-for="key in keys"
      :key="key.id"
      tag="li"
      justify="space-between"
    >
      <CStack gap="1">
        <CText
          mono
          tone="strong"
          >{{ key.id }}</CText
        >
        <CText
          size="sm"
          tone="muted"
          >{{ key.owner }}</CText
        >
      </CStack>
      <CSpace>
        <CTag
          :color="key.active ? 'success' : 'neutral'"
          dot
          >{{ key.active ? 'Active' : 'Disabled' }}</CTag
        >
        <CCopyButton
          :value="key.id"
          :label="`Copy ${key.id}`"
          icon-only
        />
      </CSpace>
    </CSpace>
  </CStack>
</template>

<style scoped>
  .stack-list {
    width: min(520px, 100%);
  }
</style>
