<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from 'vue';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useVirtualList } from '../../composables/useVirtualList';
  import type {
    SelectEntry,
    SelectGroup,
    SelectOption,
  } from '../../types/select';
  import CIcon from '../CIcon/CIcon.vue';
  import CResult from '../CResult/CResult.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import CText from '../CText/CText.vue';
  import { useLocale } from '../../i18n/useLocale';
  import { isGroup } from './entries';
  import MatchText from './MatchText.vue';

  // The open list of the select. It hangs under the field, holds the
  // listbox with its groups and rows, and says when there is nothing to
  // show. The focus stays in the field, which walks the rows by `active`.
  // With `virtual` it draws only the rows in sight, a group's heading being
  // a row too, and the lit one wherever it is.

  const props = withDefaults(
    defineProps<{
      /** The field the list hangs from: it opens under it, at least as wide. */
      anchor: HTMLElement | null;
      /** The listbox's id, for the field's `aria-controls`. */
      id: string;
      /** The rows to show, groups among them. */
      entries: SelectEntry[];
      /** A row of the typed text ahead of the rest (a select's `allowCreate`). */
      created?: SelectOption | null;
      /** The lit row: where the keyboard and the pointer are. */
      active: SelectOption | null;
      /** A row's element id, for the field's `aria-activedescendant`. */
      optionId: (option: SelectOption) => string;
      /** A picked row: ticked, bold, and selected for a screen reader. */
      isSelected: (option: SelectOption) => boolean;
      /** The typed text: marked in the labels, named when nothing matches. */
      search: string;
      /** The rows are on their way: a note in their place. */
      loading?: boolean;
      /** Several rows can be picked. */
      multiselectable?: boolean;
      /** Id of the field's label, which names the listbox too. */
      labelledby?: string;
      /** The listbox's name with no label to point at. */
      label?: string;
      /** Only the rows in sight are drawn, and the lit one. */
      virtual?: boolean;
    }>(),
    {
      created: null,
      loading: false,
      multiselectable: false,
      labelledby: undefined,
      label: undefined,
      virtual: false,
    },
  );

  const emit = defineEmits<{
    /** The pointer is over a row that can be picked. */
    hover: [option: SelectOption];
    /** A row was clicked. */
    pick: [option: SelectOption];
  }>();

  defineSlots<{
    /** A row's content in place of its label and description. */
    option?: (props: { option: SelectOption; selected: boolean }) => unknown;
    /** In place of a row's icon. */
    icon?: (props: { option: SelectOption }) => unknown;
    /** Nothing to show; `search` is the typed text. */
    empty?: (props: { search: string }) => unknown;
    /** Beside the spinner while `loading`. */
    loading?: () => unknown;
  }>();

  // Seven rows and a half: the cut row says the list goes on.
  const LIST_MAX_HEIGHT = 264;

  const locale = useLocale();

  const root = ref<HTMLElement | null>(null);
  const listbox = ref<HTMLElement | null>(null);

  const { update } = useFloatingPosition(
    computed(() => props.anchor),
    root,
    ref(true),
    {
      placement: () => 'bottom-start',
      minAnchorWidth: () => true,
      maxHeight: () => LIST_MAX_HEIGHT,
      hideDetached: true,
    },
  );

  const isEmpty = computed(
    () => !props.loading && props.entries.length === 0 && !props.created,
  );

  // ── Rows ──

  // The list as rows, a group's heading being one: an option holds its
  // place among the options of its group, or of the listbox when it has
  // none, for a screen reader to hear "12 of 5000" with only some drawn.
  // `set` is what it is drawn in: its group, or a run of options with none.
  type Row =
    | {
        kind: 'option';
        key: string;
        set: string;
        group: SelectGroup | null;
        option: SelectOption;
        created: boolean;
        position: number;
        size: number;
      }
    | {
        kind: 'group';
        key: string;
        set: string;
        group: SelectGroup;
        apart: boolean;
      };

  const model = computed(() => {
    const rows: Row[] = [];
    const indexOf = new Map<SelectOption, number>();

    if (props.loading) {
      return { rows, indexOf };
    }

    const loose: Extract<Row, { kind: 'option' }>[] = [];
    let run = '';
    const addLoose = (option: SelectOption, created: boolean) => {
      if (!run) {
        run = `loose-${rows.length}`;
      }

      const row = {
        kind: 'option' as const,
        key: created ? 'new' : `option-${typeof option.value}-${option.value}`,
        set: run,
        group: null,
        option,
        created,
        position: loose.length + 1,
        size: 0,
      };

      indexOf.set(option, rows.length);
      rows.push(row);
      loose.push(row);
    };

    if (props.created) {
      addLoose(props.created, true);
    }

    for (const entry of props.entries) {
      if (!isGroup(entry)) {
        addLoose(entry, false);
        continue;
      }

      const set = `group-${entry.key}`;

      run = '';
      rows.push({
        kind: 'group',
        key: set,
        set,
        group: entry,
        apart: rows.length > 0,
      });
      entry.children.forEach((option, at) => {
        indexOf.set(option, rows.length);
        rows.push({
          kind: 'option',
          key: `option-${typeof option.value}-${option.value}`,
          set,
          group: entry,
          option,
          created: false,
          position: at + 1,
          size: entry.children.length,
        });
      });
    }

    for (const row of loose) {
      row.size = loose.length;
    }

    return { rows, indexOf };
  });

  const { items, after } = useVirtualList(
    computed(() => (props.virtual ? root.value : null)),
    {
      count: () => model.value.rows.length,
      enabled: () => props.virtual,
      content: listbox,
      kindOf: (index) => {
        const row = model.value.rows[index];

        return row?.kind === 'group' ? (row.apart ? 'group' : 'top') : '';
      },
      keep: () => {
        const at = props.active
          ? model.value.indexOf.get(props.active)
          : undefined;

        return at === undefined ? [] : [at];
      },
    },
  );

  // The rows drawn, in runs by what holds them: a group, or the listbox.
  const sections = computed(() => {
    const out: {
      key: string;
      group: SelectGroup | null;
      headed: boolean;
      items: { row: Row; index: number; space: number }[];
    }[] = [];

    for (const { index, space } of items.value) {
      const row = model.value.rows[index]!;
      let last = out.at(-1);

      if (last?.key !== row.set) {
        last = { key: row.set, group: row.group, headed: false, items: [] };
        out.push(last);
      }

      last.headed ||= row.kind === 'group';
      last.items.push({ row, index, space });
    }

    return out;
  });

  function selected(option: SelectOption): boolean {
    return props.isSelected(option);
  }

  function revealActive(): void {
    if (props.active) {
      document
        .getElementById(props.optionId(props.active))
        ?.scrollIntoView({ block: 'nearest' });
    }
  }

  watch(
    () => props.active,
    () => void nextTick(revealActive),
  );

  // A new search shows the rows from the top, the first heading included,
  // not from where the last ones were scrolled, and brings the lit row
  // into view from there: a multiple select's pick empties the search and
  // keeps its row lit.
  watch(
    () => props.search,
    () => {
      if (root.value) {
        root.value.scrollTop = 0;
      }

      revealActive();
    },
    { flush: 'post' },
  );

  onMounted(() => {
    void nextTick(() => {
      root.value?.setAttribute('data-placed', '');
      revealActive();
    });
    // The list takes its height once placed: the lit row is brought into
    // view again then, as a long list (`virtual`) is not tall before.
    void update().then(revealActive);
  });

  function onPointerMove(option: SelectOption): void {
    if (!option.disabled) {
      emit('hover', option);
    }
  }
