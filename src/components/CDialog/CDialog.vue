<script setup lang="ts">
  import {
    computed,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    ref,
    useId,
    useSlots,
    watch,
  } from 'vue';
  import type { DialogHTMLAttributes } from 'vue';
  import { runConfirm } from '../../helpers/confirm';
  import { hasContent } from '../../helpers/slots';
  import CButton from '../CButton/CButton.vue';
  import CField from '../CField/CField.vue';
  import CInput from '../CInput/CInput.vue';
  import CModal from '../CModal/CModal.vue';

  // Native attributes (`DialogHTMLAttributes`), `class` and `style` go to the
  // `<dialog>` of the `CModal` it is drawn in, while it is open.
  interface Props extends /* @vue-ignore */ Omit<
    DialogHTMLAttributes,
    'title' | 'open' | 'onCancel'
  > {
    /** The question, or what the user is told: "Pause replication?". */
    title: string;

    /** The consequence, in a sentence: read out with the title. Markup goes in the default slot. */
    description?: string;

    /**
     * `confirm` asks, with Cancel and the confirm button; `alert` tells,
     * with one button.
     */
    type?: 'confirm' | 'alert';

    /** The confirm button: a verb ("Pause replication"). Left out: "Confirm", or "OK" in an alert. */
    confirmText?: string;

    /** The way out of a `confirm`. */
    cancelText?: string;

    /**
     * An action that cannot be undone: a warning sign before the title, the
     * dialog announced as an alert, the confirm button red, and Cancel holds
     * the focus unless `focus` says otherwise.
     */
    danger?: boolean;

    /**
     * Which button holds the focus as it opens, so Enter presses it. Left
     * out: the confirm button, Cancel in a `danger` dialog.
     */
    focus?: 'confirm' | 'cancel';

    /**
     * The action runs elsewhere (a store, a job): the confirm button spins,
     * Cancel, Esc and a click outside do nothing. A promise from `@confirm`
     * does this by itself.
     */
    loading?: boolean;

    /** The panel's width. */
    width?: number | string;

    /**
     * The resource's name, typed to confirm: for an action that cannot be
     * undone (deleting a bucket). A field asks for it under the message,
     * holds the focus, and the confirm button stays disabled until the
     * name matches; spaces around it do not count.
     */
    confirmName?: string;

    /** Above the name field. */
    confirmNameText?: string;

    /**
     * The confirm handler, bound as `@confirm`: the confirm button, or
     * Enter outside a button. While a Promise it returns runs, the button
     * spins and the dialog waits; it closes when the promise resolves and
     * stays open when it rejects, so the action can be tried again, the
     * error reported as Vue reports a handler's. Returning `false`, or a
     * promise of `false`, keeps it open with nothing reported: the app
     * declined on purpose. As `CPopconfirm` and `useDialog` do. An inline
     * handler returns what it assigns: `@confirm="open = false"` keeps it
     * open; use a block, `@confirm="() => { open = false }"`.
     */
    onConfirm?: () => unknown;
  }

  const props = withDefaults(defineProps<Props>(), {
    description: undefined,
    type: 'confirm',
    confirmText: undefined,
    cancelText: 'Cancel',
    danger: false,
    focus: undefined,
    loading: false,
    width: 420,
    confirmName: undefined,
    confirmNameText: 'Type the name to confirm',
    onConfirm: undefined,
  });

  const emit = defineEmits<{
    /** Closed without confirming: Cancel, Esc, a click outside, the close button. */
    cancel: [];
  }>();

  defineSlots<{
    /** The message with markup of its own, under the title. */
    default?: () => unknown;
  }>();

  /**
   * Open or closed: `v-model:show`. Confirming closes it, at once or when
   * the promise `@confirm` returns resolves; never when `@confirm` returns
   * `false`.
   */
  const show = defineModel<boolean>('show', { default: false });

  // A promise `@confirm` returned, still running.
  const busy = ref(false);
  const instance = getCurrentInstance();
  const isBusy = computed(() => props.loading || busy.value);

  const slots = useSlots();

  const confirmLabel = computed(
    () => props.confirmText ?? (props.type === 'alert' ? 'OK' : 'Confirm'),
  );

  const focusCancel = computed(
    () =>
      props.type === 'confirm' &&
      (props.focus ?? (props.danger ? 'cancel' : 'confirm')) === 'cancel',
  );

  // ── The name typed to confirm ──

  const asksName = computed(
    () => props.type === 'confirm' && !!props.confirmName,
  );
  const typed = ref('');
  const nameField = ref<HTMLElement | null>(null);
  const nameMatches = computed(
    () => !asksName.value || typed.value.trim() === props.confirmName,
  );

  // Each opening starts empty, the cursor in the field. The modal opens
  // its dialog a tick later and `showModal()` focuses a button: wait for
  // the dialog, then take the focus.
  watch(
    show,
    async (open) => {
      if (!open || !asksName.value) {
        return;
      }

      typed.value = '';

      for (let frame = 0; frame < 10 && show.value; frame++) {
        await nextTick();

        if (nameField.value?.closest('dialog')?.open) {
          break;
        }

        await new Promise((done) => requestAnimationFrame(done));
      }

      const input = nameField.value?.querySelector<HTMLInputElement>('input');

      input?.focus();

      // What the message holds lays itself out once the dialog is open (a
      // list measures its width), and the field under it moves down out of
      // a body that scrolls: brought back into view once that has settled.
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      );

      if (input && document.activeElement === input) {
        input.scrollIntoView?.({ block: 'nearest' });
      }
    },
    { immediate: true },
  );

  // As CPopconfirm: while a promise the handler returns runs, the button
  // spins; it closes when the promise resolves, and stays open when it
  // rejects (the error reported) or the handler declines with `false`.
  async function confirm(): Promise<void> {
    if (isBusy.value || !nameMatches.value) {
      return;
    }

    await runConfirm(
      props.onConfirm,
      busy,
      () => {
        show.value = false;
      },
      instance,
      'CDialog @confirm',
    );
  }

  function onShow(value: boolean): void {
    if (!value) {
      emit('cancel');
    }

    show.value = value;
  }

  // Enter anywhere in the dialog but on a control (which Enter presses
  // itself) confirms: the dialog's own surface after a click on its text.
  // Never in a `danger` dialog: there only the confirm button itself
  // destroys, so a stray Enter after a click on the text does nothing.
  // The modal draws the dialog elsewhere, so the key is heard on the window
  // and kept to this one dialog.
  const actions = ref<HTMLElement | null>(null);

  function onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const own = actions.value?.closest('dialog');

    if (
      event.key !== 'Enter' ||
      props.danger ||
      event.defaultPrevented ||
      event.isComposing ||
      !own ||
      !target ||
      !own.contains(target) ||
      target.closest('button, a, input, textarea, select, [role="button"]')
    ) {
      return;
    }

    event.preventDefault();
    confirm();
  }

  // A message in the slot describes the dialog as `description` does: the
  // modal names only its own line, so the dialog is pointed at the body
  // once it is drawn. The modal draws its body after the dialog opened,
  // after the actions: watched too.
  const bodyId = useId();
  const body = ref<HTMLElement | null>(null);

  watch(
    [actions, body],
    ([element, message]) => {
      const dialog = element?.closest('dialog');

      if (dialog && !props.description && message) {
        dialog.setAttribute('aria-describedby', bodyId);
      }
    },
    { flush: 'post' },
  );

  watch(
    show,
    (open) => {
      if (typeof window === 'undefined') {
        return;
      }

      if (open) {
        window.addEventListener('keydown', onKeydown);
      } else {
        window.removeEventListener('keydown', onKeydown);
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <CModal
    :show="show"
    :title="title"
    :description="description"
    :danger="danger"
    :persistent="isBusy"
    :width="width"
    @update:show="onShow"
  >
    <div
      v-if="hasContent(slots.default?.())"
      :id="bodyId"
      ref="body"
      class="c-dialog__body c-modal__flow"
    >
      <slot></slot>
    </div>

    <form
      v-if="asksName"
      ref="nameField"
      class="c-dialog__name"
      @submit.prevent="confirm"
    >
      <CField :label="confirmNameText">
        <template #label-end>
          <code class="c-dialog__name-code">{{ confirmName }}</code>
        </template>
        <CInput
          v-model="typed"
          :placeholder="confirmName"
          autocomplete="off"
          spellcheck="false"
          :readonly="isBusy"
        />
      </CField>
    </form>

    <template #footer>
      <span
        ref="actions"
        class="c-dialog__actions"
      >
        <CButton
          v-if="type === 'confirm'"
          :autofocus="(!asksName && focusCancel) || undefined"
          :disabled="isBusy"
          @click="onShow(false)"
          >{{ cancelText }}</CButton
        >
        <CButton
          variant="solid"
          :color="danger ? 'error' : 'primary'"
          :autofocus="(!asksName && !focusCancel) || undefined"
          :disabled="!nameMatches"
          :loading="isBusy"
          @click="confirm"
          >{{ confirmLabel }}</CButton
        >
      </span>
    </template>
  </CModal>
</template>

<style scoped>
  /* Only there to find the dialog: the buttons sit in the modal's footer. */
  .c-dialog__actions {
    display: contents;
  }

  /* Room for the field's focus ring: the modal's body scrolls and would
     clip it. */
  .c-dialog__name {
    padding: var(--space-2);
    margin: calc(-1 * var(--space-2));
    margin-bottom: 0;
  }

  .c-dialog__body + .c-dialog__name {
    margin-top: calc(var(--space-4) - var(--space-2));
  }

  .c-dialog__name-code {
    font-family: var(--font-mono);
    font-size: var(--d-text-sm);
    overflow-wrap: anywhere;
    color: var(--dialog-code-fg);
  }
</style>
