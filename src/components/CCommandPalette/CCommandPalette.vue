<script setup lang="ts">
  import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
  import CKbd from '../CKbd/CKbd.vue';
  import { isPageHeld, showModalOnTop } from '../../helpers/overlay';
  import {
    provideOverlayLayer,
    useOverlayTarget,
  } from '../../composables/useOverlayLayer';
  import { useScrollLock } from '../../composables/useScrollLock';
  import type {
    SelectEntry,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import { useBound } from '../../helpers/model';
  import SearchList from './SearchList.vue';

  interface Props {
    /** What can be found: a select's options, groups and all ("Recent", "All clusters"). */
    options: SelectEntry[];

    /** The search field's placeholder; it also names the field and the dialog. */
    placeholder?: string;

    /** Whether a row matches what was typed. Left out, the label and the description are searched. */
    filterMethod?: (option: SelectOption, search: string) => boolean;

    /**
     * ⌘K or Ctrl+K opens and closes it from anywhere on the page. Off
     * where the app binds its own key.
     */
    hotkey?: boolean;

    /** How many rows match, of all, at the field's end. On by default: the palette is for long lists. */
    showCount?: boolean;

    /**
     * `md` rows for pages and commands, with their icons; `sm` for a long
     * list of things (clusters, buckets). Every row takes it, the recent
     * ones too.
     */
    size?: 'md' | 'sm';

    /**
     * Shown while nothing is typed, as their own group over the options:
     * the pages or items opened lately, newest first. The app keeps them,
     * and drops one on `remove-recent`: its button, or Delete on the lit
     * row.
     */
    recent?: SelectOption[];

    /** The recent group's heading. */
    recentText?: string;

    /** In the recent group when it is empty. Left out, the group is not shown. */
    recentEmptyText?: string;

    /** Accessible name of a recent row's remove button. */
    removeRecentLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    placeholder: 'Search',
    filterMethod: undefined,
    hotkey: true,
    showCount: true,
    size: 'md',
    recent: undefined,
    recentText: 'Recent',
    recentEmptyText: undefined,
    removeRecentLabel: 'Remove from recent',
  });

  /** Open or closed. */
  const show = defineModel<boolean>('show', { default: false });

  /** The value that carries a tick: where the user is now. */
  const model = defineModel<SelectValue | null>({ default: null });
  const bound = useBound();

  /** What is typed; it starts empty each time the palette opens. */
  const search = defineModel<string>('search', { default: '' });

  const emit = defineEmits<{
    /** A row was chosen; the palette has closed. */
    select: [value: SelectValue, option: SelectOption];
    /** A recent row's remove button was pressed: drop it from `recent`. */
    'remove-recent': [value: SelectValue, option: SelectOption];
  }>();

  defineSlots<{
    /** A row's content in place of its label and description. */
    option?: (props: {
      option: SelectOption;
      selected: boolean;
      active: boolean;
    }) => unknown;
    /** Shown when nothing matches. */
    empty?: (props: { search: string }) => unknown;
  }>();

  const dialog = ref<HTMLDialogElement | null>(null);
  const dialogId = useId();

  // Where it opens: the body, or a scoped config provider's layer, so it
  // takes that provider's theme as a modal does.
  const overlayTarget = useOverlayTarget();

  provideOverlayLayer(dialogId);
  const scroll = useScrollLock();

  watch(
    show,
    async (isOpen) => {
      if (isOpen) {
        search.value = '';
        await nextTick();
        showModalOnTop(dialog.value);
        scroll.lock();
      } else {
        dialog.value?.close();
        scroll.unlock();
      }
    },
    { immediate: true },
  );

  function onSelect(value: SelectValue, option: SelectOption): void {
    show.value = false;
    emit('select', value, option);
  }

  // Esc is the palette's to handle, so the browser never closes the dialog
  // behind the model's back.
  function onDialogKeydown(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !event.isComposing
    ) {
      event.preventDefault();
      show.value = false;
    }
  }

  function onCancel(event: Event): void {
    event.preventDefault();
    show.value = false;
  }

  function onNativeClose(): void {
    if (show.value) {
      show.value = false;
    }
  }

  // Only a click that starts and ends outside the panel closes it.
  let pressedOutside = false;

  function onPointerdown(event: PointerEvent): void {
    pressedOutside = event.target === dialog.value;
  }

  function onClick(event: MouseEvent): void {
    if (event.target === dialog.value && pressedOutside) {
      show.value = false;
    }

    pressedOutside = false;
  }

  function onKeydown(event: KeyboardEvent): void {
    if (
      props.hotkey &&
      (event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === 'k'
    ) {
      // Over another open dialog or panel it does not open, and the key is
      // left to the browser: that one has the page until it closes.
      if (!show.value && isPageHeld()) {
        return;
      }

      event.preventDefault();
      show.value = !show.value;
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown));
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    dialog.value?.close();
  });