</script>

<template>
  <div
    ref="root"
    class="c-select__list"
    @pointerdown.prevent
  >
    <div
      :id="id"
      ref="listbox"
      role="listbox"
      :aria-busy="loading || undefined"
      :aria-multiselectable="multiselectable || undefined"
      :aria-labelledby="labelledby"
      :aria-label="label"
    >
      <div
        v-if="loading"
        class="c-select__note"
      >
        <CSpinner size="sm" />
        <slot name="loading">{{ locale.common.loading }}…</slot>
      </div>

      <!-- A group's options in the group, the others in runs between
           them; spacers stand for the rows not drawn. -->
      <div
        v-for="section in sections"
        :key="section.key"
        :role="section.group ? 'group' : undefined"
        :aria-labelledby="
          section.group && section.headed ? `${id}-${section.key}` : undefined
        "
        :aria-label="
          section.group && !section.headed ? section.group.label : undefined
        "
      >
        <template
          v-for="{ row, index, space } in section.items"
          :key="row.key"
        >
          <div
            v-if="space > 0"
            class="c-select__spacer"
            aria-hidden="true"
            :style="{ height: `${space}px` }"
          ></div>

          <CText
            v-if="row.kind === 'group'"
            :id="`${id}-${row.key}`"
            class="c-select__group"
            :class="{ 'c-select__group--apart': row.apart }"
            role="presentation"
            tag="div"
            eyebrow
            :data-index="index"
          >
            {{ row.group.label }}
          </CText>

          <div
            v-else
            :id="optionId(row.option)"
            class="c-select__option"
            :class="{
              'c-select__option--active': row.option === active,
              'c-select__option--selected': isSelected(row.option),
              'c-select__option--disabled': row.option.disabled,
            }"
            role="option"
            :aria-selected="selected(row.option)"
            :aria-disabled="row.option.disabled || undefined"
            :aria-setsize="row.size"
            :aria-posinset="row.position"
            :data-index="index"
            @pointermove="onPointerMove(row.option)"
            @click="emit('pick', row.option)"
          >
            <template v-if="row.created">
              <CIcon
                class="c-select__plus"
                name="plus"
              />
              <span class="c-select__label">{{ row.option.label }}</span>
            </template>

            <template v-else>
              <slot
                name="option"
                :option="row.option"
                :selected="isSelected(row.option)"
              >
                <span
                  v-if="$slots.icon"
                  class="c-select__icon"
                  ><slot
                    name="icon"
                    :option="row.option"
                  ></slot
                ></span>
                <CIcon
                  v-else-if="row.option.icon"
                  class="c-select__icon"
                  :name="row.option.icon"
                />
                <span class="c-select__label"
                  ><MatchText
                    :text="row.option.label"
                    :search="search"
                /></span>
                <span
                  v-if="row.option.description"
                  class="c-select__desc"
                  >{{ row.option.description }}</span
                >
              </slot>
              <CIcon
                class="c-select__tick"
                name="check"
              />
            </template>
          </div>
        </template>
      </div>

      <div
        v-if="after > 0"
        class="c-select__spacer"
        aria-hidden="true"
        :style="{ height: `${after}px` }"
      ></div>
    </div>

    <!-- Outside the listbox, as a note is no option; a polite status, so
         a screen reader hears it as the typing narrows the list to
         nothing. -->
    <div
      class="c-select__note c-select__note--empty"
      role="status"
    >
      <slot
        v-if="isEmpty"
        name="empty"
        :search="search.trim()"
      >
        <CResult
          size="xs"
          icon="search"
          :title="
            search.trim()
              ? locale.select.noMatch(search.trim())
              : locale.select.noOptions
          "
        />
      </slot>
    </div>
  </div>
