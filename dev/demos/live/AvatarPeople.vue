<script setup lang="ts">
  import { CAvatar, CText } from '../../../src';

  const PEOPLE = [
    { name: 'Camila Ortega', role: 'SRE' },
    { name: 'Tobias Weber', role: 'Storage admin' },
    { name: 'flux-cd', role: 'GitOps', bot: true },
  ];
</script>

<template>
  <ul class="avatar-people">
    <li
      v-for="person in PEOPLE"
      :key="person.name"
    >
      <!-- The name is written beside it: the avatar is not read too. -->
      <CAvatar
        :name="person.name"
        :shape="person.bot ? 'square' : 'circle'"
        decorative
      />
      <span class="avatar-people__who">
        <CText
          tone="strong"
          strong
        >
          {{ person.name }}
        </CText>
        <CText
          size="sm"
          tone="muted"
        >
          {{ person.role }}<template v-if="person.bot"> · bot</template>
        </CText>
      </span>
    </li>
  </ul>
</template>

<style scoped>
  .avatar-people {
    display: grid;
    gap: var(--space-3);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .avatar-people li {
    display: flex;
    gap: var(--space-3);
    align-items: center;
  }

  .avatar-people__who {
    display: grid;
    line-height: 1.4;
  }
</style>
