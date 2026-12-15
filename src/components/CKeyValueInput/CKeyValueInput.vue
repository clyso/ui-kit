<script setup lang="ts">
  import { computed, nextTick, provide, ref, toRaw, useId } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import {
    FIELD_INJECTION_KEY,
    joinIds,
    useFieldControl,
    type FieldContext,
  } from '../../composables/useField';
  import type {
    KeyValueIssue,
    KeyValueLabels,
    KeyValuePair,
  } from '../../types/key-value';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import NoValue from '../CDescriptionItem/NoValue.vue';
  import CInput from '../CInput/CInput.vue';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * Grey text shown in an empty key input, such as an example key (`env`).
     */
    keyPlaceholder?: string;

    /**
     * Grey text shown in an empty value input, such as an example value
     * (`production`).
     */
    valuePlaceholder?: string;

    /**
     * Text shown at the start of every key input. It is not part of the key.
     * Use it, for example, for the `x-amz-meta-` that is sent with every S3
     * metadata key.
     */
    keyPrefix?: string;

    /**
     * A regular expression that every key must match as a whole, such as
     * `/^[a-z0-9-]+$/` for S3 metadata. A row whose key does not match shows
     * the message from `labels.pattern`.
     */
    keyPattern?: RegExp;

    /**
     * A function that checks a key before `keyPattern` does, for example for
     * a reserved prefix or a length. Return a message to mark the row as
     * wrong; return nothing (or `true`) to accept the key.
     */
    validateKey?: (
      key: string,
      pairs: KeyValuePair[],
    ) => string | true | undefined;

    /**
     * A function that checks a value. Return a message to mark the row as
     * wrong; return nothing (or `true`) to accept the value.
     */
    validateValue?: (
      value: string,
      pair: KeyValuePair,
    ) => string | true | undefined;

    /**
     * Allows the same key in several rows. Without it, a repeated key is
     * marked as an error.
     */
    allowDuplicates?: boolean;

    /**
     * The largest number of rows. Once there are that many, the add button
     * is replaced by a note.
     */
    max?: number;

    /**
     * The height of the inputs. `md` follows the density. Use `sm` (30 px)
     * in a dense panel, `lg` (44 px) in a prominent form, and `touch`
     * (44 px) where the user taps with a finger.
     */
    size?: 'sm' | 'md' | 'lg' | 'touch';

    /**
     * The rows are shown and can be focused and copied, but not edited, and
     * no row can be added or removed.
     */
    readonly?: boolean;

    /**
     * Turns the input off: it looks dimmed and cannot take focus. The rows
     * stay readable.
     */
    disabled?: boolean;

    /**
     * Marks the whole input as wrong: every key and value input gets a red
     * frame. Use it for a key–value input outside a `CField`; inside a
     * field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce for the group of rows when it
     * has no visible label. Inside a `CField`, the field's label names the
     * group.
     */
    ariaLabel?: string;

    /**
     * Your own texts for the built-in words: headings, buttons and messages.
     * Each entry you give replaces the text from the current language.
     */
    labels?: Partial<KeyValueLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    keyPlaceholder: undefined,
    valuePlaceholder: undefined,
    keyPrefix: undefined,
    keyPattern: undefined,
    validateKey: undefined,
    validateValue: undefined,
    allowDuplicates: false,
    max: undefined,
    size: 'md',
    readonly: false,
    disabled: false,
    invalid: false,
    ariaLabel: undefined,
    labels: () => ({}),
  });

  // The form's disabled and read-only states reach the control here.
  // The row's buttons a step smaller than its fields, so they read as
  // actions beside them, not as a third field; a finger keeps its size.
  const SMALLER = { sm: 'xs', md: 'sm', lg: 'md', touch: 'touch' } as const;
  const buttonSize = computed(() => SMALLER[props.size]);

  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  /**
   * The rows in order, each one a `{ key, value }` object. A blank row (no
   * key and no value) is never marked as wrong; drop such rows when you
   * save. The component checks the rows itself. In a `CForm`, give its
   * `CField` a rule whose `validator` calls the exposed `validate()`
   * (through a template ref) and returns a message when there are issues.
   * Then a submit shows every row's message, and the form is not sent while
   * a row is wrong.
   */
  const model = defineModel<KeyValuePair[]>({ default: () => [] });

  const emit = defineEmits<{
    /**
     * Emitted when a row is added with the button or with Enter; `index` is
     * the new row's place.
     */
    add: [index: number];
    /** Emitted when a row is removed with its button or with Backspace. */
    remove: [pair: KeyValuePair, index: number];
  }>();

  defineSlots<{
    /**
     * Your own content in place of the dash that a read-only input shows
     * while it has no rows.
     */
    empty?: () => unknown;
  }>();

  const locale = useLocale();

  const text = computed<KeyValueLabels>(() => ({
    ...locale.value.keyValueInput,
    ...props.labels,
  }));

  // The group takes the field's label and message; its inputs are named
  // per row, so the field's context stops here.
  const { fieldInvalid, fieldDescribedBy, fieldLabelId, fieldLabelled } =
    useFieldControl({ group: true });

  provide(FIELD_INJECTION_KEY, undefined as unknown as FieldContext);

  const root = ref<HTMLElement | null>(null);
  const uid = useId();

  // Stable ids per row, so the focus and the message stay with a row while
  // rows come and go above it, however the array changes: replaced, or
  // pushed to and spliced in place by the app. A row keeps its id by its
  // object; a new object where one stood (an app that copies each pair on
  // change) takes the id of the row at its place.
  let sequence = 0;
  const idOf = new WeakMap<KeyValuePair, number>();
  let previous: number[] = [];

  const ids = computed<number[]>(() => {
    const pairs = model.value;
    const used = new Set<number>();
    const sameLength = pairs.length === previous.length;
    const next = pairs.map((pair, at) => {
      let id = idOf.get(toRaw(pair));

      if (id === undefined || used.has(id)) {
        const there = sameLength ? previous[at] : undefined;

        id =
          there !== undefined &&
          !used.has(there) &&
          !pairs.some(
            (other) => other !== pair && idOf.get(toRaw(other)) === there,
          )
            ? there
            : ++sequence;
        idOf.set(toRaw(pair), id);
      }

      used.add(id);

      return id;
    });

    previous = next;

    return next;
  });

  // Rows left at least once: only they show their messages, so a row is
  // not red while it is being typed. `validate()` shows them all.
  const left = ref(new Set<number>());
  const showAll = ref(false);

  const isEditable = computed(() => !isDisabled.value && !isReadonly.value);
  const isFull = computed(
    () => props.max !== undefined && model.value.length >= props.max,
  );

  function verdict(result: string | true | undefined): string | undefined {
    return typeof result === 'string' && result !== '' ? result : undefined;
  }

  /**
   * Every issue, shown or not, at most one per row: the key's first. A
   * repeated key marks every row that holds it, so the row just typed in
   * says so, whichever of the two came first.
   */
  const issues = computed<KeyValueIssue[]>(() => {
    const pairs = model.value;
    const count = new Map<string, number>();
    const found: KeyValueIssue[] = [];

    for (const pair of pairs) {
      const key = pair.key.trim();

      if (key !== '') {
        count.set(key, (count.get(key) ?? 0) + 1);
      }
    }

    pairs.forEach((pair, index) => {
      const key = pair.key.trim();
      const blank = key === '' && pair.value.trim() === '';
      let message: string | undefined;
      let field: KeyValueIssue['field'] = 'key';

      if (blank) {
        return;
      }

      if (key === '') {
        message = text.value.required;
      } else if (!props.allowDuplicates && (count.get(key) ?? 0) > 1) {
        message = text.value.duplicate(key);
      } else {
        // The app's own check first: it says more than "not a valid key".
        message = verdict(props.validateKey?.(pair.key, pairs));

        if (
          !message &&
          props.keyPattern &&
          !wholeMatch(props.keyPattern, key)
        ) {
          message = text.value.pattern(key);
        }
      }

      if (!message) {
        message = verdict(props.validateValue?.(pair.value, pair));
        field = 'value';
      }

      if (message) {
        found.push({ index, field, message });
      }
    });

    return found;
  });

  function wholeMatch(pattern: RegExp, key: string): boolean {
    // Anchored as a whole, so an alternation (`a|ab`) is tried in full.
    const whole = new RegExp(
      `^(?:${pattern.source})$`,
      pattern.flags.replace(/[gy]/g, ''),
    );

    return whole.test(key);
  }

  const shownIssues = computed(() => {
    const byRow = new Map<number, KeyValueIssue>();

    for (const issue of issues.value) {
      const id = ids.value[issue.index];

      if (id !== undefined && (showAll.value || left.value.has(id))) {
        byRow.set(issue.index, issue);
      }
    }

    return byRow;
  });

  // The field's error with no row to point at reddens every input.
  const allInvalid = computed(
    () => props.invalid || (fieldInvalid.value && shownIssues.value.size === 0),
  );

  function isInvalid(index: number, field: KeyValueIssue['field']): boolean {
    return allInvalid.value || shownIssues.value.get(index)?.field === field;
  }

  function messageId(id: number): string {
    return `${uid}-${id}-message`;
  }

  function describedBy(
    index: number,
    id: number,
    field: KeyValueIssue['field'],
  ): string | undefined {
    return joinIds(
      shownIssues.value.get(index)?.field === field ? messageId(id) : undefined,
      fieldDescribedBy.value,
    );
  }

  // ── Changes ──

  function update(index: number, change: Partial<KeyValuePair>): void {
    model.value = model.value.map((pair, at) => {
      if (at !== index) {
        return pair;
      }

      const next = { ...pair, ...change };
      const id = idOf.get(toRaw(pair));

      if (id !== undefined) {
        idOf.set(toRaw(next), id);
      }

      return next;
    });
  }

  function focusInput(
    id: number | undefined,
    field: KeyValueIssue['field'],
  ): void {
    void nextTick(() => {
      const input =
        id === undefined
          ? null
          : root.value?.querySelector<HTMLInputElement>(
              `[data-row="${id}"] input[data-field="${field}"]`,
            );

      if (input) {
        input.focus();
        // At the end, to go on typing or deleting.
        input.setSelectionRange(input.value.length, input.value.length);
      } else {
        root.value?.querySelector<HTMLElement>('.c-kv__add')?.focus();
      }
    });
  }

  /** Adds a blank row at `index` (the end by default) and puts the caret in its key. */
  function add(index = model.value.length): void {
    if (!isEditable.value || isFull.value) {
      return;
    }

    const id = ++sequence;
    const pairs = [...model.value];
    const pair = { key: '', value: '' };

    idOf.set(toRaw(pair), id);
    pairs.splice(index, 0, pair);
    model.value = pairs;
    emit('add', index);
    focusInput(id, 'key');
  }

  function remove(index: number, focus: 'next' | 'previous' = 'next'): void {
    const pair = model.value[index];

    if (!isEditable.value || pair === undefined) {
      return;
    }

    const order = ids.value.filter((_, at) => at !== index);
    const next =
      focus === 'previous'
        ? (order[index - 1] ?? order[index])
        : (order[index] ?? order[index - 1]);

    left.value.delete(ids.value[index]!);
    model.value = model.value.filter((_, at) => at !== index);
    emit('remove', pair, index);
    focusInput(next, focus === 'previous' ? 'value' : 'key');
  }

  // ── Keys ──

  function composing(event: KeyboardEvent): boolean {
    return event.isComposing || event.keyCode === 229;
  }

  function onKeyKeydown(event: KeyboardEvent, index: number): void {
    const pair = model.value[index];

    if (!pair || composing(event) || !isEditable.value) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      focusInput(ids.value[index], 'value');
    } else if (
      event.key === 'Backspace' &&
      pair.key === '' &&
      pair.value === ''
    ) {
      event.preventDefault();
      remove(index, 'previous');
    }
  }

  function onValueKeydown(event: KeyboardEvent, index: number): void {
    const pair = model.value[index];

    if (!pair || composing(event) || !isEditable.value) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      add(index + 1);
    } else if (
      event.key === 'Backspace' &&
      pair.key === '' &&
      pair.value === ''
    ) {
      event.preventDefault();
      remove(index, 'previous');
    }
  }

  // A row's messages show once the focus leaves the row.
  function onRowFocusOut(event: FocusEvent, id: number): void {
    const row = event.currentTarget as HTMLElement;

    if (!row.contains(event.relatedTarget as Node | null)) {
      left.value = new Set(left.value).add(id);
    }
  }

  defineExpose({
    /**
     * Moves the focus into the first key, or to the add button when there
     * are no rows.
     */
    focus: () => focusInput(ids.value[0], 'key'),
    /**
     * Shows the message of every wrong row and returns the list of issues;
     * an empty array means that all the rows are right. Call it on submit, or
     * from the `validator` of a `CField` rule inside a `CForm`.
     */
    validate: (): KeyValueIssue[] => {
      showAll.value = true;

      return issues.value;
    },
  });
