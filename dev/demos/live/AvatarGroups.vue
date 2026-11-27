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
      <CText tone="muted">all shown</CText>
    </div>
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS"
        :max="4"
        aria-label="Reviewers"
      />
      <CText tone="muted">max 4: hover or Tab to +4</CText>
    </div>
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS"
        :max="5"
        size="sm"
        aria-label="Watchers"
      />
      <CText tone="muted">sm, in a table row</CText>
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