</template>

<style scoped>
  /* The list: the dropdown's frame, teleported to the overlay layer. */
  .c-select__list {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    box-sizing: border-box;
    max-width: calc(100vw - 2 * var(--dropdown-edge));
    padding: var(--dropdown-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.35;
    background: var(--dropdown-bg);
    border: var(--dropdown-border);
    border-radius: var(--dropdown-radius);
    box-shadow: var(--dropdown-shadow);
  }

  /* Until the first position is computed it would flash at the corner.
     Transparent, not hidden: the focus goes in at that moment, and
     focus() skips a hidden element. */
  .c-select__list:not([data-placed]) {
    opacity: 0;
  }

  /* In line with the rows' text, which stands past their cursor rule. */
  /* A CText eyebrow in the theme's colour. */
  .c-select__group {
    --text-eyebrow-fg: var(--dropdown-meta-fg);

    box-sizing: border-box;
    padding: var(--space-2) var(--d-input-px) var(--space-1)
      calc(var(--d-input-px) + var(--bw-base));
  }

  /* A group after rows or another group stands apart, so the groups read
     as groups. Room inside its heading, not a margin, so that every row
     is as tall as it is drawn: a list that draws only the rows in sight
     counts on it. */
  .c-select__group--apart {
    padding-top: calc(var(--dropdown-group-gap) + var(--space-2));
  }

  .c-select__option {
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
  .c-select__option--active {
    color: var(--select-option-fg-active);
    background: var(--select-option-bg-active);
    border-left-color: var(--select-option-rule-active);
  }

  .c-select__option:active {
    color: var(--dropdown-item-fg-press, var(--select-option-fg-active));
    background: var(--dropdown-item-bg-press);
  }

  /* The pick reads by its tick and weight; the ink helps where the theme's
     primary differs from the text (lime on dark). */
  .c-select__option--selected {
    font-weight: 600;
    color: var(--select-option-fg-selected);
  }

  .c-select__option--disabled,
  .c-select__option--disabled:active {
    color: var(--dropdown-disabled-fg);
    cursor: not-allowed;
    background: none;
    opacity: var(--dropdown-disabled-opacity, 1);
  }

  /* At the row's end, as the palette's, whatever the option slot holds. */
  .c-select__tick {
    flex: none;
    margin-left: auto;
    visibility: hidden;
  }

  .c-select__option--selected .c-select__tick {
    visibility: visible;
  }

  /* An option's icon before its label, in the row's ink: the picked row's
     takes the accent with its text, as in a menu and the palette. */
  .c-select__icon {
    --icon-size: var(--dropdown-icon);

    flex: none;
  }

  .c-select__plus {
    flex: none;
    color: var(--dropdown-meta-fg);
  }

  .c-select__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-select__desc {
    flex: none;
    font-size: var(--d-text-meta);
    font-weight: 400;
    color: var(--dropdown-meta-fg);
  }

  .c-select__note {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    padding: var(--space-3) var(--d-input-px);
    color: var(--dropdown-meta-fg);
  }

  /* An empty list: the result brings its own room. */
  .c-select__note--empty {
    display: block;
    padding: 0;
  }

  @media (forced-colors: active) {
    /* The rule at a row's left is the cursor's: forced colours would draw
       the transparent one of every other row in the text's colour. */
    .c-select__option {
      border-left-color: Canvas;
    }

    .c-select__option--active {
      border-left-color: Highlight;
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }

    /* An icon with a colour of its own keeps it, a theme's, which can
       vanish on the system's ground: it takes the text's. */
    .c-select__plus {
      color: CanvasText;
    }
  }
</style>
