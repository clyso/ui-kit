<script setup lang="ts">
  import { CAvatarGroup, CText, type AvatarGroupItem } from '../../../src';

  const REVIEWERS: AvatarGroupItem[] = [
    { name: 'Camila Ortega' },
    { name: 'Tobias Weber' },
    { name: 'Lena Ho' },
    { name: 'flux-cd', shape: 'square' },
    { name: 'Anna Schmidt' },
    { name: 'Ben Carter' },
    { name: 'Chloé Martin' },
  ];
</script>

<template>
  <div class="avatar-groups">
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS.slice(0, 3)"
        aria-label="Owners"
      />
      <CText tone="muted">All three are shown.</CText>
    </div>
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS"
        :max="4"
        aria-label="Reviewers"
      />
      <CText tone="muted"
        >With max 4, the rest hide behind +4. Hover over it or tab to it to see
        them.</CText
      >
    </div>
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS"
        :max="5"
        size="sm"
        aria-label="Watchers"
      />
      <CText tone="muted">The small size, for a table row.</CText>
    </div>
  </div>
</template>

<style scoped>
  .avatar-groups {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .avatar-groups__row {
    display: flex;
    gap: var(--space-4);
    align-items: center;
  }
</style>
