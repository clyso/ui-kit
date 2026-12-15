<script setup lang="ts" generic="Model extends object">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    provide,
    reactive,
    ref,
    toRaw,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { FormHTMLAttributes } from 'vue';
  import { FOCUSABLE } from '../../helpers/focus';
  import { useHeldFocus } from '../CLoading/useLoadingOverlay';
  import { provideFormState } from '../../composables/useFormState';
  import { hasContent } from '../../helpers/slots';
  import { useLocale } from '../../i18n/useLocale';
  import type {
    FormErrors,
    FormExpose,
    FormLabels,
    FormRule,
    FormRules,
    FormValidateOn,
  } from '../../types/form';
  import {
    FORM_INJECTION_KEY,
    cloneValue,
    getPath,
    hasPath,
    runRules,
    type FormItemEntry,
  } from './formContext';

  // Native attributes (`FormHTMLAttributes`) go to its `<form>`.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<
        FormHTMLAttributes,
        'onInvalid' | 'onSubmit' | 'onReset'
      > & {
        /**
         * The values that the fields edit, as one `reactive` object. The form
         * does not bind them: each control keeps its own
         * `v-model="model.bucket"`, and the `CField` around it with
         * `name="bucket"` tells the form which value to check there. `reset()`
         * puts back what the model held when the form was created; after
         * loading a record, call `reset(record)`.
         */
        model: Model;

        /**
         * The checks, keyed by the `name` of the field:
         * `{ bucket: [{ required: true }, { pattern: /^[a-z0-9-]+$/, message: '…' }] }`.
         * With the type `FormRules<typeof model>`, a misspelt name is an
         * error. A field's own `rules` run after these. Only the fields on
         * screen are checked: a rule without a `CField` of the same name
         * checks nothing.
         */
        rules?: NoInfer<FormRules<Model>>;

        /**
         * When a field is checked for the first time: `submit` (nothing turns
         * red before the first submit), `blur` (from the first time the focus
         * leaves the field) or `change` (from the first change). After a
         * submit, each change and blur checks the field again.
         */
        validateOn?: FormValidateOn;

        /**
         * Turns off every control and button in the form, however deeply
         * nested, and the form cannot be submitted. Use it while the form is
         * being saved, or for a user who may not change it. It wins over a
         * control's own `disabled="false"`. A modal, a drawer or a popover
         * written inside the form is drawn outside it and keeps its own state.
         * The same is true for a button outside the form that is tied to it by
         * `form` (a modal's Submit): give that button `loading` while the form
         * saves.
         */
        disabled?: boolean;

        /**
         * Every control shows its value and can take focus, but the user
         * cannot change it, and the form cannot be submitted (its
         * `type="submit"` buttons are off). Use it, for example, for a
         * settings page before the user presses Edit. As with `disabled`, a
         * modal, a drawer or a popover inside keeps its own state.
         */
        readonly?: boolean;

        /**
         * Your own messages for the built-in checks. Each one you give replaces
         * the text from the current language ("This field is required." in
         * English).
         */
        labels?: Partial<FormLabels>;
      }
    >(),
    {
      rules: () => ({}),
      validateOn: 'submit',
      disabled: false,
      readonly: false,
      labels: undefined,
    },
  );

  const emit = defineEmits<{
    /**
     * Emitted with the model, ready to save, when the form is submitted and
     * every check passes. The form is submitted by Enter in a field, or by a
     * `type="submit"` button inside the form or tied to it by `form` with
     * the form's `id`.
     */
    submit: [model: Model];
    /**
     * Emitted when the form is submitted but a check fails, with the messages
     * keyed by field name. The first wrong field already has the focus.
     */
    invalid: [errors: FormErrors];
    /** Emitted when `reset()` runs or a `type="reset"` button is pressed. */
    reset: [];
  }>();

  defineSlots<{
    /** The fields: `CField`s with a `name`, and any content around them. */
    default?: () => unknown;
    /**
     * The buttons at the end of the form, in a row: Reset (`type="reset"`)
     * first, then Submit (`type="submit"`) last. They are disabled together
     * with the form. In a modal or a drawer, put them in its `#footer`
     * instead and tie them to the form with `form`.
     */
    actions?: () => unknown;
  }>();

  const slots = useSlots();
  const errors = reactive<FormErrors>({});
  const submitted = ref(false);
  const validating = ref(false);
  const touched = new Set<string>();
  const items = new Set<FormItemEntry>();
  // The latest check of each field, kept after it settles: an older one
  // still running answers with it.
  const pending = new Map<string, Promise<string | undefined>>();
  // Counts resets and clears: a submit whose checks were running across
  // one is dropped, since its answer no longer holds.
  let generation = 0;
  // Changes the form makes itself (reset, a new model) check nothing.
  let quiet = false;

  function takeCopy(): Record<string, unknown> {
    return cloneValue({ ...toRaw(props.model) }) as Record<string, unknown>;
  }

  // A copy of the values the form started with, for `reset()`.
  let initial = takeCopy();

  function hush(): void {
    quiet = true;
    // After the watchers the change set off have run.
    void nextTick(() => {
      quiet = false;
    });
  }

  const locale = useLocale();

  const labels = computed<FormLabels>(() => ({
    ...locale.value.form,
    ...props.labels,
  }));

  const model = (): Record<string, unknown> =>
    props.model as Record<string, unknown>;

  function asList(rules: FormRule | FormRule[] | undefined): FormRule[] {
    if (!rules) {
      return [];
    }

    return Array.isArray(rules) ? rules : [rules];
  }

  function rulesOf(name: string, own: FormRule[]): FormRule[] {
    const all = props.rules as Record<string, FormRule | FormRule[]>;

    return [...asList(all[name]), ...own];
  }

  function itemOf(name: string): FormItemEntry | undefined {
    return [...items].find((item) => item.name() === name);
  }

  // A newer check of the same field overtakes an older one still running:
  // only the latest decides the message, and the older call answers with
  // the newer one's. A check cleared away shows nothing.
  function check(name: string): Promise<string | undefined> {
    const item = itemOf(name);
    // Text the control refuses (a day it does not take) is wrong whatever
    // the model holds: the rules are not asked.
    const refused = item?.controlError?.();
    const run: Promise<string | undefined> = (
      refused
        ? Promise.resolve(refused)
        : runRules(
            rulesOf(name, item?.rules() ?? []),
            getPath(props.model, name),
            model(),
            labels.value,
            item?.label(),
          )
    ).then((message) => {
      const newest = pending.get(name);

      if (newest !== run) {
        return newest ?? message;
      }

      if (message) {
        errors[name] = message;
      } else {
        delete errors[name];
      }

      return message;
    });

    pending.set(name, run);

    return run;
  }

  function fieldNames(): string[] {
    return [...new Set([...items].map((item) => item.name()).filter(Boolean))];
  }

  /**
   * Checks every field on screen (or the `names` given) and shows the
   * messages; from then on each change checks its field again. Resolves
   * whether all passed.
   */
  // Each misspelt name is told once, not on every submit.
  const told = new Set<string>();

  // A name the model does not have checks `undefined`: "required" on a
  // field that is filled in. Asked at the check, not at set-up, so a
  // record loaded into the model in the meantime counts.
  function warnUnknownNames(names: string[]): void {
    for (const name of names) {
      if (told.has(name) || hasPath(props.model, name)) {
        continue;
      }

      told.add(name);
      warn(
        `CForm: the model has no "${name}", so the field or rule of that name checks an empty value. Check the spelling, or start "${name}" in the model.`,
      );
    }
  }

  async function validate(names?: string[]): Promise<boolean> {
    if (!names) {
      submitted.value = true;
    }

    // Vue's `warn` says nothing in a production build.
    warnUnknownNames([...fieldNames(), ...Object.keys(props.rules)]);

    const results = await Promise.all((names ?? fieldNames()).map(check));

    return results.every((message) => !message);
  }

  /** Checks one field and shows its message. Resolves whether it passed. */
  async function validateField(name: string): Promise<boolean> {
    return !(await check(name));
  }

  /**
   * Takes the messages away, of the `names` given or of every field, without
   * changing a value. A check still running for them is dropped.
   */
  function clearValidate(names?: string[]): void {
    for (const name of names ?? Object.keys(errors)) {
      delete errors[name];
    }

    for (const name of names ?? [...pending.keys()]) {
      pending.delete(name);
    }

    generation += 1;
  }

  /**
   * Puts back the values the model held when the form was set up, and
   * clears every message: the form is as if never sent. Given `values` (a
   * record just loaded), puts those in instead and keeps them as what a
   * later reset goes back to.
   */
  function reset(values?: Model): void {
    if (values) {
      initial = cloneValue({ ...toRaw(values) }) as Record<string, unknown>;
    }

    const target = model();

    for (const key of Object.keys(target)) {
      if (!(key in initial)) {
        delete target[key];
      }
    }

    hush();

    for (const [key, value] of Object.entries(initial)) {
      target[key] = cloneValue(value);
    }

    submitted.value = false;
    touched.clear();
    clearValidate();
    emit('reset');
  }

  // The wrong field highest in the page takes the focus, and the browser
  // scrolls it into view.
  function focusFirstInvalid(): void {
    const first = [...items]
      .filter((item) => errors[item.name()])
      .map((item) => item.element())
      .filter((element): element is HTMLElement => !!element)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      )[0];

    const target =
      first?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      first?.querySelector<HTMLElement>(FOCUSABLE);

    target?.focus();
  }

  async function onSubmit(): Promise<void> {
    if (props.disabled || props.readonly || validating.value) {
      return;
    }

    validating.value = true;

    const started = generation;

    try {
      const valid = await validate();

      // Reset, cleared or gone while the checks ran: the answer is stale.
      if (started !== generation) {
        return;
      }

      if (valid) {
        emit('submit', props.model);
      } else {
        focusFirstInvalid();
        emit('invalid', { ...errors });
      }
    } finally {
      validating.value = false;
    }
  }

  function live(name: string): boolean {
    return submitted.value || touched.has(name);
  }

  // Another model object (the page loaded the record again): its values
  // are the ones a reset goes back to, and the form starts over.
  watch(
    () => props.model,
    () => {
      hush();
      initial = takeCopy();
      submitted.value = false;
      touched.clear();
      clearValidate();
    },
  );

  onBeforeUnmount(() => {
    generation += 1;
  });

  const disabled = computed(() => props.disabled);
  const readonly = computed(() => props.readonly);

  // A disabled fieldset takes the focus from the control in it: Enter in a
  // field or a click on Submit, then the form is disabled while it saves,
  // and the focus would fall to the page (out of a modal it is in). The
  // form holds it meanwhile, and gives it back once it is enabled again,
  // unless the user has put it somewhere since.
  const formElement = ref<HTMLFormElement | null>(null);
  const fieldset = ref<HTMLFieldSetElement | null>(null);

  useHeldFocus(disabled, fieldset, formElement);

  // Every control inside, however deep, takes the form's state.
  provideFormState({ disabled, readonly });

  provide(FORM_INJECTION_KEY, {
    errors,
    disabled,
    readonly,
    rulesOf,
    valueOf: (name) => getPath(props.model, name),
    register(item) {
      items.add(item);

      return () => {
        items.delete(item);

        // A field taken off the page takes its message with it.
        if (!itemOf(item.name())) {
          clearValidate([item.name()]);
        }
      };
    },
    onBlur(name) {
      // Disabling the form (it is saved) takes the focus from the field:
      // that is no user leaving it, and asks no server again.
      if (props.disabled) {
        return;
      }

      if (props.validateOn === 'blur') {
        touched.add(name);
      }

      if (live(name)) {
        void check(name);
      }
    },
    onChange(name, byUser) {
      if (quiet) {
        return;
      }

      if (props.validateOn === 'change' && byUser) {
        touched.add(name);
      }

      if (live(name)) {
        void check(name);
      }
    },
  });

  defineExpose({
    /**
     * Checks every field on screen, or only the fields in `names`, and shows
     * their messages. From then on, each change checks its field again. The
     * promise resolves to `true` when all the checks pass.
     */
    validate,
    /**
     * Checks one field and shows its message. The promise resolves to `true`
     * when the check passes.
     */
    validateField,
    /**
     * Puts back the values that the model held when the form was created, and
     * clears every message. With `values` (a record just loaded), it puts
     * those into the model instead and makes them the state that a later
     * reset goes back to.
     */
    reset,
    /**
     * Removes the messages of the fields in `names`, or of every field,
     * without changing any value.
     */
    clearValidate,
    /** The messages on screen, keyed by field name. */
    errors: errors as Readonly<FormErrors>,
  } satisfies FormExpose<Model>);
</script>

<template>
  <!-- novalidate: the controls carry `required` for screen readers, and the
       browser's own bubbles would stop the form before its checks run. -->
  <form
    ref="formElement"
    class="c-form"
    novalidate
    :aria-busy="validating || undefined"
    @submit.prevent="onSubmit"
    @reset.prevent="reset()"
  >
    <!-- A disabled fieldset disables every native control and button in
         it, however deep, the Submit button too. -->
    <fieldset
      ref="fieldset"
      class="c-form__body"
      :disabled="disabled"
    >
      <slot></slot>

      <div
        v-if="hasContent(slots.actions?.())"
        class="c-form__actions"
      >
        <slot name="actions"></slot>
      </div>
    </fieldset>
  </form>
</template>

<style scoped>
  .c-form {
    min-width: 0;
  }

  /* Holds the focus only while it is disabled, with nothing to act on. */
  .c-form:focus {
    outline: none;
  }

  /* The fieldset is only there to disable: no frame, no room of its own. */
  .c-form__body {
    display: flex;
    flex-direction: column;
    gap: var(--d-stack);
    min-width: 0;
    padding: 0;
    margin: 0;
    border: 0;
  }

  .c-form__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
