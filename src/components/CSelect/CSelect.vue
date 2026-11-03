<script setup lang="ts">
  import { computed, nextTick, ref, useId, watch } from 'vue';
  import { useFieldControl } from '../../composables/useField';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import type {
    SelectEntry,
    SelectGroup,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import CIcon from '../CIcon/CIcon.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';

  // Attributes (a class, a test id) go to the box, which is what a layout
  // places and a test clicks; the list is teleported to the body.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /** The values to pick from: options, and groups of them under a heading. */
    options: SelectEntry[];

    /** Shown while nothing is picked: what picking means, such as "All clusters". */
    placeholder?: string;

    /**
     * Typing in the field narrows the list to the options whose label or
     * description holds the text. For a list longer than a screen.
     */
    filterable?: boolean;

    /**
     * A button that empties the select to `null`. It takes the chevron's
     * place while the pointer is over the field or the focus is in it, and
     * stays on a touch screen.
     */
    clearable?: boolean;

    /** The options are on their way: a spinner in the field, a note in the list. */
    loading?: boolean;

    /**
     * `md` follows the density. `sm` (30) for a filter in a toolbar,
     * `lg` (44) for a prominent single field, `touch` (44) where a finger
     * is the input.
     */
    size?: 'sm' | 'md' | 'lg' | 'touch';

    disabled?: boolean;

    /**
     * A red frame and `aria-invalid`, for a select outside a `CField`.
     * Inside one, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * Accessible name for a select with no visible label: a filter in a
     * toolbar. Inside a `CField`, its label names the select.
     */
    label?: string;

    /** Accessible name of the clear button. */
    clearLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    placeholder: undefined,
    filterable: false,
    clearable: false,
    loading: false,
    size: 'md',
    disabled: false,
    invalid: false,
    label: undefined,
    clearLabel: 'Clear',
  });

  const model = defineModel<SelectValue | null>({ default: null });

  const emit = defineEmits<{
    /** The clear button emptied the select. */
    clear: [];
  }>();

  defineSlots<{
    /** Content of a row in place of its label and description: a status dot, an icon. */
    option?: (props: { option: SelectOption; selected: boolean }) => unknown;
    /** The list has nothing to show; `query` is the filter text. */
    empty?: (props: { query: string }) => unknown;
    /** Beside the spinner while `loading`. */
    loading?: () => unknown;
  }>();

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelId,
  } = useFieldControl();

  // Seven rows and a half: the cut row says the list goes on.
  const LIST_MAX_HEIGHT = 264;

  const listId = useId();

  const box = ref<HTMLElement | null>(null);
  const control = ref<HTMLElement | null>(null);
  const list = ref<HTMLElement | null>(null);

  const isOpen = ref(false);
  const query = ref('');
  const active = ref<SelectOption | null>(null);

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);

  // ── Options ──

  function isGroup(entry: SelectEntry): entry is SelectGroup {
    return entry.type === 'group';
  }

  const allOptions = computed(() =>
    props.options.flatMap((entry) =>
      isGroup(entry) ? entry.children : [entry],
    ),
  );

  const selected = computed(
    () =>
      allOptions.value.find((option) => option.value === model.value) ?? null,
  );

  function matches(option: SelectOption): boolean {
    const text = query.value.trim().toLowerCase();

    return (
      text === '' ||
      option.label.toLowerCase().includes(text) ||
      (option.description?.toLowerCase().includes(text) ?? false)
    );
  }

  /** What the list shows: the filter applied, empty groups dropped. */
  const shown = computed<SelectEntry[]>(() =>
    props.options.flatMap((entry): SelectEntry[] => {
      if (!isGroup(entry)) {
        return matches(entry) ? [entry] : [];
      }

      const children = entry.children.filter(matches);

      return children.length > 0 ? [{ ...entry, children }] : [];
    }),
  );

  /** The rows the keys walk, in order. */
  const reachable = computed(() =>
    shown.value
      .flatMap((entry) => (isGroup(entry) ? entry.children : [entry]))
      .filter((option) => !option.disabled),
  );

  function optionId(option: SelectOption): string {
    return `${listId}-${allOptions.value.indexOf(option)}`;
  }

  // ── What the field shows ──

  const typesInField = computed(() => props.filterable && isOpen.value);

  const shownText = computed(() =>
    typesInField.value ? query.value : (selected.value?.label ?? ''),
  );

  // While typing, the picked value stays readable as the placeholder:
  // Esc brings it back.
  const shownPlaceholder = computed(() =>
    typesInField.value && selected.value
      ? selected.value.label
      : props.placeholder,
  );

  const showsClear = computed(
    () => props.clearable && !props.disabled && selected.value !== null,
  );

  // ── The list's place ──

  useFloatingPosition(box, list, isOpen, {
    placement: () => 'bottom-start',
    minAnchorWidth: () => true,
    maxHeight: () => LIST_MAX_HEIGHT,
  });

  function revealActive(): void {
    if (!active.value) {
      return;
    }

    document
      .getElementById(optionId(active.value))
      ?.scrollIntoView({ block: 'nearest' });
  }

  watch(active, () => void nextTick(revealActive));

  // ── Opening and closing ──

  function open(start: 'selected' | 'first' | 'last' = 'selected'): void {
    if (props.disabled || isOpen.value) {
      return;
    }

    query.value = '';
    isOpen.value = true;

    const options = reachable.value;

    active.value =
      start === 'last'
        ? (options.at(-1) ?? null)
        : start === 'first'
          ? (options[0] ?? null)
          : (options.find((option) => option === selected.value) ??
            options[0] ??
            null);

    void nextTick(() => {
      list.value?.setAttribute('data-placed', '');
      revealActive();
    });
  }

  function close(): void {
    isOpen.value = false;
    query.value = '';
    active.value = null;
  }

  function pick(option: SelectOption): void {
    if (option.disabled) {
      return;
    }

    model.value = option.value;
    close();
    control.value?.focus();
  }

  function clear(): void {
    model.value = null;
    emit('clear');
    control.value?.focus();
  }

  // ── Keys ──

  function move(by: number): void {
    const options = reachable.value;

    if (options.length === 0) {
      return;
    }

    const index = active.value ? options.indexOf(active.value) : -1;
    const next = Math.min(options.length - 1, Math.max(0, index + by));

    active.value = options[next] ?? null;
  }

  let typed = '';
  let typedTimer: ReturnType<typeof setTimeout> | undefined;

  /** Typing the first letters of a label goes to it, as in a native select. */
  function typeahead(char: string): void {
    clearTimeout(typedTimer);
    typed += char.toLowerCase();
    typedTimer = setTimeout(() => (typed = ''), 500);

    open();

    const options = reachable.value;
    const from = active.value ? options.indexOf(active.value) : -1;
    const start = typed.length === 1 ? from + 1 : Math.max(0, from);
    const ordered = [...options.slice(start), ...options.slice(0, start)];
    const startsWith = (text: string) =>
      ordered.find((option) => option.label.toLowerCase().startsWith(text));

    active.value =
      startsWith(typed) ??
      startsWith((typed = char.toLowerCase())) ??
      active.value;
  }

  function onKeydown(event: KeyboardEvent): void {
    if (props.disabled) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();

        if (isOpen.value) {
          move(1);
        } else {
          open();
        }

        break;

      case 'ArrowUp':
        event.preventDefault();

        if (!isOpen.value) {
          open(selected.value ? 'selected' : 'last');
        } else if (event.altKey) {
          close();
        } else {
          move(-1);
        }

        break;

      case 'PageDown':

      case 'PageUp':
        if (isOpen.value) {
          event.preventDefault();
          move(event.key === 'PageDown' ? 10 : -10);
        }

        break;

      case 'Home':

      case 'End':
        // In a filter they move the caret.
        if (isOpen.value && !props.filterable) {
          event.preventDefault();
          move(event.key === 'Home' ? -Infinity : Infinity);
        }

        break;

      case 'Enter':
        if (isOpen.value) {
          event.preventDefault();

          if (active.value) {
            pick(active.value);
          } else {
            close();
          }
        } else if (!props.filterable) {
          event.preventDefault();
          open();
        }

        break;

      case ' ':
        if (props.filterable) {
          break;
        }

        event.preventDefault();

        if (isOpen.value && active.value) {
          pick(active.value);
        } else {
          open();
        }

        break;

      case 'Escape':
        if (isOpen.value) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }

        break;

      case 'Tab':
        close();
        break;

      default:
        if (
          !props.filterable &&
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          event.preventDefault();
          typeahead(event.key);
        }
    }
  }

  function onFilterInput(event: Event): void {
    open('first');
    query.value = (event.target as HTMLInputElement).value;
    active.value = reachable.value[0] ?? null;
  }

  // ── Pointer ──

  // A press on the box opens or closes the list and keeps the focus in the
  // control; a press on the filter while it is open only moves the caret.
  function onBoxPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;

    if (props.disabled || event.button !== 0 || target.closest('button')) {
      return;
    }

    if (typesInField.value && target === control.value) {
      return;
    }

    if (target !== control.value || !props.filterable) {
      event.preventDefault();
    }

    control.value?.focus();

    if (isOpen.value) {
      close();
    } else {
      open();
    }
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (!next || !box.value?.contains(next)) {
      close();
    }
  }

  defineExpose({
    /** Puts the focus in the select. */
    focus: () => control.value?.focus(),
  });
