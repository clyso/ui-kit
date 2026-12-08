<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
    type VNodeChild,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { keepFocusPast } from '../../helpers/focus';
  import { modalLayer } from '../../helpers/overlay';
  import { STATUS_ICONS } from '../../helpers/statusIcons';
  import type { IconName } from '../../icons/registry';
  import type { ToastAction, ToastColor } from '../../types/toast';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CProgress from '../CProgress/CProgress.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import CText from '../CText/CText.vue';
  import { toastLifetime } from '../../composables/toastStore';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'color' | 'title'
  > {
    /** What happened to the action. */
    color?: ToastColor;

    /** What happened, in a few words. */
    title: string;

    /** The detail. A render function for markup. */
    description?: string | (() => VNodeChild);

    /** A small line under it: "just now", a request ID. */
    meta?: string;

    /** At most two; the last is the main one. A toast with actions stays. */
    actions?: ToastAction[];

    /**
     * How long it stays, in ms; `0` stays until closed. Left out: 8 s, and
     * an error, a toast with actions and a working one stay.
     */
    duration?: number;

    /** Work under way: a spinner in place of the icon, no timer. */
    loading?: boolean;

    /** How far the work has got, 0 to 100: a bar along the foot, no timer. */
    percentage?: number;

    /**
     * The icon before the title, by name. Left out, the colour's own (a bell
     * for `primary`); `false` shows none.
     */
    icon?: IconName | false;

    /** Shows a × that closes the toast; off for one that closes itself when the work ends. */
    closable?: boolean;

    /** Accessible name of the close button. */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    color: 'info',
    description: undefined,
    meta: undefined,
    actions: undefined,
    duration: undefined,
    loading: false,
    percentage: undefined,
    icon: undefined,
    closable: true,
    closeLabel: 'Dismiss',
  });

  const emit = defineEmits<{
    /** Its time ran out, or it was dismissed, or an action was pressed. */
    close: [];
  }>();

  const lifetime = computed(() => toastLifetime(props));

  const COLOR_ICONS: Record<ToastColor, IconName> = {
    ...STATUS_ICONS,
    primary: 'bell',
  };
  const shownIcon = computed(() =>
    props.icon === false ? undefined : (props.icon ?? COLOR_ICONS[props.color]),
  );

  // ── Time left, paused while pointed at or focused ──

  const left = ref(lifetime.value);
  // Paused while pointed at or while focus is inside: two reasons, kept
  // apart, so the pointer leaving does not restart a toast being read
  // from the keyboard.
  const hovered = ref(false);
  const focused = ref(false);
  const paused = computed(() => hovered.value || focused.value);

  function onFocusOut(event: FocusEvent): void {
    const toast = event.currentTarget as HTMLElement;

    focused.value = toast.contains(event.relatedTarget as Node | null);
  }
  let last = 0;
  let frame: number | undefined;

  function tick(now: number): void {
    if (!paused.value) {
      left.value = Math.max(0, left.value - (now - last));
    }

    last = now;

    if (left.value === 0) {
      emit('close');

      return;
    }

    frame = requestAnimationFrame(tick);
  }

  function start(): void {
    stop();
    left.value = lifetime.value;

    if (lifetime.value > 0 && typeof requestAnimationFrame !== 'undefined') {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function stop(): void {
    if (frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
  }

  onMounted(start);
  onBeforeUnmount(stop);
  // Changed while on screen — a working toast turned into its result, a
  // count that went up — it starts its time again, as Ant's update does.
  watch(
    [lifetime, () => props.color, () => props.title, () => props.description],
    start,
  );

  const share = computed(() =>
    lifetime.value > 0 ? (left.value / lifetime.value) * 100 : 0,
  );

  const box = ref<HTMLElement | null>(null);

  // Closed from the keyboard, the focus goes on to the next toast or the
  // next control, not to the start of the page; within the layer that has
  // the page (a modal, a phone's menu drawer).
  function close(): void {
    keepFocusPast(box.value, modalLayer());
    emit('close');
  }

  function runAction(action: ToastAction): void {
    action.onClick?.();
    close();
  }
</script>

<template>
  <div
    ref="box"
    class="c-toast"
    :class="[
      `c-toast--${color}`,
      { 'c-toast--line': !description && !meta && !actions?.length },
    ]"
    :role="color === 'error' || color === 'warning' ? 'alert' : undefined"
    @pointerenter="hovered = true"
    @pointerleave="hovered = false"
    @focusin="focused = true"
    @focusout="onFocusOut"
  >
    <CSpinner
      v-if="loading"
      class="c-toast__icon"
      size="inherit"
    />
    <CIcon
      v-else-if="shownIcon"
      class="c-toast__icon"
      :name="shownIcon"
    />

    <div class="c-toast__body">
      <CText
        class="c-toast__title"
        tag="div"
        strong
        >{{ title }}</CText
      >
      <CText
        v-if="description"
        class="c-toast__description"
        tag="div"
      >
        <template v-if="typeof description === 'string'">{{
          description
        }}</template>
        <component
          :is="description"
          v-else
        />
      </CText>
      <CText
        v-if="meta"
        class="c-toast__meta"
        tag="div"
        size="xs"
      >
        {{ meta }}
      </CText>
    </div>

    <CButton
      v-if="closable"
      class="c-toast__close"
      variant="ghost"
      size="sm"
      icon="x"
      :label="closeLabel"
      @click="close"
    />

    <!-- A row of its own: the last button ends under the × icon. -->
    <div
      v-if="actions?.length"
      class="c-toast__actions"
    >
      <CButton
        v-for="(action, index) in actions.slice(0, 2)"
        :key="index"
        size="sm"
        :variant="
          index === Math.min(actions.length, 2) - 1 ? 'outline' : 'ghost'
        "
        @click="runAction(action)"
        >{{ action.label }}</CButton
      >
    </div>

    <CProgress
      v-if="percentage !== undefined"
      class="c-toast__edge"
      size="xs"
      flush
      :percentage="percentage"
      :aria-label="title"
      processing
    />
    <!-- The time left: a countdown, not progress a reader needs. -->
    <CProgress
      v-else-if="lifetime > 0"
      class="c-toast__edge c-toast__timer"
      size="xs"
      flush
      :percentage="share"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
  .c-toast {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--space-3);
    align-items: flex-start;
    box-sizing: border-box;
    width: 100%;
    max-width: var(--toast-w);
    /* A message, not a row: its room does not follow the density, and one
       line still makes a toast, not a strip. */
    min-height: var(--toast-min-h);
    padding: var(--toast-pad);
    overflow: hidden;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.5;
    color: var(--toast-fg);
    background: var(--toast-bg);
    border: var(--toast-frame);
    border-radius: var(--toast-radius);
    box-shadow: var(--toast-shadow);
  }

  .c-toast__icon {
    --icon-size: var(--toast-icon);
    --icon-stroke: 1.5;

    flex: none;
    width: var(--toast-icon);
    height: var(--toast-icon);
    margin-top: var(--toast-icon-nudge);
    font-size: var(--toast-icon);
    color: var(--_tone);
  }

  .c-toast--info {
    --_tone: var(--toast-info);
  }

  .c-toast--success {
    --_tone: var(--toast-success);
  }

  .c-toast--warning {
    --_tone: var(--toast-warning);
  }

  .c-toast--primary {
    --_tone: var(--toast-primary);
  }

  .c-toast--error {
    --_tone: var(--toast-error);
  }

  .c-toast__body {
    flex: 1;
    min-width: 0;
  }

  /* CText: the title bold, the meta `xs`, in the theme's colours. */
  .c-toast__body .c-toast__title {
    --text-fg: var(--toast-title-fg);

    margin-bottom: var(--toast-title-gap);
  }

  .c-toast__description {
    --text-fg: var(--toast-text-fg);

    text-wrap: pretty;
  }

  .c-toast__body .c-toast__meta {
    --text-fg: var(--toast-meta-fg);

    margin-top: var(--space-1);
  }

  .c-toast__actions {
    display: flex;
    flex-basis: 100%;
    gap: var(--space-2);
    justify-content: flex-end;
    /* The last button ends where the × icon does, not its button. */
    margin-top: var(--toast-actions-margin);
    margin-right: var(--toast-close-inset);
  }

  .c-toast__close {
    flex: none;
    margin-top: calc(-1 * var(--space-1));
  }

  /* A title alone sits in the middle of the toast, its icon and × beside it. */
  .c-toast--line {
    align-items: center;
  }

  .c-toast--line .c-toast__title {
    margin-bottom: 0;
  }

  .c-toast--line .c-toast__icon,
  .c-toast--line .c-toast__close {
    margin-top: 0;
  }

  /* Along the bottom edge: the work's progress, or the time left in the
     colour, on no track of its own. */
  .c-toast__edge {
    --progress-track: transparent;
    --progress-frame: none;
    --progress-frame-w: 0px;

    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
  }

  .c-toast__timer {
    --progress-fill: color-mix(
      in oklab,
      var(--_tone) calc(var(--toast-timer-opacity, 0.5) * 100%),
      transparent
    );
    --progress-speed: 0s;
  }
</style>
