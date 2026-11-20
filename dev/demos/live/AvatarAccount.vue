<script setup lang="ts">
  import { ref } from 'vue';
  import { CAvatar, CDropdown } from '../../../src';
  import type { DropdownOption } from '../../../src';

  // The account menu at the end of a header: the avatar is its trigger.
  const OPTIONS: DropdownOption[] = [
    { key: 'profile', label: 'Profile', icon: 'user' },
    { key: 'settings', label: 'Settings', icon: 'settings' },
    { type: 'divider', key: 'divider' },
    { key: 'logout', label: 'Sign out', icon: 'logout' },
  ];

  const chosen = ref<string | null>(null);
</script>

<template>
  <div class="avatar-account">
    <CDropdown
      :options="OPTIONS"
      placement="bottom-end"
      label="Account"
      @select="(key) => (chosen = key)"
    >
      <CAvatar
        name="Camila Ortega"
        clickable
      />
    </CDropdown>
    <span class="avatar-account__note">
      {{ chosen ? `Chose: ${chosen}` : 'Click the avatar' }}
    </span>
  </div>
</template>

<style scoped>
  .avatar-account {
    display: flex;
    gap: var(--space-3);
    align-items: center;
  }

  .avatar-account__note {
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
