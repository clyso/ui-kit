<script setup lang="ts" generic="K extends Key">
  import { computed, nextTick, ref, useId, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocaleCode } from '../../i18n/useLocale';
  import type { Key } from '../../types/key';
  import type { TabItem } from '../../types/tabs';
  import CBadge from '../CBadge/CBadge.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ HTMLAttributes & {
        /** The tabs, in the order they are shown. */
        items: TabItem<K>[];

        /** The accessible name of the row of tabs, read by screen readers. Say what the tabs switch between. */
        ariaLabel?: string;

        /**
         * What the arrow keys do. `automatic`: they open each tab they move
         * to; use it when the content is shown at once. `manual`: they only
         * move the focus, and Enter or Space opens the focused tab; use it
         * for tabs that open pages (one route each), so moving across the
         * tabs does not load each page.
         */
        activationMode?: 'automatic' | 'manual';
      }
    >(),
    {
      ariaLabel: undefined,
      activationMode: 'automatic',
    },
  );

  /** The key of the open tab. */
  const active = defineModel<K>({ required: true });

  defineSlots<{
    /**
     * The content of the open tab, shown below the tabs. On a switch, the
     * old content fades out and the new one fades in. Without this slot,
     * only the row of tabs is shown, and the app draws the content itself.
     */
    default?: (props: { active: K }) => unknown;
  }>();

  const baseId = useId();

  // Counts in the app's language; in English while it set none, as before.
  const localeCode = useLocaleCode();
  const tabId = (key: K) => `${baseId}-tab-${encodeURIComponent(String(key))}`;
  const panelId = `${baseId}-panel`;

  const list = ref<HTMLElement | null>(null);

  const enabled = computed(() => props.items.filter((tab) => !tab.disabled));

  // The one tab in the Tab order: the open one, or the first that can be.
  const focusKey = computed(() =>
    enabled.value.some((tab) => tab.key === active.value)
      ? active.value
      : enabled.value[0]?.key,
  );

  function choose(tab: TabItem<K>): void {
    if (!tab.disabled) {
      active.value = tab.key;
    }
  }

  function focusTab(key: K): void {
    list.value
      ?.querySelector<HTMLElement>(`#${CSS.escape(tabId(key))}`)
      ?.focus();
  }

  // Arrows move and open, as WAI-ARIA's tabs with automatic activation:
  // what is focused is what is shown. With manual activation they only
  // move, from the focused tab; Enter or Space presses it, which opens it.
  function onKeydown(event: KeyboardEvent): void {
    const keys = enabled.value.map((tab) => tab.key);
    const focused = keys.findIndex(
      (key) => tabId(key) === (event.target as HTMLElement | null)?.id,
    );
    const at = focused === -1 ? keys.indexOf(focusKey.value ?? '') : focused;
    let next: K | undefined;

    switch (event.key) {
      case 'ArrowRight':
        next = keys[(at + 1) % keys.length];
        break;

      case 'ArrowLeft':
        next = keys[(at - 1 + keys.length) % keys.length];
        break;

      case 'Home':
        next = keys[0];
        break;

      case 'End':
        next = keys.at(-1);
        break;

      default:
        return;
    }

    event.preventDefault();

    if (next !== undefined) {
      if (props.activationMode === 'automatic') {
        active.value = next;
      }

      void nextTick(() => focusTab(next));
    }
  }

  // A row wider than its box scrolls sideways; the open tab is kept in view.
  watch(
    active,
    async (key) => {
      await nextTick();
      list.value
        ?.querySelector<HTMLElement>(`#${CSS.escape(tabId(key))}`)
        ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    },
    { flush: 'post' },
  );
</script>

