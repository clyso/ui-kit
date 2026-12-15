<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CHeader,
    CLogo,
    CNotificationCenter,
    CSegmented,
    type NotificationItem,
  } from '../../../src';
  import { notifications } from '../notification-data';

  // The panel has three states: loading for the first time, empty, and a list
  // of events. Pick a state, then open the bell.
  const state = ref<'loading' | 'empty' | 'events'>('loading');
  const read = ref(new Set<string | number>());

  const items = computed<NotificationItem[]>(() =>
    state.value === 'events'
      ? notifications().map((item) => ({
          ...item,
          read: item.read || read.value.has(item.key),
        }))
      : [],
  );

  function markRead(keys: (string | number)[]): void {
    read.value = new Set([...read.value, ...keys]);
  }
</script>

<template>
  <div class="notification-states">
    <CSegmented
      v-model="state"
      size="sm"
      :options="[
        { value: 'loading', label: 'Loading' },
        { value: 'empty', label: 'Empty' },
        { value: 'events', label: 'Events' },
      ]"
    />
    <div class="notification-states__bar">
      <CHeader>
        <template #brand>
          <CLogo aria-label="CLYSO, home" />
        </template>
        <template #end>
          <CNotificationCenter
            :items="items"
            :loading="state === 'loading'"
            note="Kept for 30 days"
            @read="markRead"
          />
        </template>
      </CHeader>
    </div>
  </div>
</template>

<style scoped>
  .notification-states {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  .notification-states__bar {
    width: 100%;
    overflow: hidden;
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }
</style>
