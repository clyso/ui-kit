<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, useId, watch } from 'vue';
  import type {
    SelectEntry,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import CIcon from '../CIcon/CIcon.vue';

  interface Props {
    /** The rows, as a select's options: `value`, `label`, `description`, `disabled`; groups with a heading. */
    options: SelectEntry[];

    /** The search field's placeholder; it also names the field. */
    placeholder?: string;

    /**
     * Whether a row matches what was typed. Left out, the label and the
     * description are searched, ignoring case. Return `true` always for a
     * list the app narrows itself, through `v-model:query`.
     */
    filter?: (option: SelectOption, query: string) => boolean;

    /** The tallest the rows get before they scroll, in pixels. */
    maxHeight?: number;

    /** Puts the caret in the search field when the list appears: in a popover or a dialog. */
    autofocus?: boolean;

    /** How many rows match, of all, at the field's end ("2/122"): for a long list. */
    showCount?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    placeholder: 'Search',
    filter: undefined,
    maxHeight: 320,
    autofocus: false,
    showCount: false,
  });

  /** The value that carries a tick: where the user is now. */
  const model = defineModel<SelectValue | null>({ default: null });

  /** What is typed. Bind it to search on the server. */
  const query = defineModel<string>('query', { default: '' });

  const emit = defineEmits<{
    /** A row was chosen, by click or Enter. Not emitted for a disabled one. */
    select: [value: SelectValue, option: SelectOption];
  }>();

  defineSlots<{
    /** A row's content in place of its label and description. */
    option?: (props: {
      option: SelectOption;
      selected: boolean;
      active: boolean;
    }) => unknown;
    /** Shown when nothing matches. */
    empty?: (props: { query: string }) => unknown;
  }>();

  const listId = useId();
  const input = ref<HTMLInputElement | null>(null);

  onMounted(() => {
    if (props.autofocus) {
      input.value?.focus({ preventScroll: true });
    }
  });

  function matches(option: SelectOption): boolean {
    const typed = query.value.trim().toLowerCase();

    if (props.filter) {
      return props.filter(option, query.value.trim());
    }

    return (
      typed === '' ||
      option.label.toLowerCase().includes(typed) ||
      !!option.description?.toLowerCase().includes(typed)
    );
  }

  interface Row {
    option: SelectOption;
    /** Its place among the rows shown: the cursor and the ids go by it. */
    index: number;
  }

  interface Section {
    key: string;
    /** The group's heading; `undefined` for rows outside a group. */
    label?: string;
    rows: Row[];
  }

  /** What is shown: groups keep their heading while one of their rows matches. */
  const sections = computed<Section[]>(() => {
    let index = 0;
    const toRows = (options: SelectOption[]): Row[] =>
      options.filter(matches).map((option) => ({ option, index: index++ }));

    return props.options.flatMap((entry, at): Section[] => {
      const rows = toRows(entry.type === 'group' ? entry.children : [entry]);

      if (rows.length === 0) {
        return [];
      }

      return entry.type === 'group'
        ? [{ key: `g-${entry.key}`, label: entry.label, rows }]
        : [{ key: `o-${at}`, rows }];
    });
  });

  const rows = computed(() => sections.value.flatMap((each) => each.rows));

  const total = computed(
    () =>
      props.options.flatMap((entry) =>
        entry.type === 'group' ? entry.children : [entry],
      ).length,
  );

  const enabled = computed(() =>
    rows.value.filter((row) => !row.option.disabled),
  );

  /** The row the cursor is on, by its place; -1 for none. */
  const active = ref(-1);
  // The value under the cursor, so new options can find it again.
  let activeValue: SelectValue | undefined;

  // Whether the user moved the cursor since the query last changed. Only
  // then is it kept on its row when the options change: results that
  // arrive for what was typed put it on their first match.
  let moved = false;

  function place(row: Row | undefined): void {
    active.value = row?.index ?? -1;
    activeValue = row?.option.value;
  }

  const activeRow = computed(() => rows.value[active.value]);

  function idOf(row: Row): string {
    return `${listId}-${row.index}`;
  }

  const list = ref<HTMLElement | null>(null);

  // Only the list scrolls to the cursor, never the page around it.
  async function reveal(): Promise<void> {
    await nextTick();

    const box = list.value;
    const element = activeRow.value
      ? document.getElementById(idOf(activeRow.value))
      : null;

    if (!box || !element) {
      return;
    }

    const top = element.offsetTop;
    const bottom = top + element.offsetHeight;

    if (top < box.scrollTop) {
      box.scrollTop = top;
    } else if (bottom > box.scrollTop + box.clientHeight) {
      box.scrollTop = bottom - box.clientHeight;
    }
  }

  // The tick's row when nothing is typed, the first match when something is.
  function resetCursor(): void {
    const ticked =
      query.value.trim() === ''
        ? enabled.value.find((row) => row.option.value === model.value)
        : undefined;

    place(ticked ?? enabled.value[0]);
    void reveal();
  }

  // Typing moves the cursor to the first match. New options (a refresh)
  // keep it on the same value while that is still there.
  watch([rows, query], ([, typed], [, before]) => {
    if (typed !== before) {
      moved = false;
    }

    const kept =
      moved && activeValue !== undefined
        ? enabled.value.find((row) => row.option.value === activeValue)
        : undefined;

    if (kept) {
      place(kept);
    } else {
      resetCursor();
    }
  });

  resetCursor();

  function step(delta: number): void {
    const candidates = enabled.value;

    if (candidates.length === 0) {
      return;
    }

    const at = candidates.findIndex((row) => row.index === active.value);

    place(candidates[(at + delta + candidates.length) % candidates.length]);
    moved = true;
    void reveal();
  }

  function choose(option: SelectOption): void {
    if (option.disabled) {
      return;
    }

    model.value = option.value;
    emit('select', option.value, option);
  }

  function onKeydown(event: KeyboardEvent): void {
    // A key that picks a word in an input method is not the list's.
    if (event.isComposing || event.keyCode === 229) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        step(1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        step(-1);
        break;

      case 'Enter':
        if (activeRow.value) {
          event.preventDefault();
          choose(activeRow.value.option);
        }

        break;
    }
  }

  function onPoint(row: Row): void {
    if (!row.option.disabled) {
      place(row);
      moved = true;
    }
  }

  defineExpose({
    /** Puts the caret in the search field. */
    focus: () => input.value?.focus(),
  });
