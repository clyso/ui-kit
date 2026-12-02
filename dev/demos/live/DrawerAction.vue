<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDrawer, CTabs, CText } from '../../../src';

  const open = ref(false);
  const tab = ref('overview');
  const restarting = ref(false);

  function restart(): void {
    restarting.value = true;
    setTimeout(() => {
      restarting.value = false;
      open.value = false;
    }, 1500);
  }
</script>

<template>
  <CButton @click="open = true">Open Frankfurt</CButton>

  <CDrawer
    v-model:show="open"
    eyebrow="Cluster"
    title="Frankfurt"
    description="Reef 18.2.7 · 48 servers"
    :persistent="restarting"
  >
    <template #tabs>
      <CTabs
        v-model="tab"
        :items="[
          { key: 'overview', label: 'Overview' },
          { key: 'servers', label: 'Servers', count: 48 },
          { key: 'tasks', label: 'Tasks', count: 2 },
        ]"
        aria-label="Cluster"
      />
    </template>

    <CText
      v-if="tab === 'overview'"
      tag="p"
    >
      Three managers, no warnings. The last restart was nine days ago.
    </CText>
    <CText
      v-else-if="tab === 'servers'"
      tag="p"
      >48 servers in two rooms of Frankfurt 2.</CText
    >
    <CText
      v-else
      tag="p"
      >A burn-in on 4 new servers, a weekly scrub.</CText
    >

    <template #footer>
      <CButton
        variant="solid"
        :loading="restarting"
        @click="restart"
        >Restart managers</CButton
      >
    </template>
    <template #note>Restarts every manager once, one at a time.</template>
  </CDrawer>
</template>