</script>

<template>
  <div
    v-bind="$attrs"
    ref="box"
    class="c-select"
    :class="[
      `c-select--${size}`,
      {
        'c-select--open': isOpen,
        'c-select--invalid': isInvalid,
        'c-select--disabled': disabled,
        'c-select--clearable': showsClear,
      },
    ]"
    @pointerdown="onBoxPointerDown"
    @focusout="onFocusOut"
  >
    <input
      v-if="filterable"
      :id="fieldId"
      ref="control"
      class="c-select__control c-select__filter"
      type="text"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? listId : undefined"
      :aria-activedescendant="active ? optionId(active) : undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-required="fieldRequired || undefined"
      :aria-describedby="fieldDescribedBy"
      :aria-label="fieldId ? undefined : label"
      :value="shownText"
      :placeholder="shownPlaceholder"
      :disabled="disabled"
      @input="onFilterInput"
      @keydown="onKeydown"
    />

    <div
      v-else
      :id="fieldId"
      ref="control"
      class="c-select__control c-select__value"
      role="combobox"
      aria-haspopup="listbox"
      :tabindex="disabled ? undefined : 0"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? listId : undefined"
      :aria-activedescendant="active ? optionId(active) : undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-required="fieldRequired || undefined"
      :aria-disabled="disabled || undefined"
      :aria-describedby="fieldDescribedBy"
      :aria-labelledby="fieldId ? fieldLabelId : undefined"
      :aria-label="fieldId ? undefined : label"
      @keydown="onKeydown"
    >
      <span
        v-if="selected"
        class="c-select__text"
        >{{ selected.label }}</span
      >
      <span
        v-else
        class="c-select__text c-select__placeholder"
        >{{ placeholder }}</span
      >
    </div>

    <span
      v-if="loading"
      class="c-select__slot"
    >
      <CSpinner
        class="c-select__spinner"
        size="inherit"
      />
    </span>

    <template v-else>
      <span
        class="c-select__slot c-select__chevron"
        aria-hidden="true"
      >
        <CIcon name="chevron-down" />
      </span>

      <button
        v-if="showsClear"
        type="button"
        class="c-select__slot c-select__clear"
        :aria-label="clearLabel"
        @click="clear"
      >
        <CIcon name="x" />
      </button>
    </template>
  </div>

  <Teleport to="body">
    <div
      v-if="isOpen"
      :id="listId"
      ref="list"
      class="c-select__list"
      role="listbox"
      :aria-busy="loading || undefined"
      :aria-labelledby="fieldId ? fieldLabelId : undefined"
      :aria-label="fieldId ? undefined : label"
      @pointerdown.prevent
    >
      <div
        v-if="loading"
        class="c-select__note"
      >
        <CSpinner size="sm" />
        <slot name="loading">Loading…</slot>
      </div>

      <div
        v-else-if="shown.length === 0"
        class="c-select__note"
      >
        <slot
          name="empty"
          :query="query.trim()"
        >
          {{
            query.trim() ? `Nothing matches “${query.trim()}”` : 'No options'
          }}
        </slot>
      </div>

      <template
        v-for="entry in shown"
        v-else
        :key="isGroup(entry) ? `group-${entry.key}` : entry.value"
      >
        <div
          v-if="isGroup(entry)"
          role="group"
          :aria-labelledby="`${listId}-group-${entry.key}`"
        >
          <div
            :id="`${listId}-group-${entry.key}`"
            class="c-select__group"
            role="presentation"
          >
            {{ entry.label }}
          </div>

          <div
            v-for="option in entry.children"
            :id="optionId(option)"
            :key="option.value"
            class="c-select__option"
            :class="{
              'c-select__option--active': option === active,
              'c-select__option--selected': option === selected,
              'c-select__option--disabled': option.disabled,
            }"
            role="option"
            :aria-selected="option === selected"
            :aria-disabled="option.disabled || undefined"
            @pointermove="option.disabled || (active = option)"
            @click="pick(option)"
          >
            <CIcon
              class="c-select__tick"
              name="check"
            />
            <slot
              name="option"
              :option="option"
              :selected="option === selected"
            >
              <span class="c-select__label">{{ option.label }}</span>
              <span
                v-if="option.description"
                class="c-select__desc"
                >{{ option.description }}</span
              >
            </slot>
          </div>
        </div>

        <div
          v-else
          :id="optionId(entry)"
          class="c-select__option"
          :class="{
            'c-select__option--active': entry === active,
            'c-select__option--selected': entry === selected,
            'c-select__option--disabled': entry.disabled,
          }"
          role="option"
          :aria-selected="entry === selected"
          :aria-disabled="entry.disabled || undefined"
          @pointermove="entry.disabled || (active = entry)"
          @click="pick(entry)"
        >
          <CIcon
            class="c-select__tick"
            name="check"
          />
          <slot
            name="option"
            :option="entry"
            :selected="entry === selected"
          >
            <span class="c-select__label">{{ entry.label }}</span>
            <span
              v-if="entry.description"
              class="c-select__desc"
              >{{ entry.description }}</span
            >
          </slot>
        </div>
      </template>
    </div>
  </Teleport>
