<script setup lang="ts">
  import {
    computed,
    nextTick,
    onActivated,
    onBeforeUnmount,
    onDeactivated,
    ref,
    useAttrs,
    useId,
    watch,
  } from 'vue';
  import type { DialogHTMLAttributes } from 'vue';
  import CKbd from '../CKbd/CKbd.vue';
  import { isPageHeld, showModalOnTop } from '../../helpers/overlay';
  import {
    provideOverlayLayer,
    useOverlayTarget,
  } from '../../composables/useOverlayLayer';
  import { useDialogDismiss } from '../../composables/useModalDialog';
  import { usePageKeydown } from '../../composables/usePageKeydown';
  import { useScrollLock } from '../../composables/useScrollLock';
  import type {
    SelectEntry,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import { useBound } from '../../helpers/model';
  import { useLocale } from '../../i18n/useLocale';
  import SearchList from './SearchList.vue';

  // Attributes (an id, a test id, aria-*, a class) go to the `<dialog>`: it
  // is drawn in the overlay layer, so there is no root for them to fall to.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`DialogHTMLAttributes`), `class` and `style` go to the
  // `<dialog>`: the layer over the whole window that holds the panel. It exists
  // only while the palette is open.
  interface Props extends /* @vue-ignore */ Omit<
    DialogHTMLAttributes,
    'placeholder' | 'open' | 'onSelect'
  > {
    /**
     * What can be found, in the same format as a select's options, groups
     * included ("Recent", "All clusters").
     */
    options: SelectEntry[];

    /**
     * The placeholder of the search field; it is also the accessible name of
     * the field and the dialog. When left out, the locale's text is used
     * ("Search" in English).
     */
    placeholder?: string;

    /**
     * Decides whether a row matches what was typed. When left out, the label
     * and the description are searched.
     */
    filterMethod?: (option: SelectOption, search: string) => boolean;

    /**
     * Lets ⌘K (Ctrl+K outside a Mac) open and close the palette from anywhere
     * on the page. Turn it off when the app binds its own key.
     */
    hotkey?: boolean;

    /**
     * Shows at the end of the field how many rows match, out of all rows. On by
     * default, because the palette is meant for long lists.
     */
    showCount?: boolean;

    /**
     * The row size: `md` for pages and commands, with their icons; `sm` for a
     * long list of things (clusters, buckets). All rows use it, the recent ones
     * too.
     */
    size?: 'md' | 'sm';

    /**
     * The pages or items opened lately, newest first. They show as a group of
     * their own above the options while nothing is typed. The app keeps this
     * list and removes an item on `remove-recent`, which the row's remove
     * button or Delete on the highlighted row emits.
     */
    recent?: SelectOption[];

    /**
     * The heading of the recent group. When left out, the locale's text is used
     * ("Recent" in English).
     */
    recentText?: string;

    /**
     * The text shown in the recent group when it is empty. When left out, an
     * empty group is not shown.
     */
    recentEmptyText?: string;

    /**
     * The accessible name of the remove button on a recent row. When left out,
     * the locale's text is used ("Remove from recent" in English).
     */
    removeRecentLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    placeholder: undefined,
    filterMethod: undefined,
    hotkey: true,
    showCount: true,
    size: 'md',
    recent: undefined,
    recentText: undefined,
    recentEmptyText: undefined,
    removeRecentLabel: undefined,
  });

  /** Whether the palette is open (`v-model:show`). */
  const show = defineModel<boolean>('show', { default: false });

  /** The value whose row is ticked: where the user is now (`v-model`). */
  const model = defineModel<SelectValue | null>({ default: null });
  const bound = useBound();

  /**
   * The text typed in the search field (`v-model:search`). It is empty each
   * time the palette opens.
   */
  const search = defineModel<string>('search', { default: '' });

  const emit = defineEmits<{
    /** Emitted when the user chooses a row, after the palette has closed. */
    select: [value: SelectValue, option: SelectOption];
    /**
     * Emitted when the remove button of a recent row is pressed (or Delete on
     * it). Remove the item from `recent`.
     */
    'remove-recent': [value: SelectValue, option: SelectOption];
  }>();

  defineSlots<{
    /** Your own content for a row, in place of its label and description. */
    option?: (props: {
      option: SelectOption;
      selected: boolean;
      active: boolean;
    }) => unknown;
    /** Content shown when nothing matches what was typed. */
    empty?: (props: { search: string }) => unknown;
  }>();

  const locale = useLocale();

  const searchName = computed(
    () => props.placeholder ?? locale.value.commandPalette.placeholder,
  );

  const dialog = ref<HTMLDialogElement | null>(null);
  const attrs = useAttrs();
  const ownId = useId();
  // The app's `id`, when it gives one: the floating parts inside find their
  // layer by it.
  const dialogId = computed(() => (attrs.id as string | undefined) || ownId);

  // Where it opens: the body, or a scoped config provider's layer, so it
  // takes that provider's theme as a modal does.
  const overlayTarget = useOverlayTarget();

  provideOverlayLayer(dialogId);
  const scroll = useScrollLock();

  // On a page kept by `<KeepAlive>` and left: an open palette leaves the
  // top layer with its page, so the next one is not held under it, and
  // opens again when the page is back.
  let away = false;
  let openOnReturn = false;

  function openDialog(): void {
    if (away) {
      openOnReturn = true;

      return;
    }

    showModalOnTop(dialog.value);
    scroll.lock();
  }

  watch(
    show,
    async (isOpen) => {
      if (isOpen) {
        search.value = '';
        await nextTick();
        openDialog();
      } else {
        openOnReturn = false;
        dialog.value?.close();
        scroll.unlock();
      }
    },
    { immediate: true },
  );

  onDeactivated(() => {
    away = true;

    if (dialog.value?.open) {
      openOnReturn = true;
      dialog.value.close();
      scroll.unlock();
    }
  });

  onActivated(() => {
    away = false;

    if (openOnReturn) {
      openOnReturn = false;
      openDialog();
    }
  });

  function onSelect(value: SelectValue, option: SelectOption): void {
    show.value = false;
    emit('select', value, option);
  }

  // Esc, a click outside and the browser's own ways to close it close the
  // palette as they close a modal.
  const { events } = useDialogDismiss({
    dialog,
    show,
    // Closed by its page leaving, it is still open by its model.
    isOpen: () => show.value && !away,
  });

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

  usePageKeydown(onKeydown);
  onBeforeUnmount(() => dialog.value?.close());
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
      :aria-label="searchName"
      v-bind="$attrs"
      v-on="events"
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
          :placeholder="searchName"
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
          <span
            ><CKbd keys="up" /><CKbd keys="down" />{{
              locale.commandPalette.hintMove
            }}</span
          >
          <span><CKbd keys="enter" />{{ locale.commandPalette.hintOpen }}</span>
          <span><CKbd keys="esc" />{{ locale.commandPalette.hintClose }}</span>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<!-- The dialog the panel sits in, shared with CModal and CDrawer. -->
<style src="../CModal/dialog.css"></style>

<style scoped>
  /* Held high rather than centred: the list grows down from where the eye
     already is. */
  .c-command-palette {
    padding: var(--palette-top) var(--space-4) var(--space-4);
    color: var(--palette-fg);
  }

  .c-command-palette[open] {
    align-items: flex-start;
    justify-content: center;
  }

  .c-command-palette::backdrop {
    background: var(--modal-scrim);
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
    gap: var(--palette-foot-gap);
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
    gap: var(--space-1);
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
      transform: translateY(var(--palette-enter-y)) scale(0.98);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-command-palette__panel {
      animation: none;
    }
  }
</style>