</script>

<template>
  <Teleport
    :to="overlayTarget"
    defer
  >
    <dialog
      v-if="show"
      :id="dialogId"
      ref="dialog"
      class="c-command-palette"
      :aria-label="placeholder"
      @keydown="onDialogKeydown"
      @cancel="onCancel"
      @close="onNativeClose"
      @pointerdown="onPointerdown"
      @click="onClick"
    >
      <div class="c-command-palette__panel">
        <!-- The list ticks a row only when the palette's value is bound:
             a search that only goes somewhere has no ticks. -->
        <SearchList
          v-bind="
            bound()
              ? {
                  modelValue: model,
                  'onUpdate:modelValue': (value: SelectValue | null) =>
                    (model = value),
                }
              : {}
          "
          v-model:search="search"
          :options="options"
          :placeholder="placeholder"
          :filter-method="filterMethod"
          :show-count="showCount"
          :size="size"
          :recent="recent"
          :recent-text="recentText"
          :recent-empty-text="recentEmptyText"
          :remove-recent-label="removeRecentLabel"
          :max-height="400"
          autofocus
          @select="onSelect"
          @remove-recent="
            (value: SelectValue, option: SelectOption) =>
              emit('remove-recent', value, option)
          "
        >
          <template
            v-if="$slots.option"
            #option="row"
          >
            <slot
              name="option"
              v-bind="row"
            ></slot>
          </template>
          <template
            v-if="$slots.empty"
            #empty="state"
          >
            <slot
              name="empty"
              :search="state.search"
            ></slot>
          </template>
        </SearchList>

        <div
          class="c-command-palette__foot"
          aria-hidden="true"
        >
          <span><CKbd keys="up" /><CKbd keys="down" />move</span>
          <span><CKbd keys="enter" />open</span>
          <span><CKbd keys="esc" />close</span>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
  /* Held high rather than centred: the list grows down from where the eye
     already is. */
  .c-command-palette {
    box-sizing: border-box;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    padding: var(--palette-top) var(--space-4) var(--space-4);
    margin: 0;
    /* Clipped, not hidden: the browser scrolls a hidden box to show what
       opening focuses, which cancels the panel's rise. */
    overflow: clip;
    color: var(--palette-fg);
    background: transparent;
    border: none;
  }

  .c-command-palette[open] {
    display: flex;
    align-items: flex-start;
    justify-content: center;
  }

  .c-command-palette::backdrop {
    background: var(--modal-scrim, rgba(7, 11, 24, 0.24));
    backdrop-filter: blur(var(--modal-blur, 4px));
  }

  .c-command-palette__panel {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: min(var(--palette-width), 100%);
    max-height: 100%;
    overflow: hidden;
    /* The search field's rule and the foot's are one line. */
    --dropdown-sep: var(--palette-sep);
    /* A palette's search is its headline: taller than a form field. */
    --search-list-search-h: var(--palette-search-h);
    --search-list-search-fs: var(--palette-search-fs);
    --search-list-row-h: var(--palette-row-h);

    background: var(--palette-bg);
    border: var(--palette-frame);
    border-radius: var(--palette-radius);
    box-shadow: var(--palette-shadow);
    animation: c-palette-in var(--dur-base) var(--ease-precise);
  }

  .c-command-palette__panel > :first-child {
    min-height: 0;
  }

  .c-command-palette__foot {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 20px;
    /* As tall as a row of the list: the keys sit in it with room. */
    box-sizing: border-box;
    align-items: center;
    min-height: var(--palette-foot-h);
    padding: var(--space-2) var(--space-4);
    font-family: var(--font-sans);
    font-size: var(--d-text-sm);
    color: var(--palette-foot-fg);
    border-top: var(--bw-hair) solid var(--palette-sep);
  }

  /* The keys as plates, as everywhere in the kit (the DS draws them as
     text here). */
  .c-command-palette__foot > span {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }

  /* No keyboard to hint at on a phone. */
  @media (hover: none) and (pointer: coarse) {
    .c-command-palette__foot {
      display: none;
    }
  }

  @keyframes c-palette-in {
    from {
      opacity: 0;
      transform: translateY(-6px) scale(0.98);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-command-palette__panel {
      animation: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .c-command-palette::backdrop {
      backdrop-filter: none;
    }
  }
</style>
