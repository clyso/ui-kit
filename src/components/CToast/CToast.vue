<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
    type VNodeChild,
  } from 'vue';
  import type { IconName } from '../../icons/registry';
  import type { ToastAction, ToastType } from '../../types/toast';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CProgress from '../CProgress/CProgress.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';

  interface Props {
    /** What happened to the action. */
    type?: ToastType;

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
    progress?: number;

    /** Shows a × that closes the toast; off for one that closes itself when the work ends. */
    closable?: boolean;

    /** Accessible name of the close button. */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'info',
    description: undefined,
    meta: undefined,
    actions: undefined,
    duration: undefined,
    loading: false,
    progress: undefined,
    closable: true,
    closeLabel: 'Dismiss',
  });

  const emit = defineEmits<{
    /** Its time ran out, or it was dismissed, or an action was pressed. */
    close: [];
  }>();

  const ICONS: Record<ToastType, IconName> = {
    info: 'info',
    success: 'check-circle',
    warning: 'warning',
    error: 'x-circle',
  };

  const DEFAULT_DURATION = 8000;

  const lifetime = computed(() => {
    if (props.loading || props.progress !== undefined) {
      return 0;
    }

    if (props.duration !== undefined) {
      return Math.max(0, props.duration);
    }

    return props.type === 'error' || props.actions?.length
      ? 0
      : DEFAULT_DURATION;
  });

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
    [lifetime, () => props.type, () => props.title, () => props.description],
    start,
  );

  const share = computed(() =>
    lifetime.value > 0 ? (left.value / lifetime.value) * 100 : 0,
  );

  function runAction(action: ToastAction): void {
    action.onClick?.();
    emit('close');
  }
</script>

<template>
  <div
    class="c-toast"
    :class="[
      `c-toast--${type}`,
      { 'c-toast--line': !description && !meta && !actions?.length },
    ]"
    :role="type === 'error' ? 'alert' : undefined"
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
      v-else
      class="c-toast__icon"
      :name="ICONS[type]"
    />

    <div class="c-toast__body">
      <div class="c-toast__title">{{ title }}</div>
      <div
        v-if="description"
        class="c-toast__description"
      >
        <template v-if="typeof description === 'string'">{{
          description
        }}</template>
        <component
          :is="description"
          v-else
        />
      </div>
      <div
        v-if="meta"
        class="c-toast__meta"
      >
        {{ meta }}
      </div>
      <div
        v-if="actions?.length"
        class="c-toast__actions"
      >
        <CButton
          v-for="(action, index) in actions.slice(0, 2)"
          :key="index"
          size="sm"
          :variant="
            index === Math.min(actions.length, 2) - 1 ? 'secondary' : 'ghost'
          "
          @click="runAction(action)"
          >{{ action.label }}</CButton
        >
      </div>
    </div>

    <CButton
      v-if="closable"
      class="c-toast__close"
      variant="ghost"
      size="sm"
      icon="x"
      :label="closeLabel"
      @click="emit('close')"
    />

    <CProgress
      v-if="progress !== undefined"
      class="c-toast__edge"
      size="xs"
      flush
      :percentage="progress"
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
    gap: 12px;
    align-items: flex-start;
    box-sizing: border-box;
    width: 100%;
    max-width: 400px;
    /* A message, not a row: its room does not follow the density, and one
       line still makes a toast, not a strip. */
    min-height: 56px;
    padding: 14px 8px 14px 14px;
    overflow: hidden;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.5;
    color: var(--toast-fg, var(--fg-1));
    background: var(--toast-bg);
    border: var(--toast-frame);
    border-radius: var(--toast-radius);
    box-shadow: var(--toast-shadow);
  }

  .c-toast__icon {
    --icon-size: 18px;
    --icon-stroke: 1.5;

    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 1px;
    font-size: 18px;
    color: var(--_tone);
  }

  .c-toast--info {
    --_tone: var(--toast-info, var(--info, var(--primary)));
  }

  .c-toast--success {
    --_tone: var(--success);
  }

  .c-toast--warning {
    --_tone: var(--warning);
  }

  .c-toast--error {
    --_tone: var(--toast-error, var(--error-ink, var(--error)));
  }

  .c-toast__body {
    flex: 1;
    min-width: 0;
  }

  .c-toast__title {
    margin-bottom: 2px;
    font-weight: 600;
    color: var(--toast-title-fg, var(--fg-1));
  }

  .c-toast__description {
    text-wrap: pretty;
    color: var(--toast-text-fg, var(--fg-2));
  }

  .c-toast__meta {
    margin-top: var(--space-1);
    font-size: var(--fs-2xs);
    color: var(--toast-text-fg, var(--fg-3));
  }

  .c-toast__actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 10px;
  }

  .c-toast__close {
    flex: none;
    margin-top: -4px;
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
     type's colour, on no track of its own. */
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