</script>

<template>
  <div class="c-search-list">
    <div class="c-search-list__search">
      <CIcon
        class="c-search-list__icon"
        name="search"
      />
      <input
        ref="input"
        v-model="query"
        class="c-search-list__input"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="true"
        :aria-controls="listId"
        :aria-activedescendant="activeRow ? idOf(activeRow) : undefined"
        :aria-label="placeholder"
        :placeholder="placeholder"
        :autofocus="autofocus"
        autocomplete="off"
        spellcheck="false"
        @keydown="onKeydown"
      />
      <span
        v-if="showCount"
        class="c-search-list__count"
        aria-live="polite"
        >{{ rows.length }}/{{ total }}</span
      >
    </div>

    <div
      :id="listId"
      ref="list"
      class="c-search-list__list"
      role="listbox"
      :aria-label="placeholder"
      :style="{ maxHeight: `${maxHeight}px` }"
    >
      <div
        v-for="section in sections"
        :key="section.key"
        :role="section.label === undefined ? 'presentation' : 'group'"
        :aria-label="section.label"
      >
        <div
          v-if="section.label !== undefined"
          class="c-search-list__group"
          aria-hidden="true"
        >
          {{ section.label }}
        </div>
        <div
          v-for="row in section.rows"
          :id="idOf(row)"
          :key="row.index"
          class="c-search-list__option"
          :class="{
            'c-search-list__option--active': row.index === active,
            'c-search-list__option--selected': row.option.value === model,
            'c-search-list__option--disabled': row.option.disabled,
          }"
          role="option"
          :aria-selected="row.option.value === model"
          :aria-disabled="row.option.disabled || undefined"
          @pointermove="onPoint(row)"
          @mousedown.prevent
          @click="choose(row.option)"
        >
          <slot
            name="option"
            :option="row.option"
            :selected="row.option.value === model"
            :active="row.index === active"
          >
            <span class="c-search-list__label">{{ row.option.label }}</span>
            <span
              v-if="row.option.description"
              class="c-search-list__desc"
              >{{ row.option.description }}</span
            >
          </slot>
          <CIcon
            class="c-search-list__tick"
            name="check"
          />
        </div>
      </div>

      <div
        v-if="rows.length === 0"
        class="c-search-list__empty"
        role="presentation"
      >
        <slot
          name="empty"
          :query="query"
          >{{
            query.trim() === ''
              ? 'Nothing here yet.'
              : `Nothing matches “${query.trim()}”.`
          }}</slot
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* No frame of its own: it fills a popover, a dialog or a card. The focus
     stays in the field; the arrows walk a cursor through the rows. */
  .c-search-list {
    display: flex;
    flex-direction: column;
    min-width: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.35;
  }

  .c-search-list__search {
    --icon-size: 16px;

    display: flex;
    gap: var(--space-2);
    align-items: center;
    height: var(--d-input-h);
    padding: 0 var(--d-input-px);
    color: var(--search-list-icon-fg);
    border-bottom: var(--bw-hair) solid var(--dropdown-sep);
  }

  .c-search-list__icon {
    flex: none;
  }

  .c-search-list__input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    font: inherit;
    color: var(--inp-fg);
    background: none;
    border: none;
    outline: none;
  }

  .c-search-list__input::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  .c-search-list__count {
    flex: none;
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    color: var(--search-list-meta-fg);
  }

  .c-search-list__list {
    position: relative;
    padding: var(--dropdown-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .c-search-list__group {
    padding: var(--space-2) var(--d-input-px) var(--space-1);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--dropdown-meta-fg);
  }

  .c-search-list__option {
    --icon-size: var(--select-tick);

    display: flex;
    box-sizing: border-box;
    gap: var(--select-option-gap);
    align-items: center;
    min-height: var(--dropdown-item-h);
    padding: var(--space-2) var(--d-input-px);
    color: var(--dropdown-item-fg);
    cursor: pointer;
    user-select: none;
    border-left: var(--bw-base) solid transparent;
    transition: background-color 120ms;
  }

  /* The pointer moves the cursor too, so one row is lit at a time. */
  .c-search-list__option--active {
    color: var(--select-option-fg-active);
    background: var(--select-option-bg-active);
    border-left-color: var(--select-option-rule-active);
  }

  .c-search-list__option:active {
    color: var(--dropdown-item-fg-press, var(--select-option-fg-active));
    background: var(--dropdown-item-bg-press);
  }

  .c-search-list__option--selected {
    font-weight: 600;
    color: var(--select-option-fg-selected);
  }

  .c-search-list__option--disabled,
  .c-search-list__option--disabled:active {
    color: var(--dropdown-disabled-fg);
    cursor: not-allowed;
    background: none;
    opacity: var(--dropdown-disabled-opacity, 1);
  }

  .c-search-list__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-search-list__desc {
    flex: none;
    font-size: var(--d-text-meta);
    font-weight: 400;
    color: var(--dropdown-meta-fg);
  }

  /* At the row's end, after the description: the start belongs to the name. */
  .c-search-list__tick {
    flex: none;
    margin-left: auto;
    visibility: hidden;
  }

  .c-search-list__option--selected .c-search-list__tick {
    visibility: visible;
  }

  .c-search-list__empty {
    padding: var(--space-4) var(--d-input-px);
    color: var(--search-list-meta-fg);
    text-align: center;
  }
</style>
