<script setup lang="ts">
  import { getCurrentInstance, ref, useId, useSlots, type VNode } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { runConfirm } from '../../helpers/confirm';
  import { hasContent } from '../../helpers/slots';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CText from '../CText/CText.vue';
  import type { PopoverPlacement } from '../../types/popover';
  import type { IconName } from '../../icons/registry';

  // Native attributes (`HTMLAttributes`) go to the panel's `<div>` (a
  // `CPopover`'s), drawn while it is open.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * The question, naming the thing: "Delete osd-cluster-ca.crt?". It is
     * also the panel's accessible name.
     */
    title: string;

    /** One line on what follows: "The gateways stop trusting it." */
    description?: string;

    /** The confirm button: a verb ("Delete", "Revoke"), not "OK". */
    confirmText?: string;

    /** The cancel button. */
    cancelText?: string;

    /**
     * An action that destroys: a red confirm button (and a red icon), and
     * Cancel holds the focus, so a stray Enter does nothing. The same
     * `danger` as `CModal` and `CDialog`.
     */
    danger?: boolean;

    /**
     * An icon before the question, by name (`warning`, `info`…); left out,
     * none: the question and the button usually say it already. Amber, red
     * with `danger`. `#icon` for art outside the set.
     */
    icon?: IconName;

    /**
     * Where it opens: above the button's middle by default, `top-end` for a
     * button at a row's right end. Any of the popover's twelve; it turns
     * to the other side when there is no room.
     */
    placement?: PopoverPlacement;

    /** The arrow pointing at the button. */
    showArrow?: boolean;

    /**
     * No question: the trigger's own click does the work. For a question
     * asked only sometimes, without re-creating the trigger.
     */
    disabled?: boolean;

    /**
     * The confirm handler, bound as `@confirm`. While a Promise it returns
     * runs, the button spins; the panel closes when it resolves and stays
     * open when it rejects, so the operator can try again, the error
     * reported as Vue reports a handler's. Returning `false`, or a promise
     * of `false`, keeps it open with nothing reported: the app declined on
     * purpose. An inline handler returns what it assigns:
     * `@confirm="enabled = false"` keeps it open; use a block,
     * `@confirm="() => { enabled = false }"`.
     */
    onConfirm?: () => unknown;
  }

  const props = withDefaults(defineProps<Props>(), {
    description: undefined,
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    danger: false,
    icon: undefined,
    placement: 'top',
    showArrow: true,
    disabled: false,
    onConfirm: undefined,
  });

  const emit = defineEmits<{
    /** Cancel, Escape or a click elsewhere. */
    cancel: [];
  }>();

  defineSlots<{
    /** The trigger: one button, usually a delete. */
    default?: () => VNode[];
    /** Before the question, in place of `icon`: any art, in the icon's colour. */
    icon?: () => unknown;
    /** In place of the description, for a line with markup. */
    description?: () => unknown;
  }>();

  /**
   * Open or closed: `v-model:show`, for a page that opens it from
   * elsewhere or must know it is open. Left unbound, its trigger opens it.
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
          >{{ cancelText }}</CButton
        >
        <CButton
          size="xs"
          variant="solid"
          :color="danger ? 'error' : 'primary'"
          :autofocus="!danger || undefined"
          :loading="busy"
          @click="confirm"
          >{{ confirmText }}</CButton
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