</template>

<style scoped>
  /* The box is the input's, token for token: a select must not read as a
     different kind of field. */
  .c-select {
    --_h: var(--d-input-h);
    --_px: var(--d-input-px);
    --icon-size: var(--inp-affix-icon);

    display: flex;
    box-sizing: border-box;
    gap: var(--inp-affix-inset);
    align-items: center;
    min-width: 0;
    height: var(--_h);
    padding: 0 var(--_px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--inp-fg);
    cursor: pointer;
    background: var(--inp-bg);
    border: var(--inp-border-width) solid var(--inp-border);
    border-radius: var(--inp-radius);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-select:hover {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-select:focus-within,
  .c-select--open {
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  .c-select--invalid,
  .c-select--invalid:hover,
  .c-select--invalid:focus-within {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-select--invalid:focus-within {
    box-shadow: var(--ring-out-error);
  }

  .c-select--disabled,
  .c-select--disabled:hover {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  .c-select--sm {
    --_h: var(--inp-h-sm);
    --_px: var(--inp-px-sm);

    font-size: var(--inp-font-sm);
  }

  .c-select--lg {
    --_h: var(--inp-h-lg);
    --_px: var(--inp-px-lg);

    font-size: var(--inp-font-lg);
  }

  .c-select--touch {
    --_h: var(--inp-h-touch);
    --_px: var(--inp-px-lg);
  }

  .c-select__control {
    flex: 1;
    align-self: stretch;
    min-width: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: inherit;
    background: transparent;
    border: none;
    outline: none;
  }

  .c-select__value {
    display: flex;
    align-items: center;
  }

  .c-select__filter::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  /* While the list is open the picked value shows as the placeholder:
     readable, but plainly not what is typed. */
  .c-select--open .c-select__filter::placeholder {
    color: var(--inp-fg);
    opacity: 0.6;
  }

  .c-select--open .c-select__filter {
    cursor: text;
  }

  .c-select__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-select__placeholder {
    color: var(--inp-placeholder-fg);
  }

  /* One slot at the end holds one control at a time: the chevron, the clear
     button over it while the pointer or the focus is in the field, or the
     spinner. Same place and size, so nothing moves under the cursor. */
  .c-select__slot {
    display: flex;
    flex: none;
    align-items: center;
    align-self: stretch;
    justify-content: center;
    min-width: var(--inp-affix-min);
    margin-right: calc(var(--inp-affix-inset) - var(--_px));
    color: var(--inp-affix-fg);
  }

  .c-select__chevron :deep(svg) {
    transition: transform var(--dur-base) var(--ease-out-soft);
  }

  .c-select--open .c-select__chevron :deep(svg) {
    transform: rotate(180deg);
  }

  .c-select__clear {
    display: none;
    padding: 0;
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      color 120ms,
      transform 120ms;
  }

  .c-select--clearable:hover .c-select__chevron,
  .c-select--clearable:focus-within .c-select__chevron {
    display: none;
  }

  .c-select--clearable:hover .c-select__clear,
  .c-select--clearable:focus-within .c-select__clear {
    display: flex;
  }

  /* No hover on a touch screen: the clear button stays. */
  @media (hover: none) {
    .c-select--clearable .c-select__chevron {
      display: none;
    }

    .c-select--clearable .c-select__clear {
      display: flex;
    }
  }

  .c-select--touch .c-select__slot {
    min-width: var(--inp-affix-min-touch);
  }

  .c-select__clear:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-select__clear:active {
    transform: scale(0.88);
  }

  .c-select__clear:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-select__spinner {
    font-size: var(--inp-affix-icon);
  }

  /* The list: the dropdown's frame, teleported to the body. */
  .c-select__list {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    box-sizing: border-box;
    max-width: calc(100vw - 16px);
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

  /* Until the first position is computed it would flash at the corner. */
  .c-select__list:not([data-placed]) {
    visibility: hidden;
  }

  .c-select__group {
    padding: var(--space-2) var(--d-input-px) var(--space-1);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--dropdown-meta-fg);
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

  .c-select__tick {
    flex: none;
    visibility: hidden;
  }

  .c-select__option--selected .c-select__tick {
    visibility: visible;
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

  @media (forced-colors: active) {
    .c-select:focus-within {
      outline: 2px solid Highlight;
    }

    .c-select__option--active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
</style>
