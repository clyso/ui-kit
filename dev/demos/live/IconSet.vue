<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CIcon, CInput, CResult, CText, ICON_NAMES } from '../../../src';

  // Every icon in an even grid, filtered by its name as it is typed.
  const query = ref('');

  const shown = computed(() => {
    const words = query.value.trim().toLowerCase();

    return words
      ? ICON_NAMES.filter((name) => name.includes(words))
      : ICON_NAMES;
  });
</script>

<template>
  <div class="icon-set">
    <CInput
      v-model="query"
      class="icon-set__search"
      placeholder="Find an icon by name"
      clearable
      aria-label="Find an icon by name"
    >
      <template #prefix>
        <CIcon name="search" />
      </template>
    </CInput>

    <ul
      v-if="shown.length"
      class="icon-set__grid"
    >
      <li
        v-for="name in shown"
        :key="name"
        class="icon-set__cell"
      >
        <CIcon
          :name="name"
          size="xl"
        />
        <CText
          class="icon-set__name"
          size="2xs"
          tone="muted"
          mono
        >
          {{ name }}
        </CText>
      </li>
    </ul>
    <CResult
      v-else
      size="sm"
      icon="search"
      :title="`No icon is named like “${query}”`"
    />
  </div>
</template>

<style scoped>
  .icon-set {
    display: grid;
    gap: var(--space-4);
    width: 100%;
  }

  .icon-set__search {
    max-width: 320px;
  }

  .icon-set__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
    gap: var(--space-2);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .icon-set__cell {
    display: grid;
    gap: var(--space-2);
    place-items: center;
    min-width: 0;
    padding: var(--space-4) var(--space-2) var(--space-3);
    color: var(--fg-1);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-sm);
  }

  .icon-set__name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
