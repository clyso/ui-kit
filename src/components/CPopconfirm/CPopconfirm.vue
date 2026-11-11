<script setup lang="ts">
  import { computed, ref, useId, type VNode } from 'vue';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import type { PopoverPlacement } from '../../types/popover';

  interface Props {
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
     * `danger` for an action that destroys: a red icon and a red confirm
     * button, and Cancel holds the focus, so a stray Enter does nothing.
     */
    type?: 'default' | 'danger';

    /** The icon before the question. */
    showIcon?: boolean;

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
     * open when it rejects, so the operator can try again.
     */
    onConfirm?: () => unknown;
  }

  const props = withDefaults(defineProps<Props>(), {
    description: undefined,
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    type: 'default',
    showIcon: true,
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
    /** In place of the description, for a line with markup. */
    description?: () => unknown;
  }>();

  const show = ref(false);
  const busy = ref(false);
  const descriptionId = useId();
  const danger = computed(() => props.type === 'danger');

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

  async function confirm(): Promise<void> {
    const result = props.onConfirm?.();

    if (result instanceof Promise) {
      busy.value = true;

      try {
        await result;
      } catch {
        busy.value = false;

        return;
      }

      busy.value = false;
    }

    confirmed = true;
    setShow(false);
  }

  function cancel(): void {
    setShow(false);
  }
</script>

<template>
  <CPopover
    :show="show"
    :disabled="disabled"
    :placement="placement"
    :show-arrow="showArrow"
    :label="title"
    :aria-describedby="
      description || $slots.description ? descriptionId : undefined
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
        <CIcon
          v-if="showIcon"
          class="c-popconfirm__icon"
          name="warning"
          size="inherit"
        />
        <div class="c-popconfirm__text">
          <p class="c-popconfirm__title">{{ title }}</p>
          <p
            v-if="description || $slots.description"
            :id="descriptionId"
            class="c-popconfirm__description"
          >
            <slot name="description">{{ description }}</slot>
          </p>
        </div>
      </div>

      <div class="c-popconfirm__actions">
        <CButton
          size="sm"
          variant="secondary"
          :autofocus="danger || undefined"
          :disabled="busy"
          @click="cancel"
          >{{ cancelText }}</CButton
        >
        <CButton
          size="sm"
          :variant="danger ? 'danger' : 'primary'"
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

  .c-popconfirm__title {
    margin: 0;
    font-weight: 600;
    color: var(--popconfirm-title-fg);
    overflow-wrap: anywhere;
  }

  .c-popconfirm__description {
    margin: var(--popconfirm-line-gap) 0 0;
    color: var(--popconfirm-text-fg);
  }

  .c-popconfirm__actions {
    display: flex;
    gap: var(--popconfirm-button-gap);
    justify-content: flex-end;
    margin-top: var(--popconfirm-actions-gap);
  }
</style>
