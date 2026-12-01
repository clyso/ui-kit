<script setup lang="ts" generic="T extends SelectValue | SelectValue[] | null">
  import {
    computed,
    nextTick,
    ref,
    useId,
    warn,
    watch,
    type StyleValue,
  } from 'vue';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { controlAttrs } from '../../helpers/attrs';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import type {
    SelectEntry,
    SelectGroup,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import CResult from '../CResult/CResult.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import FieldToken from './FieldToken.vue';
  import { useRemovedStatus } from './removedStatus';
  import MatchText from './MatchText.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import CText from '../CText/CText.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';
  import { useFormState } from '../../composables/useFormState';

  // Attributes (a class, a test id) go to the box, which is what a layout
  // places and a test clicks; the list is teleported to the body.
  defineOptions({ inheritAttrs: false });

  const props = withDefaults(
    defineProps<{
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
       * A value not in the list can be typed and picked: the typed text heads
       * the list as a row of its own. For a name the options may not know yet,
       * such as an alert rule that has not fired.
       */
      allowCreate?: boolean;

      /**
       * Several values: `v-model` is an array, the picked ones are tokens in
       * the field, and the list stays open while you pick. The field takes
       * typing to narrow the list, as `filterable` does.
       */
      multiple?: boolean;

      /**
       * With `multiple`, the most tokens shown; the rest is a count whose
       * tooltip names them, and the field keeps to one line. For a filter in
       * a toolbar.
       */
      maxTagCount?: number;

      /**
       * A button that empties the select to `null` (`[]` with `multiple`). It takes the chevron's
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

      /** Cannot be opened or changed; the value stays readable. */
      disabled?: boolean;

      /**
       * Shown and focusable, but cannot be opened or changed: a value the
       * user may read and copy but not edit.
       */
      readonly?: boolean;

      /**
       * A red frame and `aria-invalid`, for a select outside a `CField`.
       * Inside one, the field's `error` does this.
       */
      invalid?: boolean;

      /**
       * Accessible name for a select with no visible label: a filter in a
       * toolbar. Inside a `CField`, its label names the select.
       */
      ariaLabel?: string;

      /** Accessible name of the clear button. */
      clearLabel?: string;

      /** Accessible name of a token's remove button, before the token's label. */
      removeLabel?: string;

      /** What a screen reader hears when a token is taken out, before its label: "Removed Lisbon". */
      removedLabel?: string;
    }>(),
    {
      placeholder: undefined,
      filterable: false,
      allowCreate: false,
      multiple: false,
      maxTagCount: undefined,
      clearable: false,
      loading: false,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      ariaLabel: undefined,
      clearLabel: 'Clear',
      removeLabel: 'Remove',
      removedLabel: 'Removed',
    },
  );

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));
  // Read-only (in a read-only form): drawn as usual and focusable, but it
  // neither opens nor clears.
  const isLocked = computed(() => isDisabled.value || isReadonly.value);

  /** The picked value or `null`; with `multiple`, an array of them. */
  const model = defineModel<T>();

  const emit = defineEmits<{
    /** The clear button emptied the select. */
    clear: [];
  }>();

  defineSlots<{
    /** Content of a row in place of its label and description: a status dot, an icon. */
    option?: (props: { option: SelectOption; selected: boolean }) => unknown;
    /** The list has nothing to show; `search` is the typed text. */
    empty?: (props: { search: string }) => unknown;
    /** Beside the spinner while `loading`. */
    loading?: () => unknown;
    /** The count of tokens `maxTagCount` hides. */
    more?: (props: { count: number }) => unknown;
  }>();

  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelId,
    fieldLabelled,
  } = useFieldControl();

  // Seven rows and a half: the cut row says the list goes on.
  const LIST_MAX_HEIGHT = 264;

  const overlayTarget = useOverlayTarget();
  const listId = useId();

  const box = ref<HTMLElement | null>(null);
  const control = ref<HTMLElement | null>(null);
  const list = ref<HTMLElement | null>(null);

  const isOpen = ref(false);
  const query = ref('');
  // By value: a refetch that brings new objects keeps the row lit.
  const activeValue = ref<SelectValue | null>(null);
  // With `multiple`, the token ← and → walk to, to remove one from the middle.
  const tokenCursor = ref<number | null>(null);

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

  const values = computed<SelectValue[]>(() => {
    const value = model.value as SelectValue | SelectValue[] | null | undefined;

    if (Array.isArray(value)) {
      return value;
    }

    return value === null || value === undefined ? [] : [value];
  });

  function isSelected(option: SelectOption): boolean {
    return values.value.includes(option.value);
  }

  /** A picked value's option; a value the list does not hold reads as itself. */
  function optionOf(value: SelectValue): SelectOption {
    return (
      allOptions.value.find((option) => option.value === value) ?? {
        value,
        label: String(value),
      }
    );
  }

  /** The single select's pick. */
  const selected = computed(() => {
    const value = values.value[0];

    return props.multiple || value === undefined ? null : optionOf(value);
  });

  /** The tokens, in the order they were picked. */
  const tokens = computed(() => values.value.map(optionOf));

  const shownTokens = computed(() =>
    props.maxTagCount === undefined
      ? tokens.value
      : tokens.value.slice(0, Math.max(0, props.maxTagCount)),
  );

  const hiddenCount = computed(
    () => tokens.value.length - shownTokens.value.length,
  );

  watch(shownTokens, (shown) => {
    if (tokenCursor.value !== null && tokenCursor.value >= shown.length) {
      tokenCursor.value = shown.length > 0 ? shown.length - 1 : null;
    }
  });

  const hiddenLabels = computed(() =>
    tokens.value
      .slice(shownTokens.value.length)
      .map((token) => token.label)
      .join(', '),
  );

  watch(
    allOptions,
    (options) => {
      const seen = new Set<SelectValue>();
      const repeated = options.filter(
        ({ value }) => seen.has(value) || !seen.add(value),
      );

      if (repeated.length > 0) {
        warn(
          `CSelect: option values must be unique; repeated: ${repeated
            .map(({ value }) => JSON.stringify(value))
            .join(', ')}`,
        );
      }
    },
    { immediate: true },
  );

  function setModel(value: SelectValue | SelectValue[] | null): void {
    model.value = value as T;
  }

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

  /** With `allowCreate`, the typed text as a row, unless an option already is it. */
  const created = computed<SelectOption | null>(() => {
    const text = query.value.trim();
    const known = allOptions.value.some(
      (option) => option.label === text || String(option.value) === text,
    );

    return props.allowCreate && text !== '' && !known
      ? { value: text, label: text }
      : null;
  });

  /** The rows the keys walk, in order; none while the options are loading. */
  const reachable = computed(() =>
    props.loading
      ? []
      : [
          ...(created.value ? [created.value] : []),
          ...shown.value
            .flatMap((entry) => (isGroup(entry) ? entry.children : [entry]))
            .filter((option) => !option.disabled),
        ],
  );

  /** The lit row: the one holding its value, else the first, once the rows change. */
  const active = computed<SelectOption | null>({
    get: () => {
      if (activeValue.value === null) {
        return null;
      }

      const rows = reachable.value;

      return (
        rows.find((option) => option.value === activeValue.value) ??
        rows[0] ??
        null
      );
    },
    set: (option) => {
      activeValue.value = option?.value ?? null;
    },
  });

  function optionId(option: SelectOption): string {
    return option === created.value
      ? `${listId}-new`
      : `${listId}-${typeof option.value}-${encodeURIComponent(option.value)}`;
  }

  // ── What the field shows ──

  /** The field is a text input: the filter, after the tokens with `multiple`. */
  const typesText = computed(
    () => props.filterable || props.multiple || props.allowCreate,
  );

  const typesInField = computed(() => typesText.value && isOpen.value);

  const shownText = computed(() =>
    typesInField.value || props.multiple
      ? query.value
      : (selected.value?.label ?? ''),
  );

  // While typing, the picked value stays readable as the placeholder:
  // Esc brings it back.
  const shownPlaceholder = computed(() => {
    if (props.multiple) {
      return tokens.value.length > 0 ? undefined : props.placeholder;
    }

    return typesInField.value && selected.value
      ? selected.value.label
      : props.placeholder;
  });

  // The filter after the tokens is as wide as its text, so it wraps to a new
  // line only when what is typed no longer fits beside them.
  const filterWidth = computed(
    () => `${(shownText.value || shownPlaceholder.value || '').length + 1}ch`,
  );

  const showsClear = computed(
    () => props.clearable && !isLocked.value && values.value.length > 0,
  );

  // ── The list's place ──

  useFloatingPosition(box, list, isOpen, {
    placement: () => 'bottom-start',
    minAnchorWidth: () => true,
    maxHeight: () => LIST_MAX_HEIGHT,
    hideDetached: true,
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
    if (isLocked.value || isOpen.value) {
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
          : (options.find(isSelected) ?? options[0] ?? null);

    void nextTick(() => {
      list.value?.setAttribute('data-placed', '');
      revealActive();
    });
  }

  function close(): void {
    isOpen.value = false;
    query.value = '';
    activeValue.value = null;
    tokenCursor.value = null;
  }

  /** Picks an option; with `multiple`, toggles it and keeps the list open. */
  function pick(option: SelectOption): void {
    if (option.disabled) {
      return;
    }

    if (props.multiple) {
      setModel(
        isSelected(option)
          ? values.value.filter((value) => value !== option.value)
          : [...values.value, option.value],
      );
      query.value = '';
      active.value = option;
    } else {
      setModel(option.value);
      close();
    }

    control.value?.focus();
  }

  const { said, announce } = useRemovedStatus();

  function remove(value: SelectValue): void {
    setModel(values.value.filter((item) => item !== value));
    announce(`${props.removedLabel} ${optionOf(value).label}`);
    control.value?.focus();
  }

  function clear(): void {
    setModel(props.multiple ? [] : null);
    tokenCursor.value = null;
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

  /**
   * With `multiple`: Backspace on an empty filter takes the last token; ←
   * walks back into the tokens, where Backspace or Delete takes the one
   * under the cursor. True when the key was used.
   */
  function onTokenKey(event: KeyboardEvent): boolean {
    const count = tokens.value.length;
    const shownCount = shownTokens.value.length;
    const cursor = tokenCursor.value;

    if (cursor !== null) {
      const token = shownTokens.value[cursor];

      switch (event.key) {
        case 'ArrowLeft':
          tokenCursor.value = Math.max(0, cursor - 1);
          break;

        case 'ArrowRight':
          tokenCursor.value = cursor + 1 < shownCount ? cursor + 1 : null;
          break;

        case 'Backspace':

        case 'Delete': {
          if (token) {
            remove(token.value);
          }

          const shownAfter = Math.min(shownCount, count - 1);

          tokenCursor.value =
            shownAfter === 0
              ? null
              : event.key === 'Backspace'
                ? Math.max(0, cursor - 1)
                : Math.min(cursor, shownAfter - 1);
          break;
        }

        default:
          tokenCursor.value = null;

          return false;
      }

      event.preventDefault();

      return true;
    }

    const input = event.target as HTMLInputElement;
    const atStart =
      query.value === '' &&
      input.selectionStart === 0 &&
      input.selectionEnd === 0;

    if (!atStart || count === 0) {
      return false;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();

      const last = tokens.value[count - 1];

      if (last) {
        remove(last.value);
      }

      return true;
    }

    if (event.key === 'ArrowLeft' && shownCount > 0) {
      event.preventDefault();
      tokenCursor.value = shownCount - 1;

      return true;
    }

    return false;
  }

  function onKeydown(event: KeyboardEvent): void {
    // Enter and the arrows belong to an IME while a word is composed.
    if (isLocked.value || event.isComposing || event.keyCode === 229) {
      return;
    }

    if (props.multiple && onTokenKey(event)) {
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
        if (isOpen.value && !typesText.value) {
          event.preventDefault();
          move(event.key === 'Home' ? -Infinity : Infinity);
        }

        break;

      case 'Enter':
        if (isOpen.value) {
          event.preventDefault();

          if (active.value) {
            pick(active.value);
          } else if (!props.loading) {
            close();
          }
        } else if (!typesText.value) {
          event.preventDefault();
          open();
        }

        break;

      case ' ':
        // In a filter a space is text, unless nothing is typed yet and the
        // list is open with several to pick: then it toggles the row.
        if (
          typesText.value &&
          !(props.multiple && isOpen.value && query.value === '')
        ) {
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

      // The list may sit in a popover's panel, whose own Tab must not close it.
      case 'Tab':
        if (isOpen.value) {
          event.stopPropagation();
          close();
        }

        break;

      default:
        if (
          !typesText.value &&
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
    // Closed, the field shows the pick: what is typed starts a new query
    // rather than editing its label.
    const replacesPick = !isOpen.value && !props.multiple && selected.value;

    open('first');
    query.value =
      replacesPick && event instanceof InputEvent
        ? (event.data ?? '')
        : (event.target as HTMLInputElement).value;

    // A match wins over the typed text: Enter after `eu` picks eu-central-1,
    // and ↑ reaches the row that makes `eu` a value of its own.
    const options = reachable.value;

    active.value =
      options.find((option) => option !== created.value) ?? options[0] ?? null;
  }

  // ── Pointer ──

  // A press on the box opens or closes the list and keeps the focus in the
  // control; a press on the filter while it is open only moves the caret.
  function onBoxPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;

    const button = target.closest('button');

    if (
      isLocked.value ||
      event.button !== 0 ||
      (button && button !== control.value)
    ) {
      return;
    }

    if (typesInField.value && target === control.value) {
      return;
    }

    if (target !== control.value || !typesText.value) {
      event.preventDefault();
    }

    control.value?.focus();

    if (isOpen.value) {
      close();
    } else {
      open();
    }
  }

  // A press on a `<label for>` clicks the select's button: it takes the
  // focus, as a native select does. Enter and Space never click it.
  function onControlClick(event: MouseEvent): void {
    if (event.detail === 0) {
      control.value?.focus();
    }
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (!next || !box.value?.contains(next)) {
      close();
      tokenCursor.value = null;
    }
  }

  defineExpose({
    /** Puts the focus in the select. */
    focus: () => control.value?.focus(),
  });
</script>

<template>
  <div
    ref="box"
    class="c-select"
    :style="$attrs.style as StyleValue"
    :class="[
      $attrs.class,
      `c-select--${size}`,
      {
        'c-select--open': isOpen,
        'c-select--invalid': isInvalid,
        'c-select--disabled': isDisabled,
        'c-select--clearable': showsClear,
        'c-select--multiple': multiple,
        'c-select--one-line': multiple && maxTagCount !== undefined,
      },
    ]"
    @pointerdown="onBoxPointerDown"
    @focusout="onFocusOut"
  >
    <div
      v-if="multiple"
      class="c-select__tokens"
    >
      <FieldToken
        v-for="(token, index) in shownTokens"
        :key="token.value"
        :cursor="index === tokenCursor"
        :removable="!isLocked"
        :remove-label="`${removeLabel} ${token.label}`"
        :disabled="isDisabled"
        :shrink="maxTagCount !== undefined"
        @remove="remove(token.value)"
        >{{ token.label }}</FieldToken
      >
      <span
        class="c-visually-hidden"
        role="status"
        >{{ said }}</span
      >

      <CTooltip
        v-if="hiddenCount > 0"
        :content="hiddenLabels"
        :keyboard="false"
      >
        <span class="c-select__more">
          <slot
            name="more"
            :count="hiddenCount"
            >+{{ hiddenCount }} more</slot
          >
        </span>
      </CTooltip>

      <input
        v-bind="controlAttrs($attrs)"
        :id="fieldId ?? ($attrs.id as string | undefined)"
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
        :aria-describedby="
          joinIds(fieldDescribedBy, $attrs['aria-describedby'])
        "
        :aria-label="fieldLabelled ? undefined : ariaLabel"
        :value="shownText"
        :placeholder="shownPlaceholder"
        :disabled="isDisabled"
        :readonly="isReadonly || undefined"
        :aria-readonly="isReadonly || undefined"
        :style="{ width: filterWidth }"
        @input="onFilterInput"
        @keydown="onKeydown"
      />
    </div>

    <input
      v-else-if="typesText"
      v-bind="controlAttrs($attrs)"
      :id="fieldId ?? ($attrs.id as string | undefined)"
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
      :aria-describedby="joinIds(fieldDescribedBy, $attrs['aria-describedby'])"
      :aria-label="fieldLabelled ? undefined : ariaLabel"
      :value="shownText"
      :placeholder="shownPlaceholder"
      :disabled="isDisabled"
      :readonly="isReadonly || undefined"
      :aria-readonly="isReadonly || undefined"
      @input="onFilterInput"
      @keydown="onKeydown"
    />

    <button
      v-else
      v-bind="controlAttrs($attrs)"
      :id="fieldId ?? ($attrs.id as string | undefined)"
      ref="control"
      type="button"
      class="c-select__control c-select__value"
      role="combobox"
      aria-haspopup="listbox"
      :disabled="isDisabled"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? listId : undefined"
      :aria-activedescendant="active ? optionId(active) : undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-required="fieldRequired || undefined"
      :aria-disabled="isDisabled || undefined"
      :aria-readonly="isReadonly || undefined"
      :aria-describedby="joinIds(fieldDescribedBy, $attrs['aria-describedby'])"
      :aria-labelledby="
        (fieldId ? fieldLabelId : undefined) ??
        ($attrs['aria-labelledby'] as string | undefined)
      "
      :aria-label="fieldLabelled ? undefined : ariaLabel"
      @keydown="onKeydown"
      @click="onControlClick"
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
    </button>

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

  <Teleport
    :to="overlayTarget"
    defer
  >
    <div
      v-if="isOpen"
      :id="listId"
      ref="list"
      class="c-select__list"
      role="listbox"
      :aria-busy="loading || undefined"
      :aria-multiselectable="multiple || undefined"
      :aria-labelledby="fieldId ? fieldLabelId : undefined"
      :aria-label="fieldLabelled ? undefined : ariaLabel"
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
        v-else-if="shown.length === 0 && !created"
        class="c-select__note c-select__note--empty"
      >
        <slot
          name="empty"
          :search="query.trim()"
        >
          <CResult
            size="xs"
            icon="search"
            :title="
              query.trim() ? `Nothing matches “${query.trim()}”` : 'No options'
            "
          />
        </slot>
      </div>

      <div
        v-if="!loading && created"
        :id="optionId(created)"
        class="c-select__option"
        :class="{
          'c-select__option--active': created === active,
          'c-select__option--selected': isSelected(created),
        }"
        role="option"
        :aria-selected="isSelected(created)"
        @pointermove="active = created"
        @click="pick(created)"
      >
        <CIcon
          class="c-select__plus"
          name="plus"
        />
        <span class="c-select__label">{{ created.label }}</span>
      </div>

      <template
        v-for="entry in loading ? [] : shown"
        :key="isGroup(entry) ? `group-${entry.key}` : entry.value"
      >
        <div
          v-if="isGroup(entry)"
          class="c-select__section"
          role="group"
          :aria-labelledby="`${listId}-group-${entry.key}`"
        >
          <CText
            :id="`${listId}-group-${entry.key}`"
            class="c-select__group"
            role="presentation"
            tag="div"
            eyebrow
          >
            {{ entry.label }}
          </CText>

          <div
            v-for="option in entry.children"
            :id="optionId(option)"
            :key="option.value"
            class="c-select__option"
            :class="{
              'c-select__option--active': option === active,
              'c-select__option--selected': isSelected(option),
              'c-select__option--disabled': option.disabled,
            }"
            role="option"
            :aria-selected="isSelected(option)"
            :aria-disabled="option.disabled || undefined"
            @pointermove="option.disabled || (active = option)"
            @click="pick(option)"
          >
            <slot
              name="option"
              :option="option"
              :selected="isSelected(option)"
            >
              <CIcon
                v-if="option.icon"
                class="c-select__icon"
                :name="option.icon"
              />
              <span class="c-select__label"
                ><MatchText
                  :text="option.label"
                  :search="query"
              /></span>
              <span
                v-if="option.description"
                class="c-select__desc"
                >{{ option.description }}</span
              >
            </slot>
            <CIcon
              class="c-select__tick"
              name="check"
            />
          </div>
        </div>

        <div
          v-else
          :id="optionId(entry)"
          class="c-select__option"
          :class="{
            'c-select__option--active': entry === active,
            'c-select__option--selected': isSelected(entry),
            'c-select__option--disabled': entry.disabled,
          }"
          role="option"
          :aria-selected="isSelected(entry)"
          :aria-disabled="entry.disabled || undefined"
          @pointermove="entry.disabled || (active = entry)"
          @click="pick(entry)"
        >
          <slot
            name="option"
            :option="entry"
            :selected="isSelected(entry)"
          >
            <CIcon
              v-if="entry.icon"
              class="c-select__icon"
              :name="entry.icon"
            />
            <span class="c-select__label"
              ><MatchText
                :text="entry.label"
                :search="query"
            /></span>
            <span
              v-if="entry.description"
              class="c-select__desc"
              >{{ entry.description }}</span
            >
          </slot>
          <CIcon
            class="c-select__tick"
            name="check"
          />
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
    text-align: start;
    cursor: inherit;
    background: transparent;
    border: none;
    outline: none;
  }

  /* Several values: the tokens and the filter wrap, and the box grows. */
  .c-select--multiple {
    height: auto;
    min-height: var(--_h);
  }

  .c-select__tokens {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: var(--select-token-gap);
    align-items: center;
    align-self: stretch;
    min-width: 0;
    padding: var(--select-token-gap) 0;
  }

  .c-select--one-line .c-select__tokens {
    flex-wrap: nowrap;
  }

  /* As tall as a token, so the box keeps the input's height in every theme. */
  .c-select__tokens .c-select__filter {
    flex: 1 0 auto;
    max-width: 100%;
    height: var(--select-token-h);
    align-self: center;
  }

  /* The text typed after the tags stands a little apart from them. */
  .c-select__tokens .c-select__filter:not(:first-child) {
    margin-left: calc(var(--select-token-text-gap) - var(--select-token-gap));
  }

  /* On one line a long query scrolls inside the filter. */
  .c-select--one-line .c-select__tokens .c-select__filter {
    flex: 1 1 0;
    min-width: 4ch;
  }

  .c-select__more {
    flex: none;
    font-size: var(--d-tag-fs);
    color: var(--inp-placeholder-fg);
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

  /* Until the first position is computed it would flash at the corner.
     Transparent, not hidden: the focus goes in at that moment, and
     focus() skips a hidden element (under reduced motion every change of
     visibility becomes a 0.01 ms transition). */
  .c-select__list:not([data-placed]) {
    opacity: 0;
  }

  /* A group after rows or another group stands apart, so the groups read
     as groups. */
  .c-select__option + .c-select__section,
  .c-select__section + .c-select__section {
    margin-top: var(--dropdown-group-gap);
  }

  /* In line with the rows' text, which stands past their cursor rule. */
  /* A CText eyebrow in the theme's colour. */
  .c-select__group {
    --text-eyebrow-fg: var(--dropdown-meta-fg);

    padding: var(--space-2) var(--d-input-px) var(--space-1)
      calc(var(--d-input-px) + var(--bw-base));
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
    .c-select:focus-within {
      outline: 2px solid Highlight;
    }

    .c-select__option--active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
</style>
