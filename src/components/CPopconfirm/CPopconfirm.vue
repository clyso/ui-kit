<script setup lang="ts">
  import {
    computed,
    getCurrentInstance,
    ref,
    useId,
    useSlots,
    type VNode,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { runConfirm } from '../../helpers/confirm';
  import { hasContent } from '../../helpers/slots';
  import { useLocale } from '../../i18n/useLocale';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CText from '../CText/CText.vue';
  import type { PopoverPlacement } from '../../types/popover';
  import type { IconName } from '../../icons/registry';

  // Native attributes (`HTMLAttributes`) go to the panel's `<div>` (the `<div>`
  // of a `CPopover`), which exists only while the panel is open.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * The question, naming the thing: "Delete osd-cluster-ca.crt?". It is also
     * the accessible name of the panel.
     */
    title: string;

    /** One line on what happens next: "The gateways stop trusting it." */
    description?: string;

    /**
     * The text of the confirm button: a verb ("Delete", "Revoke"), not "OK".
     * When left out, the locale's text is used ("Confirm" in English).
     */
    confirmText?: string;

    /**
     * The text of the cancel button. When left out, the locale's text is used
     * ("Cancel" in English).
     */
    cancelText?: string;

    /**
     * Marks an action that destroys something: the confirm button (and the
     * icon) turn red, and Cancel gets the focus, so pressing Enter by mistake
     * does nothing. It is the same `danger` as in `CModal` and `CDialog`.
     */
    danger?: boolean;

    /**
     * An icon before the question, by name (`warning`, `info`…). When left out,
     * there is no icon, because the question and the button usually say enough.
     * The icon is amber, or red with `danger`. For a picture outside the icon
     * set, use the `#icon` slot.
     */
    icon?: IconName;

    /**
     * Where the panel opens. The default is above the middle of the button; use
     * `top-end` for a button at the right end of a row. It takes any of the
     * popover's twelve positions and turns to the other side when there is no
     * room.
     */
    placement?: PopoverPlacement;

    /** Shows the arrow that points at the button. */
    showArrow?: boolean;

    /**
     * Asks no question: the trigger's own click does the work. Use it for a
     * question that is asked only sometimes, without re-creating the trigger.
     */
    disabled?: boolean;

    /**
     * The confirm handler, bound as `@confirm`. While a Promise it returns is
     * running, the button shows a spinner. The panel closes when the Promise
     * resolves and stays open when it rejects, so the user can try again; the
     * error is reported the way Vue reports errors in handlers. Returning
     * `false`, or a Promise of `false`, keeps the panel open with nothing
     * reported: the app declined on purpose. Note that an inline handler
     * returns the value it assigns, so `@confirm="enabled = false"` keeps the
     * panel open; use a block instead: `@confirm="() => { enabled = false }"`.
     */
    onConfirm?: () => unknown;
  }

  const props = withDefaults(defineProps<Props>(), {
    description: undefined,
    confirmText: undefined,
    cancelText: undefined,
    danger: false,
    icon: undefined,
    placement: 'top',
    showArrow: true,
    disabled: false,
    onConfirm: undefined,
  });

  const emit = defineEmits<{
    /**
     * Emitted when the user cancels: with the Cancel button, Escape or a click
     * elsewhere.
     */
    cancel: [];
  }>();

  defineSlots<{
    /** The trigger: one button, usually a delete button. */
    default?: () => VNode[];
    /**
     * Your own picture before the question, in place of `icon`. It takes the
     * icon's colour.
     */
    icon?: () => unknown;
    /** A description with markup. Use it instead of `description`. */
    description?: () => unknown;
  }>();

  /**
   * Whether the panel is open (`v-model:show`), for a page that opens it from
   * elsewhere or needs to know that it is open. When left unbound, the trigger
   * opens it.
   */
  const show = defineModel<boolean>('show', { default: false });
  const busy = ref(false);
  const descriptionId = useId();

  // Closed by anything but Confirm counts as a cancel.
  let confirmed = false;

  function setShow(value: boolean): void {
    if (props.disabled && value) {
      return;
    }

    // A running confirm keeps the panel: its outcome is still to come.
    if (!value && busy.value) {
      return;
    }

    show.value = value;

    if (value) {
      confirmed = false;
    } else if (!confirmed) {
      emit('cancel');
    }
  }

  const instance = getCurrentInstance();

  // As CDialog: closes when the handler went through; stays open when its
  // promise rejects (the error reported) or it declines with `false`.
  async function confirm(): Promise<void> {
    await runConfirm(
      props.onConfirm,
      busy,
      () => {
        confirmed = true;
        setShow(false);
      },
      instance,
      'CPopconfirm @confirm',
    );
  }

  function cancel(): void {
    setShow(false);
  }

  // A slot passed but empty (a wrapper that always forwards it) does not
  // count. Slots are not reactive: read on every render.
  const slots = useSlots();

  const locale = useLocale();
  const confirmLabel = computed(
    () => props.confirmText ?? locale.value.popconfirm.confirm,
  );
  const cancelLabel = computed(
    () => props.cancelText ?? locale.value.common.cancel,
  );
  const ownDescription = (): boolean => hasContent(slots.description?.());
