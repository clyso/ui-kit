<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, useId, watch } from 'vue';
  import type {
    SelectEntry,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import CResult from '../CResult/CResult.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CKbd from '../CKbd/CKbd.vue';
  import MatchText from '../CSelect/MatchText.vue';
  import { useBound } from '../../helpers/model';
  import { useLocale } from '../../i18n/useLocale';

  interface Props {
    /** The rows, as a select's options: `value`, `label`, `description`, `disabled`; groups with a heading. */
    options: SelectEntry[];

    /**
     * The search field's placeholder; it also names the field. Left out,
     * the locale's ("Search" in English).
     */
    placeholder?: string;

    /**
     * Whether a row matches what was typed. Left out, the label and the
     * description are searched, ignoring case. Return `true` always for a
     * list the app narrows itself, through `v-model:search`.
     */
    filterMethod?: (option: SelectOption, search: string) => boolean;

    /** The tallest the rows get before they scroll, in pixels. */
    maxHeight?: number;

    /** Puts the caret in the search field when the list appears: in a popover or a dialog. */
    autofocus?: boolean;

    /** How many rows match, of all, at the field's end ("2/122"): for a long list. */
    showCount?: boolean;

    /**
     * `md` rows for a short list with icons (pages, commands), `sm` for a
     * long one (clusters, buckets). Every row takes it, the recent ones
     * too.
     */
    size?: 'md' | 'sm';

    /**
     * Shown while nothing is typed, as their own group over the options:
     * the pages or items opened lately, newest first. The app keeps them.
     */
    recent?: SelectOption[];

    /**
     * The recent group's heading. Left out, the locale's ("Recent" in
     * English).
     */
    recentText?: string;

    /** In the recent group when it is empty. Left out, the group is not shown. */
    recentEmptyText?: string;

    /**
     * Accessible name of a recent row's remove button. Left out, the
     * locale's ("Remove from recent" in English).
     */
    removeRecentLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    placeholder: undefined,
    filterMethod: undefined,
    maxHeight: 320,
    autofocus: false,
    showCount: false,
    size: 'md',
    recent: undefined,
    recentText: undefined,
    recentEmptyText: undefined,
    removeRecentLabel: undefined,
  });

  /**
   * The value that carries a tick: where the user is now. Left unbound,
   * the list has no ticks and keeps no room for one (a search that only
   * goes somewhere).
   */
  const model = defineModel<SelectValue | null>({ default: null });
  const ticks = useBound();

  const locale = useLocale();

  const words = computed(() => {
    const own = locale.value.commandPalette;

    return {
      placeholder: props.placeholder ?? own.placeholder,
      recent: props.recentText ?? own.recent,
      removeRecent: props.removeRecentLabel ?? own.removeRecent,
    };
  });

  /** What is typed. Bind it to search on the server. */
  const search = defineModel<string>('search', { default: '' });

  const emit = defineEmits<{
    /** A row was chosen, by click or Enter. Not emitted for a disabled one. */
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

  const listId = useId();
  const input = ref<HTMLInputElement | null>(null);

  onMounted(() => {
    if (props.autofocus) {
      input.value?.focus({ preventScroll: true });
    }
  });

  function matches(option: SelectOption): boolean {
    const typed = search.value.trim().toLowerCase();

    if (props.filterMethod) {
      return props.filterMethod(option, search.value.trim());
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
    /** A recent row: always `md`, with a remove button. */
    recent?: boolean;
  }

  interface Section {
    key: string;
    /** The group's heading; `undefined` for rows outside a group. */
    label?: string;
    rows: Row[];
    recent?: boolean;
  }

  const typing = computed(() => search.value.trim() !== '');

  // Every option that matches, in order, before any cut. Options outside
  // a group that follow one another make one section, not one each.
  const matched = computed(() => {
    const out: { key: string; label?: string; options: SelectOption[] }[] = [];

    props.options.forEach((entry, at) => {
      if (entry.type === 'group') {
        const options = entry.children.filter(matches);

        if (options.length > 0) {
          out.push({ key: `g-${entry.key}`, label: entry.label, options });
        }

        return;
      }

      if (!matches(entry)) {
        return;
      }

      const last = out[out.length - 1];

      if (last && last.label === undefined) {
        last.options.push(entry);
      } else {
        out.push({ key: `o-${at}`, options: [entry] });
      }
    });

    return out;
  });

  /**
   * What is shown: the recent group while nothing is typed, then the
   * groups that match.
   */
  const sections = computed<Section[]>(() => {
    let index = 0;
    const out: Section[] = [];

    if (!typing.value && props.recent) {
      out.push({
        key: 'recent',
        label: words.value.recent,
        recent: true,
        rows: props.recent.map((option) => ({
          option,
          index: index++,
          recent: true,
        })),
      });
    }

    for (const group of matched.value) {
      out.push({
        key: group.key,
        label: group.label,
        rows: group.options.map((option) => ({ option, index: index++ })),
      });
    }

    return out;
  });

  const rows = computed(() => sections.value.flatMap((each) => each.rows));

  // The matches, the recent rows not counted.
  const found = computed(() => rows.value.filter((row) => !row.recent).length);

  const total = computed(
    () =>
      props.options.flatMap((entry) =>
        entry.type === 'group' ? entry.children : [entry],
      ).length,
  );

  /** The row the cursor is on, by its place; -1 for none. */
  const active = ref(-1);
  // The value under the cursor, so new options can find it again.
  let activeValue: SelectValue | undefined;

  // Whether the user moved the cursor since the search last changed. Only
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

  const enabled = computed(() =>
    rows.value.filter((row) => !row.option.disabled),
  );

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
      search.value.trim() === ''
        ? enabled.value.find((row) => row.option.value === model.value)
        : undefined;

    place(ticked ?? enabled.value[0]);
    void reveal();
  }

  // Typing moves the cursor to the first match. New options (a refresh)
  // keep it on the same value while that is still there.
  watch([rows, search], ([, typed], [, before]) => {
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

  function removeRecent(option: SelectOption): void {
    emit('remove-recent', option.value, option);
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

      // The keyboard's way to a recent row's remove button, as a browser's
      // address bar: Delete on the lit recent row while nothing is typed.
      case 'Delete':
        if (activeRow.value?.recent && !typing.value) {
          event.preventDefault();
          removeRecent(activeRow.value.option);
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
  <div
    class="c-search-list"
    :class="`c-search-list--${size}`"
  >
    <div class="c-search-list__search">
      <CIcon
        class="c-search-list__icon"
        name="search"
      />
      <input
        ref="input"
        v-model="search"
        class="c-search-list__input"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="true"
        :aria-controls="listId"
        :aria-activedescendant="activeRow ? idOf(activeRow) : undefined"
        :aria-label="words.placeholder"
        :placeholder="words.placeholder"
        :autofocus="autofocus"
        autocomplete="off"
        spellcheck="false"
        @keydown="onKeydown"
      />
      <span
        v-if="showCount"
        class="c-search-list__count"
        aria-live="polite"
        >{{ found }}/{{ total }}</span
      >
    </div>

    <div
      :id="listId"
      ref="list"
      class="c-search-list__list"
      role="listbox"
      :aria-label="words.placeholder"
      :style="{ maxHeight: `${maxHeight}px` }"
    >
      <div
        v-for="section in sections"
        :key="section.key"
        class="c-search-list__section"
        :class="{ 'c-search-list__section--recent': section.recent }"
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
          v-if="section.recent && section.rows.length === 0 && recentEmptyText"
          class="c-search-list__recent-empty"
          role="presentation"
        >
          {{ recentEmptyText }}
        </div>
        <div
          v-for="row in section.rows"
          :id="idOf(row)"
          :key="row.index"
          class="c-search-list__option"
          :class="{
            'c-search-list__option--recent': row.recent,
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
            <CIcon
              v-if="row.option.icon"
              class="c-search-list__icon-lead"
              :name="row.option.icon"
            />
            <span class="c-search-list__label"
              ><MatchText
                :text="row.option.label"
                :search="search"
            /></span>
            <span
              v-if="row.option.description"
              class="c-search-list__desc"
              >{{ row.option.description }}</span
            >
            <CKbd
              v-if="row.option.shortcut"
              class="c-search-list__shortcut"
              :keys="row.option.shortcut"
            />
          </slot>
          <CIcon
            v-if="ticks()"
            class="c-search-list__tick"
            name="check"
          />
          <button
            v-if="row.recent"
            type="button"
            class="c-search-list__remove"
            tabindex="-1"
            :aria-label="`${words.removeRecent}: ${row.option.label}`"
            @mousedown.prevent
            @click.stop="removeRecent(row.option)"
          >
            <CIcon name="x" />
          </button>
        </div>
      </div>

      <div
        v-if="rows.length === 0 && !(recent && !typing && recentEmptyText)"
        class="c-search-list__empty"
        role="presentation"
      >
        <slot
          name="empty"
          :search="search"
        >
          <CResult
            size="xs"
            icon="search"
            :title="
              search.trim() === ''
                ? locale.commandPalette.empty
                : locale.commandPalette.noMatch(search.trim())
            "
          />
        </slot>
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
    --icon-size: var(--ico-md);

    display: flex;
    gap: var(--space-2);
    align-items: center;
    height: var(--search-list-search-h, var(--d-input-h));
    padding: 0 var(--d-input-px);
    font-size: var(--search-list-search-fs, inherit);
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

  /* A group after another stands apart by a gap above its heading, so
     the groups read as groups. */
  .c-search-list__section + .c-search-list__section {
    margin-top: var(--search-list-group-gap);
  }

  /* The first heading sits just under the search field. */
  /* Rows by size: `md` for a short list with icons, `sm` for a long one;
     a recent row is always `md`. */
  .c-search-list--md {
    --_row-h: var(--search-list-row-h, var(--dropdown-item-h));
  }

  .c-search-list--sm {
    --_row-h: var(--search-list-row-h-sm);
  }

  /* A heading muted against its rows, in line with their text, which
     stands past the cursor rule. */
  .c-search-list__group {
    padding: var(--space-2) var(--space-3) var(--space-1)
      calc(var(--space-3) + var(--bw-base));
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--search-list-group-fg);
  }

  .c-search-list__recent-empty {
    padding: var(--space-2) var(--space-3) var(--space-2)
      calc(var(--space-3) + var(--bw-base));
    font-size: var(--d-text-sm);
    color: var(--search-list-meta-fg);
  }

  .c-search-list__option {
    --icon-size: var(--select-tick);

    position: relative;
    z-index: 1;
    display: flex;
    box-sizing: border-box;
    gap: var(--select-option-gap);
    align-items: center;
    min-height: var(--_row-h);
    padding: var(--space-1) var(--space-3);
    color: var(--dropdown-item-fg);
    cursor: pointer;
    user-select: none;
    /* Room for the cursor rule, as a select's row. */
    border-left: var(--bw-base) solid transparent;
  }

  /* The keyboard's cursor, drawn as a select's: the lit row and a rule in
     the accent at its left. */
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

  /* The page's icon before its name, in the meta ink; the lit row's in
     the row's own ink. */
  .c-search-list__icon-lead {
    --icon-size: var(--search-list-lead-icon);

    flex: none;
    color: var(--search-list-icon-fg);
  }

  /* The lit row's icon takes the row's ink, and so does the picked row's:
     the accent, as its text and tick. */
  .c-search-list__option--active .c-search-list__icon-lead,
  .c-search-list__option--selected .c-search-list__icon-lead {
    color: currentcolor;
  }

  .c-search-list__shortcut {
    flex: none;
  }

  /* A recent row's remove button, always in view, after the tick: the
     picked page is ticked in the recent list too. */
  .c-search-list__remove {
    --icon-size: var(--ico-sm);

    display: inline-grid;
    flex: none;
    place-items: center;
    width: var(--search-list-remove-size);
    height: var(--search-list-remove-size);
    padding: 0;
    margin-left: auto;
    color: var(--search-list-meta-fg);
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-sm);
  }

  .c-search-list__remove:hover {
    color: var(--dropdown-item-fg);
    background: var(--dropdown-item-bg-hover);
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

  /* With a tick before it, the tick takes the free room. */
  .c-search-list__tick + .c-search-list__remove {
    margin-left: 0;
  }

  /* The result brings its own room. */
  .c-search-list__empty {
    padding: 0;
  }

  /* Forced colours paint the lit row's ground over: the cursor is an
     outline, as a select's, and the rule at the left is its row's only. */
  @media (forced-colors: active) {
    .c-search-list__option {
      border-left-color: Canvas;
    }

    .c-search-list__option--active {
      border-left-color: Highlight;
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }

    /* An icon with a colour of its own keeps it, a theme's, which can
       vanish on the system's ground: it takes the text's. */
    .c-search-list__icon-lead {
      color: CanvasText;
    }
  }
</style>
