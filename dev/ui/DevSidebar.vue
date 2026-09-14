<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { MENU } from '../registry';
  import { navigate, route } from '../router';

  const filter = ref('');

  const items = computed(() =>
    MENU.filter((item) =>
      item.name.toLowerCase().includes(filter.value.toLowerCase()),
    ),
  );

  const ready = computed(() => items.value.filter((item) => item.hasDemo));
  const pending = computed(() => items.value.filter((item) => !item.hasDemo));
</script>

<template>
  <nav class="side">
    <input
      v-model="filter"
      type="search"
      class="side__filter"
      placeholder="Filter components"
      aria-label="Filter components"
    />

    <p class="side__group">Playground</p>

    <button
      v-for="item in ready"
      :key="item.name"
      type="button"
      class="side__item"
      :class="{ 'side__item--active': route === item.name }"
      @click="navigate(item.name)"
    >
      {{ item.name }}
    </button>

    <p
      v-if="pending.length"
      class="side__group"
    >
      No demo yet
    </p>

    <span
      v-for="item in pending"
      :key="item.name"
      class="side__item side__item--muted"
    >
      {{ item.name }}
    </span>
  </nav>
</template>

<style scoped>
  .side {
    position: sticky;
    top: 52px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 232px;
    height: calc(100vh - 52px);
    padding: var(--space-4);
    overflow-y: auto;
    border-right: var(--bw-hair) solid var(--border);
  }

  .side__filter {
    height: 30px;
    margin-bottom: var(--space-3);
    padding: 0 8px;
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    color: var(--fg-1);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--radius-sm);
  }

  .side__filter:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .side__group {
    margin: var(--space-4) 0 var(--space-2);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
  }

  .side__item {
    display: block;
    padding: 5px 8px;
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    text-align: left;
    color: var(--fg-2);
    cursor: pointer;
    background: transparent;
    border: none;
    border-left: var(--bw-base) solid transparent;
    border-radius: var(--radius-sm);
  }

  .side__item:hover {
    color: var(--fg-1);
    background: var(--hover-overlay);
  }

  .side__item--active {
    color: var(--primary);
    background: var(--row-selected);
    border-left-color: var(--row-selected-marker);
  }

  .side__item--muted {
    color: var(--fg-disabled);
    cursor: default;
  }

  .side__item--muted:hover {
    color: var(--fg-disabled);
    background: transparent;
  }
</style>
