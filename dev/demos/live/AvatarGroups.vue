<script setup lang="ts">
  import { CAvatarGroup, type AvatarGroupItem } from '../../../src';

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
        label="Owners"
      />
      <span class="avatar-groups__note">all shown</span>
    </div>
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS"
        :max="4"
        label="Reviewers"
      />
      <span class="avatar-groups__note">max 4: hover or Tab to +4</span>
    </div>
    <div class="avatar-groups__row">
      <CAvatarGroup
        :items="REVIEWERS"
        :max="5"
        size="sm"
        label="Watchers"
      />
      <span class="avatar-groups__note">sm, in a table row</span>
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

  .avatar-groups__note {
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
