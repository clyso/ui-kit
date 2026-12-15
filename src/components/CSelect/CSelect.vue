<script setup lang="ts" generic="T extends SelectValue | SelectValue[] | null">
  import {
    computed,
    ref,
    shallowRef,
    useId,
    useModel,
    warn,
    watch,
    type StyleValue,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { controlAttrs } from '../../helpers/attrs';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import type {
    SelectEntry,
    SelectOption,
    SelectValue,
  } from '../../types/select';
  import CIcon from '../CIcon/CIcon.vue';
  import { filterEntries, optionIdOf, optionsOf } from './entries';
  import FieldToken from './FieldToken.vue';
  import { useRemovedStatus } from './removedStatus';
  import SelectList from './SelectList.vue';
  import { useTokenCursor } from './tokenCursor';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';

  // Attributes (a class, a test id) go to the box, which is what a layout
  // places and a test clicks; the list is teleported to the body.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its control, an `<input>` where
  // it takes typing (`filterable`, `remote`, `multiple`, `allowCreate`), else a
  // `<button>`; `class` and `style` go to the box around it.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<HTMLAttributes, 'placeholder'> & {
        /**
         * The values to pick from: single options, and groups of options under
         * a heading.
         */
        options: SelectEntry[];

        /**
         * Grey text shown while nothing is picked. It says what picking means,
         * such as "All clusters".
         */
        placeholder?: string;

        /**
         * Lets the user type in the field to narrow the list to the options
         * whose label or description contains the text. Use it for a list
         * longer than one screen.
         */
        filterable?: boolean;

        /**
         * Loads the options from a server, based on what the user types. The
         * field takes typing and emits `search` with the text. The app passes
         * the matching options in `options` and sets `loading` while it waits.
         * The select does not filter the options itself, and a picked value
         * keeps its label even when the next answer no longer contains it.
         */
        remote?: boolean;

        /**
         * Lets the user type and pick a value that is not in the list: the
         * typed text appears as a row of its own at the top of the list. Use
         * it for a name that the options may not know yet, such as an alert
         * rule that has not fired.
         */
        allowCreate?: boolean;

        /**
         * Lets the user pick several values. `v-model` is then an array, each
         * picked value shows as a token (a small chip) in the field, and the
         * list stays open while the user picks. Typing in the field narrows
         * the list, as with `filterable`.
         */
        multiple?: boolean;

        /**
         * With `multiple`, the largest number of tokens to show. The others are
         * replaced by a count, and its tooltip lists them; the field stays one
         * line tall. Use it for a filter in a toolbar.
         */
        maxTagCount?: number;

        /**
         * Adds a button that empties the select and sets the value to `null`
         * (`[]` with `multiple`). The button replaces the chevron while the
         * pointer is over the field or the focus is in it, and it is always
         * shown on a touch screen.
         */
        clearable?: boolean;

        /**
         * Shows that the options are loading: a spinner appears in the field,
         * and the open list says that it is loading.
         */
        loading?: boolean;

        /**
         * Draws only the rows that are in view in the open list. Use it for
         * thousands of options; a group's heading counts as a row too. The
         * select assumes that every option is as tall as the first ones drawn
         * (this height follows the density), so keep each option to one line,
         * also in the `option` slot. The keys, typing, the filter and
         * `multiple` work over all the options, drawn or not, and screen
         * readers announce the place of the highlighted option ("403 of
         * 1,000").
         */
        virtualScroll?: boolean;

        /**
         * The height of the field. `md` follows the density. Use `sm` (30 px)
         * for a filter in a toolbar, `lg` (44 px) for a single prominent field,
         * and `touch` (44 px) where the user taps with a finger.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /**
         * Turns the select off: it cannot be opened or changed. The value stays
         * readable.
         */
        disabled?: boolean;

        /**
         * The select looks normal and can take focus, but it cannot be opened
         * or changed. Use it for a value that the user may read and copy but
         * not edit.
         */
        readonly?: boolean;

        /**
         * Marks the value as wrong: the field gets a red frame, and screen
         * readers hear that the value is invalid (`aria-invalid`). Use it for
         * a select outside a `CField`; inside a field, the field's `error`
         * does this.
         */
        invalid?: boolean;

        /**
         * The name that screen readers announce for a select with no visible
         * label, such as a filter in a toolbar. Inside a `CField`, the field's
         * label names the select.
         */
        ariaLabel?: string;

        /**
         * The name that screen readers announce for the clear button. When it
         * is left out, the text comes from the current language ("Clear" in
         * English).
         */
        clearLabel?: string;

        /**
         * The word that screen readers announce for a token's remove button,
         * before the token's label. When it is left out, the text comes from
         * the current language ("Remove Lisbon" in English).
         */
        removeLabel?: string;

        /**
         * The word that screen readers announce when a token is removed,
         * before the token's label. When it is left out, the text comes from
         * the current language ("Removed Lisbon" in English).
         */
        removedLabel?: string;

        /**
         * The picked value, or `null` while nothing is picked. With `multiple`,
         * an array of the picked values.
         */
        modelValue?: T;
      }
    >(),
    {
      placeholder: undefined,
      filterable: false,
      remote: false,
      allowCreate: false,
      multiple: false,
      maxTagCount: undefined,
      clearable: false,
      loading: false,
      virtualScroll: false,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      ariaLabel: undefined,
      clearLabel: undefined,
      removeLabel: undefined,
      removedLabel: undefined,
    },
  );

  const locale = useLocale();
  const clearName = computed(
    () => props.clearLabel ?? locale.value.common.clear,
  );
  const removeName = (label: string) =>
    props.removeLabel === undefined
      ? locale.value.select.remove(label)
      : `${props.removeLabel} ${label}`;
  const removedName = (label: string) =>
    props.removedLabel === undefined
      ? locale.value.select.removed(label)
      : `${props.removedLabel} ${label}`;

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));
  // Read-only (in a read-only form): drawn as usual and focusable, but it
  // neither opens nor clears.
  const isLocked = computed(() => isDisabled.value || isReadonly.value);

  const emit = defineEmits<{
    /**
     * Emitted with the new value for `v-model`. Clearing sets `null` (`[]`
     * with `multiple`), never `undefined`.
     */
    'update:modelValue': [value: T];
    /** Emitted when the user empties the select with the clear button. */
    clear: [];
    /**
     * Emitted when the typed text changes, with the text to search for (used
     * with `remote`). It is emitted with `''` when picking a value or closing
     * the list empties the field.
     */
    search: [text: string];
  }>();

  // `v-model`, as `defineModel()` makes it, kept locally while unbound. The
  // prop and the event are declared by hand so that the event is typed `T`:
  // `defineModel()` types a model with no default `T | undefined`. The prop
  // is read as `T`, as `withDefaults` types a prop typed by a parameter as
  // a possible boolean.
  const model = useModel(props as { modelValue?: T }, 'modelValue');

  defineSlots<{
    /**
     * Your own content for each row, in place of its label and description,
     * for example with a status dot or an icon.
     */
    option?: (props: { option: SelectOption; selected: boolean }) => unknown;
    /**
     * Your own picture in place of each option's icon, such as a `CAvatar`.
     * The select still draws the label and the description beside it.
     */
    icon?: (props: { option: SelectOption }) => unknown;
    /**
     * What the list shows when it has no options to show; `search` is the
     * typed text. Screen readers read it out each time it changes as the
     * user types.
     */
    empty?: (props: { search: string }) => unknown;
    /**
     * The text beside the spinner while `loading`, such as "Loading cities…".
     */
    loading?: () => unknown;
    /**
     * Your own text for the count of the tokens that `maxTagCount` hides;
     * `count` is their number.
     */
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

  const overlayTarget = useOverlayTarget();
  const listId = useId();

  const box = ref<HTMLElement | null>(null);
  const control = ref<HTMLElement | null>(null);

  const isOpen = ref(false);
  const query = ref('');
  // By value: a refetch that brings new objects keeps the row lit.
  const activeValue = ref<SelectValue | null>(null);

  const isInvalid = computed(() => props.invalid || fieldInvalid.value);

  // ── Options ──

  const allOptions = computed(() => optionsOf(props.options));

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

  // The picked values' options, kept when the options change (a server's
  // answer to the next search), so a pick keeps its label. Taken at the pick,
  // before the field empties and a new search replaces the options.
  const pickedOptions = shallowRef(new Map<SelectValue, SelectOption>());

  watch(
    [allOptions, values],
    ([options, picked]) => {
      const kept = new Map<SelectValue, SelectOption>();

      for (const value of picked) {
        const option =
          options.find((item) => item.value === value) ??
          pickedOptions.value.get(value);

        if (option) {
          kept.set(value, option);
        }
      }

      pickedOptions.value = kept;
    },
    { immediate: true },
  );

  function keepPicked(option: SelectOption): void {
    pickedOptions.value = new Map(pickedOptions.value).set(
      option.value,
      option,
    );
  }

  /**
   * A picked value's option: from the list, else as it was picked; a value
   * neither holds reads as itself.
   */
  function optionOf(value: SelectValue): SelectOption {
    return (
      allOptions.value.find((option) => option.value === value) ??
      pickedOptions.value.get(value) ?? {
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

  const { said, announce } = useRemovedStatus();
  // With `multiple`, the token ← and → walk to, to remove one from the middle.
  const { cursor: tokenCursor, moveTo: moveTokenCursor } = useTokenCursor(
    () => shownTokens.value.map((token) => token.label),
    announce,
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

  /**
   * What the list shows: the filter applied, empty groups dropped; with
   * `remote`, the options as the server found them.
   */
  const shown = computed<SelectEntry[]>(() =>
    props.remote ? props.options : filterEntries(props.options, query.value),
  );

  watch(query, (text) => emit('search', text));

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
          ...optionsOf(shown.value).filter((option) => !option.disabled),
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
      : optionIdOf(listId, option);
  }

  // ── What the field shows ──

  /** The field is a text input: the filter, after the tokens with `multiple`. */
  const typesText = computed(
    () =>
      props.filterable || props.remote || props.multiple || props.allowCreate,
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

    keepPicked(option);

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

  function remove(value: SelectValue): void {
    setModel(values.value.filter((item) => item !== value));
    announce(removedName(optionOf(value).label));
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
          moveTokenCursor(Math.max(0, cursor - 1));
          break;

        case 'ArrowRight':
          moveTokenCursor(cursor + 1 < shownCount ? cursor + 1 : null);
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
      moveTokenCursor(shownCount - 1);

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
    /** Moves the focus into the select. */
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
        :remove-label="removeName(token.label)"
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
            >{{ locale.select.more(hiddenCount) }}</slot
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
        ($attrs['aria-labelledby'] as string | undefined) ??
        (fieldId ? fieldLabelId : undefined)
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
        :aria-label="clearName"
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
    <SelectList
      v-if="isOpen"
      :id="listId"
      :anchor="box"
      :entries="shown"
      :created="created"
      :active="active"
      :option-id="optionId"
      :is-selected="isSelected"
      :search="query"
      :loading="loading"
      :multiselectable="multiple"
      :labelledby="fieldId ? fieldLabelId : undefined"
      :label="fieldLabelled ? undefined : ariaLabel"
      :virtual="virtualScroll"
      @hover="active = $event"
      @pick="pick"
    >
      <template
        v-if="$slots.option"
        #option="scope"
      >
        <slot
          name="option"
          v-bind="scope"
        ></slot>
      </template>
      <template
        v-if="$slots.icon"
        #icon="scope"
      >
        <slot
          name="icon"
          v-bind="scope"
        ></slot>
      </template>
      <template
        v-if="$slots.empty"
        #empty="scope"
      >
        <slot
          name="empty"
          v-bind="scope"
        ></slot>
      </template>
      <template
        v-if="$slots.loading"
        #loading
      >
        <slot name="loading"></slot>
      </template>
    </SelectList>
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

  @media (forced-colors: active) {
    .c-select:focus-within {
      outline: var(--focus-ring-width) solid Highlight;
    }
  }
</style>
