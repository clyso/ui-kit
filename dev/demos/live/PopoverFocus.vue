<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CField, CInput, CPopover } from '../../../src';

  const name = ref('');

  const rules = computed(() => [
    {
      text: '3 to 63 characters',
      ok: name.value.length >= 3 && name.value.length <= 63,
    },
    {
      text: 'Lowercase letters, digits and hyphens',
      ok: /^[a-z0-9-]*$/.test(name.value) && name.value !== '',
    },
    {
      text: 'Starts and ends with a letter or digit',
      ok: /^[a-z0-9](.*[a-z0-9])?$/.test(name.value),
    },
  ]);
</script>

<template>
  <CField
    class="popover-focus"
    label="Bucket name"
  >
    <CPopover
      trigger="focus"
      placement="right-start"
      label="Bucket name rules"
    >
      <CInput
        v-model="name"
        placeholder="photos-2026"
      />
      <template #content>
        <ul class="popover-focus__rules">
          <li
            v-for="rule in rules"
            :key="rule.text"
            :class="{ 'popover-focus__ok': rule.ok }"
          >
            {{ rule.ok ? '✓' : '·' }} {{ rule.text }}
          </li>
        </ul>
      </template>
    </CPopover>
  </CField>
</template>

<style scoped>
  .popover-focus {
    width: min(280px, 100%);
  }

  .popover-focus__rules {
    padding: 0;
    margin: 0;
    font-size: var(--d-text-meta);
    color: var(--fg-2);
    list-style: none;
  }

  .popover-focus__ok {
    color: var(--success-ink);
  }
</style>
