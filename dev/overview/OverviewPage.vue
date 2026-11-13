<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import {
    CBadge,
    CButton,
    CCard,
    CInput,
    CPageHeader,
    CResult,
    CTooltip,
  } from '../../src';
  import { displayName } from '../names';
  import { DEMOS, MENU, PROGRESS } from '../registry';
  import OverviewArt from './OverviewArt.vue';

  const query = ref('');
  const search = ref<HTMLElement | null>(null);

  // The summary as plain text, for the tooltip: no code marks, no key caps.
  function plain(text: string): string {
    return text
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\[\[([^\]]*)\]\]/g, '$1')
      .replace(/\*\*([^*]*)\*\*/g, '$1');
  }

  function matches(name: string, needle: string): boolean {
    return (
      displayName(name).toLowerCase().includes(needle) ||
      name.toLowerCase().includes(needle)
    );
  }

  const groups = computed(() => {
    const needle = query.value.trim().toLowerCase();

    return MENU.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !needle || matches(item.name, needle),
      ),
    })).filter((group) => group.items.length > 0);
  });

  const found = computed(() =>
    groups.value.reduce((sum, group) => sum + group.items.length, 0),
  );

  // The page is a search: it opens with the cursor in the field. Not on a
  // touch screen, where that would throw the keyboard over the cards.
  onMounted(() => {
    if (window.matchMedia('(pointer: fine)').matches) {
      search.value?.querySelector('input')?.focus();
    }
  });
</script>

<template>
  <section class="ov">
    <CPageHeader title="Overview">
      <template #description>
        <p class="ov__lead">
          Every component of the kit, by what it is for:
          {{ PROGRESS.done }} of {{ PROGRESS.total }} built, the greyed ones are
          planned. A dot marks one the design owner has not reviewed yet: red
          for the newest.
        </p>
      </template>
    </CPageHeader>

    <div
      ref="search"
      class="ov__search"
    >
      <CInput
        v-model="query"
        type="search"
        icon="search"
        clearable
        label="Find a component"
        placeholder="Find a component: button, CSelect, upload…"
      />
    </div>

    <TransitionGroup
      tag="div"
      name="ov-move"
      class="ov__groups"
    >
      <section
        v-for="group in groups"
        :key="group.title"
        class="ov__group"
      >
        <h2 class="ov__group-title">
          {{ group.title }}
          <span class="ov__group-count">{{ group.items.length }}</span>
        </h2>

        <TransitionGroup
          tag="ul"
          name="ov-move"
          class="ov__grid"
        >
          <li
            v-for="item in group.items"
            :key="item.name"
            class="ov__cell"
          >
            <CTooltip
              :content="
                item.hasDemo ? plain(DEMOS[item.name].summary) : 'Planned'
              "
              :delay="600"
            >
              <a
                v-if="item.hasDemo"
                class="ov__card"
                :href="`#/${item.name}`"
              >
                <CCard
                  variant="strip"
                  flush
                >
                  <div class="ov__art"><OverviewArt :name="item.name" /></div>
                  <div class="ov__name">
                    <span class="ov__label">{{ displayName(item.name) }}</span>
                    <CBadge
                      v-if="item.toReview"
                      :type="item.isNew ? 'error' : 'warning'"
                      dot
                      title="Not reviewed yet"
                    />
                  </div>
                </CCard>
              </a>
              <div
                v-else
                class="ov__card ov__card--planned"
                tabindex="0"
              >
                <CCard
                  variant="strip"
                  flush
                >
                  <div class="ov__art"><OverviewArt :name="item.name" /></div>
                  <div class="ov__name">
                    <span class="ov__label">{{ displayName(item.name) }}</span>
                  </div>
                </CCard>
              </div>
            </CTooltip>
          </li>
        </TransitionGroup>
      </section>
    </TransitionGroup>

    <CResult
      v-if="found === 0"
      size="sm"
      :title="`No component called “${query.trim()}”`"
      description="Try a shorter word, or the code name: CSelect, CUploadDrop."
    >
      <template #actions>
        <CButton @click="query = ''">Show all</CButton>
      </template>
    </CResult>
  </section>
</template>

<style scoped>
  .ov__lead {
    margin: 0;
    font-size: var(--fs-base);
    line-height: 1.6;
    color: var(--fg-2);
  }

  .ov__search {
    max-width: 420px;
    margin: var(--space-5) 0 var(--space-2);
  }

  .ov__groups {
    position: relative;
  }

  .ov__group-title {
    display: flex;
    gap: var(--space-2);
    align-items: baseline;
    margin: var(--space-6) 0 var(--space-3);
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
  }

  .ov__group-count {
    font-weight: 400;
    letter-spacing: 0;
    color: var(--fg-3);
  }

  /* Small cards, many to a row: six on a wide screen, two on a phone. */
  .ov__grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: var(--space-3);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .ov__cell {
    min-width: 0;
  }

  .ov__cell > :deep(*) {
    display: block;
  }

  .ov__card {
    display: block;
    color: inherit;
    text-decoration: none;
    border-radius: var(--card-radius);
    outline: none;
    transition:
      box-shadow 0.15s ease,
      transform 0.15s ease;
  }

  .ov__card:hover {
    box-shadow: 0 0 0 var(--bw-hair) var(--input-border);
  }

  .ov__card:focus-visible {
    box-shadow: var(--focus-ring);
  }

  .ov__card--planned {
    cursor: default;
    opacity: 0.5;
  }

  .ov__card--planned:hover {
    box-shadow: none;
  }

  .ov__art {
    overflow: hidden;
    background: var(--bg-deep);
    border-radius: var(--card-radius) var(--card-radius) 0 0;
  }

  .ov__name {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    padding: var(--space-2) var(--space-3);
    font-size: var(--fs-sm);
    font-weight: 500;
  }

  .ov__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* The filter: cards that stay glide to their new places, new ones fade
     in; a card that goes leaves at once, so nothing overlaps. */
  .ov-move-move {
    transition: transform 0.24s cubic-bezier(0.2, 0, 0, 1);
  }

  .ov-move-enter-active {
    transition:
      opacity 0.2s ease,
      transform 0.24s cubic-bezier(0.2, 0, 0, 1);
  }

  .ov-move-enter-from {
    opacity: 0;
    transform: scale(0.96);
  }

  .ov-move-leave-active {
    display: none;
  }

  @media (max-width: 1279px) {
    .ov__grid {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }

  @media (max-width: 1023px) {
    .ov__grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  @media (max-width: 767px) {
    .ov__grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 479px) {
    .ov__grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ov-move-move,
    .ov-move-enter-active,
    .ov__card {
      transition: none;
    }
  }
</style>