</script>

<template>
  <div
    ref="root"
    class="c-kv"
    :class="[
      `c-kv--${size}`,
      { 'c-kv--disabled': isDisabled, 'c-kv--readonly': isReadonly },
    ]"
    role="group"
    :aria-labelledby="fieldLabelId"
    :aria-label="fieldLabelled ? undefined : ariaLabel"
    :aria-describedby="fieldDescribedBy"
  >
    <div class="c-kv__body">
      <div
        v-if="model.length > 0"
        class="c-kv__head"
        aria-hidden="true"
      >
        <span>{{ text.key }}</span>
        <span>{{ text.value }}</span>
      </div>

      <ul
        v-if="model.length > 0"
        class="c-kv__rows"
      >
        <li
          v-for="(pair, index) in model"
          :key="ids[index]"
          class="c-kv__row"
          :data-row="ids[index]"
          @focusout="onRowFocusOut($event, ids[index]!)"
        >
          <div class="c-kv__pair">
            <CInput
              class="c-kv__key"
              data-field="key"
              :model-value="pair.key"
              :size="size"
              :placeholder="keyPlaceholder"
              :aria-label="text.keyName(index)"
              :invalid="isInvalid(index, 'key')"
              :aria-describedby="describedBy(index, ids[index]!, 'key')"
              :disabled="isDisabled"
              :readonly="isReadonly"
              autocomplete="off"
              spellcheck="false"
              @update:model-value="update(index, { key: $event })"
              @keydown="onKeyKeydown($event, index)"
            >
              <template
                v-if="keyPrefix"
                #prefix
                >{{ keyPrefix }}</template
              >
            </CInput>

            <CInput
              class="c-kv__value"
              data-field="value"
              :model-value="pair.value"
              :size="size"
              :placeholder="valuePlaceholder"
              :aria-label="text.valueName(index)"
              :invalid="isInvalid(index, 'value')"
              :aria-describedby="describedBy(index, ids[index]!, 'value')"
              :disabled="isDisabled"
              :readonly="isReadonly"
              autocomplete="off"
              @update:model-value="update(index, { value: $event })"
              @keydown="onValueKeydown($event, index)"
            />

            <CButton
              v-if="!isReadonly"
              class="c-kv__remove"
              variant="ghost"
              icon="x"
              :size="buttonSize"
              :disabled="isDisabled"
              :label="text.remove(pair.key.trim(), index)"
              @click="remove(index)"
            />
          </div>

          <CCollapseTransition :show="shownIssues.has(index)">
            <p
              :id="messageId(ids[index]!)"
              class="c-kv__message"
            >
              {{ shownIssues.get(index)?.message }}
            </p>
          </CCollapseTransition>
        </li>
      </ul>

      <!-- Nothing while it is empty: the Add button below says what to do.
           A read-only field has no button: a dash, as a description list
           shows for a value it does not have. -->
      <slot
        v-else-if="isReadonly"
        name="empty"
      >
        <NoValue :label="text.noValue" />
      </slot>

      <div
        v-if="!isReadonly"
        class="c-kv__foot"
      >
        <CButton
          v-if="!isFull"
          class="c-kv__add"
          variant="outline"
          icon="plus"
          :size="buttonSize"
          :disabled="isDisabled"
          @click="add()"
        >
          {{ text.add }}
        </CButton>
        <span
          v-else
          class="c-kv__limit"
          >{{ text.limit(model.length, max!) }}</span
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* The root is the container the rows measure: a phone, a narrow drawer
     or a side panel stacks each key over its value. */
  /* The remove column is as wide as its button, a step smaller than the
     fields, so the head's Key and Value stay over their fields. */
  .c-kv {
    --_remove-w: var(--btn-h-sm);

    container-type: inline-size;
    min-width: 0;
    font-family: var(--font-sans);
  }

  .c-kv__body {
    display: flex;
    flex-direction: column;
    gap: var(--kv-row-gap);
  }

  .c-kv__head,
  .c-kv__pair {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr) var(--_remove-w);
    gap: var(--kv-gap);
    align-items: center;
  }

  .c-kv--sm {
    --_remove-w: var(--btn-h-xs);
  }

  .c-kv--lg {
    --_remove-w: var(--d-input-h);
  }

  .c-kv--touch {
    --_remove-w: var(--btn-h-touch);
  }

  .c-kv--readonly .c-kv__head,
  .c-kv--readonly .c-kv__pair {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  }

  .c-kv__head {
    margin-bottom: calc(var(--kv-row-gap) * -0.5);
    font-size: var(--kv-head-size);
    font-weight: 500;
    color: var(--kv-head-fg);
  }

  .c-kv__rows {
    display: flex;
    flex-direction: column;
    gap: var(--kv-row-gap);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .c-kv__row {
    min-width: 0;
  }

  .c-kv__key,
  .c-kv__value {
    min-width: 0;
  }

  /* Right beside the value, the gap between the two fields away. */
  .c-kv__remove {
    justify-self: start;
  }

  .c-kv__message {
    padding-top: var(--kv-message-gap);
    margin: 0;
    font-size: var(--kv-message-size);
    line-height: 1.45;
    color: var(--kv-error-fg);
  }

  .c-kv__foot {
    display: flex;
    align-items: center;
  }

  .c-kv__limit {
    font-size: var(--kv-empty-size);
    color: var(--kv-empty-fg);
  }

  /* Narrow: the key over its value, the remove button beside both, a rule
     between rows so each pair reads as one. */
  @container (max-width: 440px) {
    .c-kv__head {
      display: none;
    }

    .c-kv__pair {
      grid-template-columns: minmax(0, 1fr) var(--_remove-w);
      row-gap: var(--kv-stack-gap);
    }

    .c-kv__key {
      grid-row: 1;
      grid-column: 1;
    }

    .c-kv__value {
      grid-row: 2;
      grid-column: 1;
    }

    .c-kv__remove {
      grid-row: 1 / span 2;
      grid-column: 2;
    }

    .c-kv--readonly .c-kv__pair {
      grid-template-columns: minmax(0, 1fr);
    }

    .c-kv__rows {
      gap: 0;
    }

    .c-kv__row {
      padding: var(--kv-row-gap) 0;
      border-top: var(--kv-stack-rule);
    }

    .c-kv__row:first-child {
      padding-top: 0;
      border-top: 0;
    }
  }
</style>
