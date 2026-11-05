<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CInput } from '../../src';
  import { GUIDES, GUIDE_PREFIX } from '../guides';
  import { MENU, PROGRESS } from '../registry';
  import { navigate, route } from '../router';

  const filter = ref('');

  // Every planned component, done or not: a component with no page yet is
  // greyed out in its group, so the menu shows how far the library is.
  const groups = computed(() =>
    MENU.map((group) => ({
      ...group,
      done: group.items.filter((item) => item.hasDemo).length,
      items: group.items.filter((item) =>
        item.name.toLowerCase().includes(filter.value.toLowerCase()),
      ),
    })).filter((group) => group.items.length > 0),
  );
</script>

<template>
  <nav class="side">
    <CInput
      v-model="filter"
      class="side__filter"
      type="search"
      size="sm"
      clearable
      placeholder="Button"
      label="Filter components"
    />

    <template v-if="!filter">
      <p class="side__group">Guides</p>

      <button
        v-for="item in GUIDES"
        :key="item.slug"
        type="button"
        class="side__item"
        :class="{ 'side__item--active': route === GUIDE_PREFIX + item.slug }"
        @click="navigate(GUIDE_PREFIX + item.slug)"
      >
        {{ item.title }}
      </button>
    </template>

    <p
      v-if="!filter"
      class="side__progress"
    >
      <span class="side__progress-bar"
        ><span
          class="side__progress-fill"
          :style="{ width: `${(PROGRESS.done / PROGRESS.total) * 100}%` }"
        ></span
      ></span>
      {{ PROGRESS.done }} of {{ PROGRESS.total }} components done
    </p>

    <template
      v-for="group in groups"
      :key="group.title"
    >
      <p class="side__group">
        {{ group.title }}
        <span class="side__count"
          >{{ group.done }}/{{
            MENU.find((entry) => entry.title === group.title)?.items.length
          }}</span
        >
      </p>

      <template
        v-for="item in group.items"
        :key="item.name"
      >
        <button
          v-if="item.hasDemo"
          type="button"
          class="side__item"
          :class="{ 'side__item--active': route === item.name }"
          :title="item.toReview ? 'Not reviewed yet' : undefined"
          @click="navigate(item.name)"
        >
          <span
            class="side__mark side__mark--done"
            :class="{ 'side__mark--review': item.toReview }"
            aria-hidden="true"
          ></span>
          {{ item.name }}
          <span
            v-if="item.toReview"
            class="side__sr"
            >, not reviewed yet</span
          >
        </button>

        <span
          v-else
          class="side__item side__item--muted"
          title="Not built yet"
          aria-disabled="true"
        >
          <span
            class="side__mark"
            aria-hidden="true"
          ></span>
          {{ item.name }}
          <span class="side__sr">, not built yet</span>
        </span>
      </template>
    </template>
  </nav>
</template>

<style scoped>
  .side {
    position: sticky;
    top: 52px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 232px;
    height: calc(100dvh - 52px);
    padding: var(--space-4);
    overflow-y: auto;
    border-right: var(--bw-hair) solid var(--border);
  }

  .side__filter {
    margin-bottom: var(--space-3);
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
    display: flex;
    gap: var(--space-2);
    align-items: center;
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

  /* Phone: a block of wrapping names above the page, not a column beside it. */
  @media (max-width: 767px) {
    .side {
      position: static;
      flex-flow: row wrap;
      gap: 2px var(--space-1);
      width: auto;
      height: auto;
      padding: var(--space-3) var(--space-4);
      overflow: visible;
      border-right: none;
      border-bottom: var(--bw-hair) solid var(--border);
    }

    .side__filter,
    .side__group {
      flex: 1 0 100%;
    }

    .side__group {
      margin: var(--space-2) 0 0;
    }
  }

  .side__progress {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: var(--space-2) 0 0;
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }

  .side__progress-bar {
    display: block;
    height: 4px;
    overflow: hidden;
    background: var(--bg-deep);
    border-radius: var(--radius-pill);
  }

  .side__progress-fill {
    display: block;
    height: 100%;
    background: var(--primary);
  }

  .side__count {
    float: right;
    font-weight: 400;
    letter-spacing: 0;
    color: var(--fg-3);
  }

  /* Done: a filled dot. Not built yet: an empty ring, greyed out. */
  .side__mark {
    flex: none;
    box-sizing: border-box;
    width: 7px;
    height: 7px;
    border: var(--bw-hair) solid var(--fg-disabled);
    border-radius: 50%;
  }

  .side__mark--done {
    background: var(--success);
    border-color: var(--success);
  }

  .side__mark--review {
    background: var(--warning);
    border-color: var(--warning);
  }

  .side__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