<template>
  <div class="c-tabs">
    <div
      ref="list"
      class="c-tabs__list"
      role="tablist"
      :aria-label="ariaLabel"
      @keydown="onKeydown"
    >
      <button
        v-for="tab in items"
        :id="tabId(tab.key)"
        :key="tab.key"
        type="button"
        role="tab"
        class="c-tabs__tab"
        :class="{ 'c-tabs__tab--active': tab.key === active }"
        :aria-selected="tab.key === active"
        :aria-controls="$slots.default ? panelId : undefined"
        :aria-disabled="tab.disabled || undefined"
        :tabindex="tab.key === focusKey ? 0 : -1"
        @click="choose(tab)"
      >
        <!-- The label over a hidden copy in the open tab's weight: a tab is
             as wide as its bold label from the start, so opening it moves
             nothing in the row. -->
        <span class="c-tabs__label">
          <span class="c-tabs__text">{{ tab.label }}</span>
          <span
            class="c-tabs__sizer"
            aria-hidden="true"
            >{{ tab.label }}</span
          >
        </span>
        <CBadge
          v-if="tab.countColor && tab.count"
          class="c-tabs__badge"
          :color="tab.countColor"
          :value="tab.count"
        />
        <!-- A count still loading keeps its room with a skeleton, so the
             room reads as "coming", not as a gap. -->
        <CSkeleton
          v-else-if="tab.count === null"
          class="c-tabs__count"
          tag="span"
          width="1.5ch"
          height="0.75em"
        />
        <!-- A coloured count shows only above zero: nothing waits. -->
        <span
          v-else-if="tab.count !== undefined && !tab.countColor"
          class="c-tabs__count"
          >{{ tab.count.toLocaleString(localeCode ?? 'en') }}</span
        >
      </button>
    </div>

    <Transition
      v-if="$slots.default"
      name="c-tabs-fade"
      mode="out-in"
    >
      <div
        :id="panelId"
        :key="active"
        class="c-tabs__panel"
        role="tabpanel"
        :aria-labelledby="tabId(active)"
        tabindex="0"
      >
        <slot :active="active"></slot>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
  /* A layer of its own: a focused tab rises over its neighbours, never
     over what is outside the tabs, such as a page's sticky bar. */
  .c-tabs {
    isolation: isolate;
    min-width: 0;
  }

  /* An underline row: the open tab's rule sits on the row's own. */
  /* The row's rule is drawn inside it, under the tabs: a border with the
     tabs overlapping it by a pixel made the row scroll a pixel up and down. */
  .c-tabs__list {
    display: flex;
    gap: var(--tabs-gap);
    overflow: auto hidden;
    scrollbar-width: none;
    box-shadow: inset 0 calc(-1 * var(--bw-hair)) 0 var(--tabs-line);
  }

  .c-tabs__list::-webkit-scrollbar {
    display: none;
  }

  /* Cut short only where the tabs share a narrow row. */
  .c-tabs__label {
    display: inline-flex;
    flex-direction: column;
    min-width: var(--tabs-label-min);
    overflow: hidden;
  }

  .c-tabs__text {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .c-tabs__sizer {
    height: 0;
    overflow: hidden;
    font-weight: var(--tabs-active-weight);
    visibility: hidden;
    user-select: none;
  }

  .c-tabs__tab {
    display: inline-flex;
    flex: var(--tabs-tab-flex);
    min-width: 0;
    gap: var(--tabs-count-gap);
    align-items: center;
    box-sizing: border-box;
    height: var(--tabs-h);
    padding: 0 var(--tabs-pad-x);
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    white-space: nowrap;
    color: var(--tabs-fg);
    cursor: pointer;
    background: transparent;
    border: 0;
    border-bottom: var(--bw-base) solid transparent;
    border-radius: var(--tabs-radius) var(--tabs-radius) 0 0;
    transition:
      background-color 120ms var(--ease-out-soft, ease-out),
      color 120ms,
      border-color 120ms;
  }

  .c-tabs__tab:hover {
    color: var(--tabs-fg-hover);
    background: var(--tabs-bg-hover);
    outline: var(--tabs-outline-hover, none);
    outline-offset: calc(-1 * var(--bw-base));
  }

  .c-tabs__tab:active {
    color: var(--tabs-fg-press, var(--tabs-fg-hover));
    background: var(--tabs-bg-press);
    outline: none;
  }

  .c-tabs__tab:focus-visible {
    z-index: 1;
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  .c-tabs__tab--active {
    font-weight: var(--tabs-active-weight);
    color: var(--tabs-active-fg);
    border-bottom: var(--tabs-active-rule);
  }

  .c-tabs__tab[aria-disabled='true'] {
    color: var(--tabs-fg-disabled);
    text-decoration: var(--tabs-disabled-decoration, none);
    pointer-events: none;
    opacity: var(--tabs-disabled-opacity, 1);
  }

  .c-tabs__count {
    flex: none;
    min-width: 1ch;
    font-size: var(--d-text-sm);
    font-variant-numeric: tabular-nums;
    color: var(--tabs-count-fg);
  }

  .c-tabs__tab:hover .c-tabs__count,
  .c-tabs__tab--active .c-tabs__count {
    color: var(--tabs-count-fg-on, var(--tabs-count-fg));
  }

  .c-tabs__tab[aria-disabled='true'] .c-tabs__count {
    color: inherit;
  }

  .c-tabs__panel {
    outline: none;
  }

  .c-tabs__panel:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-tabs-fade-enter-active,
  .c-tabs-fade-leave-active {
    transition: opacity var(--dur-fast) var(--ease-precise);
  }

  .c-tabs-fade-enter-from,
  .c-tabs-fade-leave-to {
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .c-tabs-fade-enter-active,
    .c-tabs-fade-leave-active {
      transition: none;
    }
  }

  /* Forced colours draw every tab's transparent rule: only the open tab
     keeps one, in the system's highlight. */
  @media (forced-colors: active) {
    .c-tabs__tab {
      border-bottom-color: Canvas;
    }

    .c-tabs__tab--active {
      border-bottom-color: Highlight;
    }
  }
</style>