</script>

<template>
  <CPopover
    :show="show"
    :disabled="disabled"
    :placement="placement"
    :show-arrow="showArrow"
    :aria-label="title"
    :aria-describedby="
      description || ownDescription() ? descriptionId : undefined
    "
    class="c-popconfirm"
    @update:show="setShow"
  >
    <slot></slot>

    <template #content>
      <div
        class="c-popconfirm__body"
        :class="{ 'c-popconfirm--danger': danger }"
      >
        <span
          v-if="$slots.icon"
          class="c-popconfirm__icon"
          ><slot name="icon"
        /></span>
        <CIcon
          v-else-if="icon"
          class="c-popconfirm__icon"
          :name="icon"
          size="inherit"
        />
        <div class="c-popconfirm__text">
          <CText
            class="c-popconfirm__title"
            tag="p"
            strong
            >{{ title }}</CText
          >
          <CText
            v-if="description || ownDescription()"
            :id="descriptionId"
            class="c-popconfirm__description"
            tag="p"
          >
            <slot name="description">{{ description }}</slot>
          </CText>
        </div>
      </div>

      <div class="c-popconfirm__actions">
        <CButton
          size="xs"
          variant="outline"
          :autofocus="danger || undefined"
          :disabled="busy"
          @click="cancel"
          >{{ cancelLabel }}</CButton
        >
        <CButton
          size="xs"
          variant="solid"
          :color="danger ? 'error' : 'primary'"
          :autofocus="!danger || undefined"
          :loading="busy"
          @click="confirm"
          >{{ confirmLabel }}</CButton
        >
      </div>
    </template>
  </CPopover>
</template>

<style scoped>
  .c-popconfirm__body {
    display: flex;
    gap: var(--popconfirm-gap);
    align-items: flex-start;
    max-width: var(--popconfirm-max-w);
  }

  .c-popconfirm__icon {
    flex: none;
    display: inline-flex;
    margin-top: var(--popconfirm-icon-nudge);
    font-size: var(--popconfirm-icon);
    color: var(--popconfirm-icon-fg);
  }

  .c-popconfirm--danger .c-popconfirm__icon {
    color: var(--popconfirm-danger-icon-fg);
  }

  .c-popconfirm__text {
    min-width: 0;
  }

  /* CText at the panel's size: the question sits at the size of the
     buttons under it, the title bold, in the theme's colours. */
  .c-popconfirm__title {
    --text-fg: var(--popconfirm-title-fg);

    overflow-wrap: anywhere;
  }

  .c-popconfirm__text .c-popconfirm__description {
    --text-fg: var(--popconfirm-text-fg);

    margin: var(--popconfirm-line-gap) 0 0;
  }

  .c-popconfirm__actions {
    display: flex;
    gap: var(--popconfirm-button-gap);
    justify-content: flex-end;
    margin-top: var(--popconfirm-actions-gap);
  }
</style>
