<script setup lang="ts" generic="T extends SliderValue">
  import { computed, ref, useId, useModel } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useFieldControl } from '../../composables/useField';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';
  import type { SliderValue } from '../../types/slider';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<HTMLAttributes, 'onChange'> & {
        /** The smallest value. It sits at the start of the track. */
        min?: number;

        /** The largest value. It sits at the end of the track. */
        max?: number;

        /**
         * The distance between two allowed values. The value always snaps to a
         * step. An arrow key moves the thumb by one step; Shift + arrow, Page
         * Up and Page Down move it by ten steps.
         */
        step?: number;

        /**
         * Shows two thumbs, so the user picks a range of values instead of one
         * value. `v-model` is then a pair `[from, to]`. A thumb stops when it
         * reaches the other one; the two never swap places.
         */
        range?: boolean;

        /**
         * Labels shown under the track at the given values, instead of the
         * min and max. The keys are values, the strings are the labels:
         * `{ 0: '0', 512: '512 MB', 1024: '1 GB' }`.
         */
        marks?: Record<number, string>;

        /**
         * Shows the min and max values under the track. Set it to `false` to
         * show the track without any labels.
         */
        scale?: boolean;

        /**
         * Draws a small tick on the track at every step. Use it for a slider
         * with few steps; it draws nothing when there are more than 100 steps.
         */
        ticks?: boolean;

        /**
         * Turns a value into the text that is shown under the track and read
         * by a screen reader, for example `(v) => v + ' GB'`. `marks` keep
         * their own labels; screen readers still use this function.
         */
        format?: (value: number) => string;

        /**
         * Shows a tooltip with a value above the track. While the mouse
         * pointer rests on the track, the tooltip shows the value under the
         * pointer; while a thumb is dragged, it shows that thumb's value.
         * Useful, for example, on a player's timeline to show the time.
         */
        showTooltip?: boolean;

        /**
         * Turns a value into the text shown in the tooltip, for example
         * `(v) => v + ' %'`. If it is not set, the tooltip uses `format`.
         */
        formatTooltip?: (value: number) => string;

        /**
         * The size of the thumb. `md` is a 14 px thumb for a mouse. `touch`
         * is a 20 px thumb in a 44 px tall area, easy to hit with a finger.
         * On a touch screen the slider uses the `touch` size automatically.
         */
        size?: 'md' | 'touch';

        /**
         * Dims the slider and removes it from the tab order. The value stays
         * visible but cannot be changed.
         */
        disabled?: boolean;

        /**
         * The slider looks normal and can be focused, but the user cannot
         * change its value.
         */
        readonly?: boolean;

        /**
         * Marks the value as wrong: the filled part turns red and
         * `aria-invalid` is set. Use it for a slider outside a `CField`;
         * inside a field, the field's `error` does the same.
         */
        invalid?: boolean;

        /**
         * The name a screen reader announces. Set it when the slider has no
         * field label.
         */
        ariaLabel?: string;

        /**
         * The name a screen reader announces for the first thumb of a range,
         * after the slider's name. If it is not set, the locale's word is used
         * ("minimum" in English).
         */
        startLabel?: string;

        /**
         * The name a screen reader announces for the second thumb of a range,
         * after the slider's name. If it is not set, the locale's word is used
         * ("maximum" in English).
         */
        endLabel?: string;

        /**
         * The value: a number, or a pair `[from, to]` with `range`. It updates
         * on every move while a thumb is dragged. To act only when the user
         * lets go of the thumb, listen to `change`.
         */
        modelValue?: T;
      }
    >(),
    {
      min: 0,
      max: 100,
      step: 1,
      range: false,
      marks: undefined,
      scale: true,
      ticks: false,
      format: undefined,
      showTooltip: false,
      formatTooltip: undefined,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      ariaLabel: undefined,
      startLabel: undefined,
      endLabel: undefined,
    },
  );

  const locale = useLocale();
  const thumbNames = computed<[string, string]>(() => [
    props.startLabel ?? locale.value.slider.start,
    props.endLabel ?? locale.value.slider.end,
  ]);

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  const emit = defineEmits<{
    /** Updates `v-model`. Fires on every move while a thumb is dragged. */
    'update:modelValue': [value: T];
    /**
     * Fires once the user has finished changing the value: when they let go
     * of the thumb, or after a key press moves it. Save the value here, not
     * in `update:modelValue`, which fires on every move. The value has the
     * same type as `v-model`: a number, or `[from, to]` with `range`.
     */
    change: [value: T];
  }>();

  // `v-model`, as `defineModel()` makes it, kept locally while unbound. The
  // prop and the event are declared by hand so that the event is typed `T`:
  // `defineModel()` types a model with no default `T | undefined`. The prop
  // is read as `T`, as `withDefaults` types a prop typed by a parameter as
  // a possible boolean.
  const model = useModel(props as { modelValue?: T }, 'modelValue');

  defineSlots<{
    /**
     * Content placed on the same line, after the track. Put a `CInputNumber`
     * bound to the same value here when the user also needs to type an exact
     * value.
     */
    end?: () => unknown;
  }>();

  const field = useFieldControl();
  const uid = useId();
  const isInvalid = computed(() => props.invalid || field.fieldInvalid.value);

  const trackRef = ref<HTMLElement | null>(null);
  /** The thumb last pressed or moved, drawn over the other. */
  const active = ref(0);
  const dragging = ref<number | null>(null);
  /** For the tooltip: the value under a resting pointer, and the track's width then. */
  const hover = ref<{ value: number; width: number } | null>(null);
  /** Both thumbs on one value, pressed: the first move picks which one. */
  let undecided = false;
  /** The value when the press began, so a click with no move is quiet. */
  let pressed: number | [number, number] | null = null;
  /** The last value set by this press, for `change` on release. */
  let last: number | [number, number] | null = null;
  /** Where the press began, to part stacked thumbs by direction. */
  let pressX = 0;
  /** How far from the thumb's centre it was grabbed, in value units. */
  let grab = 0;

  const lo = computed(() => Math.min(props.min, props.max));
  const hi = computed(() => Math.max(props.min, props.max));
  const step = computed(() => (props.step > 0 ? props.step : 1));

  function decimals(value: number): number {
    const text = String(value);
    const dot = text.indexOf('.');

    return dot === -1 ? 0 : text.length - dot - 1;
  }

  // Float steps (0.1) would otherwise land on 0.30000000000000004.
  const places = computed(() =>
    Math.max(decimals(step.value), decimals(lo.value)),
  );

  function snap(value: number): number {
    const stepped =
      lo.value + Math.round((value - lo.value) / step.value) * step.value;
    const clamped = Math.min(hi.value, Math.max(lo.value, stepped));

    return Number(clamped.toFixed(places.value));
  }

  // A value from outside (a bound CInputNumber typing 1201 on a step of
  // 60) shows as it is, only kept in bounds; the next move snaps it.
  function clean(value: unknown, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.min(hi.value, Math.max(lo.value, value))
      : fallback;
  }

  /** The thumbs' values, read from the model and kept in order. */
  const values = computed<number[]>(() => {
    const raw = model.value;

    if (props.range) {
      const pair = Array.isArray(raw) ? raw : [lo.value, hi.value];
      const from = clean(pair[0], lo.value);
      const to = clean(pair[1], hi.value);

      return from <= to ? [from, to] : [to, from];
    }

    return [clean(Array.isArray(raw) ? raw[0] : raw, lo.value)];
  });

  function percent(value: number): number {
    const span = hi.value - lo.value;

    return span === 0 ? 0 : ((value - lo.value) / span) * 100;
  }

  const geometry = computed(() => ({
    '--slider-from': `${props.range ? percent(values.value[0]!) : 0}%`,
    '--slider-to': `${percent(values.value[values.value.length - 1]!)}%`,
  }));

  function read(value: number): string {
    return props.format ? props.format(value) : String(value);
  }

  const marks = computed(() => {
    if (props.marks) {
      return Object.entries(props.marks)
        .map(([at, mark]) => ({ at: Number(at), text: mark }))
        .filter(({ at }) => at >= lo.value && at <= hi.value)
        .sort((a, b) => a.at - b.at);
    }

    return props.scale
      ? [
          { at: lo.value, text: read(lo.value) },
          { at: hi.value, text: read(hi.value) },
        ]
      : [];
  });

  const tickCount = computed(() =>
    // 0.3 / 0.1 is 2.9999999999999996: floor would drop the last tick.
    props.ticks ? Math.floor((hi.value - lo.value) / step.value + 1e-9) : 0,
  );

  const tickAt = computed(() =>
    tickCount.value > 0 && tickCount.value <= 100
      ? Array.from({ length: tickCount.value + 1 }, (_, index) =>
          percent(lo.value + index * step.value),
        )
      : [],
  );

  function markStyle(at: number): Record<string, string> {
    const where = Math.min(100, Math.max(0, percent(at)));

    // Anchored as far along the label as the mark is along the track: the
    // ends sit flush, the middle centred, and none overhangs the track.
    return { left: `${where}%`, transform: `translateX(-${where}%)` };
  }

  function commit(next: number[]): void {
    const same = next.every((value, index) => value === values.value[index]);

    if (same && model.value !== undefined) {
      return;
    }

    model.value = (props.range ? [next[0]!, next[1]!] : next[0]!) as T;
  }

  function current(): number | [number, number] {
    return props.range
      ? [values.value[0]!, values.value[1]!]
      : values.value[0]!;
  }

  /** Set one thumb, stopped at the other one rather than passing it. */
  /** Returns the new value, or `null` when it did not change. */
  function setThumb(
    index: number,
    raw: number,
  ): number | [number, number] | null {
    let value = snap(raw);

    if (props.range) {
      value =
        index === 0
          ? Math.min(value, values.value[1]!)
          : Math.max(value, values.value[0]!);
    }

    const next = [...values.value];

    // A thumb already there: nothing to tell. Compared with what was read,
    // as a parent's v-model updates only after it re-renders.
    if (value === values.value[index] && model.value !== undefined) {
      return null;
    }

    next[index] = value;
    commit(next);

    return props.range ? [next[0]!, next[1]!] : next[0]!;
  }

  function valueAt(clientX: number): number {
    const track = trackRef.value;

    if (!track) {
      return lo.value;
    }

    const box = track.getBoundingClientRect();
    const share = box.width > 0 ? (clientX - box.left) / box.width : 0;

    return lo.value + Math.min(1, Math.max(0, share)) * (hi.value - lo.value);
  }

  /** The thumb a press on the track moves: the nearer one. */
  function nearest(value: number): number {
    if (!props.range) {
      return 0;
    }

    const [from, to] = values.value as [number, number];

    if (from === to) {
      // Stacked thumbs: the one on the side of the press.
      return value < from ? 0 : 1;
    }

    return Math.abs(value - from) <= Math.abs(value - to) ? 0 : 1;
  }

  function onPointerDown(event: PointerEvent): void {
    // Read-only (its own `readonly` or its form's): the thumbs take the focus, not a move.
    if (isDisabled.value || isReadonly.value || event.button !== 0) {
      return;
    }

    event.preventDefault();

    const thumb = (event.target as HTMLElement).closest<HTMLElement>(
      '.c-slider__thumb',
    );
    // A thumb's press area is wider than the thumb: where two thumbs'
    // areas meet, the nearer thumb is taken.
    const index =
      thumb && !(props.range && values.value[0] !== values.value[1])
        ? Number(thumb.dataset.index)
        : nearest(valueAt(event.clientX));

    pressed = current();
    last = null;
    hover.value = null;
    pressX = event.clientX;
    // Held where it was grabbed, so the first move does not jump the
    // thumb's centre to the pointer.
    grab = thumb ? valueAt(event.clientX) - values.value[index]! : 0;
    undecided = !!thumb && props.range && values.value[0] === values.value[1];
    active.value = index;
    dragging.value = index;
    focusThumb(index);

    // A press on the track jumps the thumb there; a press on the thumb
    // leaves it until the pointer moves, so a click does not nudge it.
    if (!thumb) {
      last = setThumb(index, valueAt(event.clientX)) ?? last;
    }

    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent): void {
    if (dragging.value === null) {
      // A finger does not rest on the track: only a mouse or a pen shows
      // the value under it.
      if (props.showTooltip && event.pointerType !== 'touch') {
        hover.value = {
          value: snap(valueAt(event.clientX)),
          width: trackRef.value?.getBoundingClientRect().width ?? 0,
        };
      }

      return;
    }

    if (undecided) {
      if (event.clientX === pressX) {
        return;
      }

      // Stacked thumbs: the one on the side the pointer heads to, or a
      // pair stuck at an end could never come apart.
      undecided = false;
      dragging.value = event.clientX < pressX ? 0 : 1;
      active.value = dragging.value;
      focusThumb(dragging.value);
    }

    last = setThumb(dragging.value, valueAt(event.clientX) - grab) ?? last;
  }

  // ── The tooltip. Its anchor is a point inside the thumb nearest to the
  //    value shown, moved off the thumb's centre to that value: the thumb
  //    under the point then never counts as covering it. ──

  const tip = computed(() => {
    if (!props.showTooltip || isDisabled.value) {
      return null;
    }

    if (dragging.value !== null) {
      return {
        index: dragging.value,
        value: values.value[dragging.value]!,
        dx: 0,
      };
    }

    if (hover.value === null) {
      return null;
    }

    const { value, width } = hover.value;
    const index = nearest(value);
    const dx = ((percent(value) - percent(values.value[index]!)) / 100) * width;

    return { index, value, dx };
  });

  const tipText = computed(() => {
    const value = tip.value?.value ?? 0;

    return props.formatTooltip ? props.formatTooltip(value) : read(value);
  });

  function focusThumb(index: number): void {
    trackRef.value
      ?.querySelectorAll<HTMLButtonElement>('.c-slider__thumb')
      [index]?.focus();
  }

  function onPointerUp(): void {
    if (dragging.value === null) {
      return;
    }

    dragging.value = null;
    undecided = false;

    if (last !== null && JSON.stringify(last) !== JSON.stringify(pressed)) {
      emit('change', last as T);
    }
  }

  function onKeydown(index: number, event: KeyboardEvent): void {
    if (isReadonly.value) {
      return;
    }

    const value = values.value[index]!;
    const big = step.value * 10;
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowRight':

      case 'ArrowUp':
        next = value + (event.shiftKey ? big : step.value);
        break;

      case 'ArrowLeft':

      case 'ArrowDown':
        next = value - (event.shiftKey ? big : step.value);
        break;

      case 'PageUp':
        next = value + big;
        break;

      case 'PageDown':
        next = value - big;
        break;

      case 'Home':
        next = lo.value;
        break;

      case 'End':
        next = hi.value;
        break;

      default:
        return;
    }

    event.preventDefault();
    active.value = index;

    const changed = setThumb(index, next);

    if (changed !== null) {
      emit('change', changed as T);
    }
  }

  function thumbName(index: number): {
    'aria-label'?: string;
    'aria-labelledby'?: string;
  } {
    if (!props.range) {
      return field.fieldLabelled.value ? {} : { 'aria-label': props.ariaLabel };
    }

    const part = thumbNames.value[index === 0 ? 0 : 1];

    if (field.fieldLabelId.value && !props.ariaLabel) {
      return {
        'aria-labelledby': `${field.fieldLabelId.value} ${uid}-${index}`,
      };
    }

    return {
      'aria-label': props.ariaLabel ? `${props.ariaLabel}, ${part}` : part,
    };
  }

  function thumbBounds(index: number): { min: number; max: number } {
    if (!props.range) {
      return { min: lo.value, max: hi.value };
    }

    // A range's thumb can go as far as the other one.
    return index === 0
      ? { min: lo.value, max: values.value[1]! }
      : { min: values.value[0]!, max: hi.value };
  }
</script>

<template>
  <div
    class="c-slider"
    :class="{
      'c-slider--range': range,
      'c-slider--touch': size === 'touch',
      'c-slider--disabled': isDisabled,
      'c-slider--invalid': isInvalid,
      'c-slider--dragging': dragging !== null,
      'c-slider--with-end': !!$slots.end,
    }"
    :style="geometry"
  >
    <div class="c-slider__body">
      <div
        ref="trackRef"
        class="c-slider__track"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @lostpointercapture="onPointerUp"
        @pointerleave="hover = null"
      >
        <div
          v-if="hover && dragging === null"
          class="c-slider__hover"
          :style="{ '--_hover-to': `${percent(hover.value)}%` }"
          aria-hidden="true"
        ></div>
        <div
          class="c-slider__fill"
          aria-hidden="true"
        ></div>
        <button
          v-for="(value, index) in values"
          :id="index === 0 ? field.fieldId.value : undefined"
          :key="index"
          type="button"
          role="slider"
          class="c-slider__thumb"
          :class="{
            'c-slider__thumb--from': range && index === 0,
            'c-slider__thumb--active': index === active,
          }"
          :data-index="index"
          :disabled="isDisabled"
          :aria-valuemin="thumbBounds(index).min"
          :aria-valuemax="thumbBounds(index).max"
          :aria-valuenow="value"
          :aria-readonly="isReadonly || undefined"
          :aria-valuetext="format ? format(value) : undefined"
          aria-orientation="horizontal"
          :aria-invalid="isInvalid || undefined"
          :aria-describedby="field.fieldDescribedBy.value"
          v-bind="thumbName(index)"
          @keydown="onKeydown(index, $event)"
        >
          <CTooltip
            v-if="tip?.index === index"
            :show="true"
            :content="tipText"
            :keyboard="false"
          >
            <span
              class="c-slider__tip"
              :style="{ '--_tip-dx': `${tip.dx}px` }"
              aria-hidden="true"
            ></span>
          </CTooltip>
        </button>
        <template v-if="range && field.fieldLabelId.value && !ariaLabel">
          <span
            v-for="(part, index) in thumbNames"
            :id="`${uid}-${index}`"
            :key="index"
            hidden
            >{{ part }}</span
          >
        </template>
      </div>

      <div
        v-if="tickAt.length"
        class="c-slider__ticks"
        aria-hidden="true"
      >
        <span
          v-for="at in tickAt"
          :key="at"
          class="c-slider__tick"
          :style="{ left: `${at}%` }"
        ></span>
      </div>

      <div
        v-if="marks.length"
        class="c-slider__scale"
        aria-hidden="true"
      >
        <span
          v-for="mark in marks"
          :key="mark.at"
          class="c-slider__mark"
          :style="markStyle(mark.at)"
          >{{ mark.text }}</span
        >
      </div>
    </div>

    <div
      v-if="$slots.end"
      class="c-slider__end"
    >
      <slot name="end"></slot>
    </div>
  </div>
</template>

<style scoped>
  /* A layer of its own: the thumbs rise over the rail, never over what is
     outside the slider, such as a page's sticky bar. */
  .c-slider {
    --_thumb: var(--slider-thumb);
    --_band: var(--slider-thumb);
    --_fill: var(--slider-fill);
    --_thumb-bg: var(--slider-thumb-bg);

    isolation: isolate;
    display: flex;
    gap: var(--space-3);
    align-items: center;
    min-width: 0;
  }

  .c-slider--touch {
    --_thumb: var(--slider-thumb-touch);
    --_band: var(--slider-band-touch);
  }

  @media (pointer: coarse) {
    .c-slider {
      --_thumb: var(--slider-thumb-touch);
      --_band: var(--slider-band-touch);
    }
  }

  /* Half a thumb in from each side: a thumb at either end stays inside
     the field's width instead of hanging over its edge, as Ant's does. */
  .c-slider__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--d-field-gap);
    min-width: 0;
    padding-inline: calc(var(--_thumb) / 2);
  }

  .c-slider__track {
    position: relative;
    display: flex;
    align-items: center;
    height: var(--_band);
    cursor: pointer;
    touch-action: none;
    user-select: none;
  }

  .c-slider__track::before {
    position: absolute;
    right: 0;
    left: 0;
    height: var(--slider-rail-h);
    content: '';
    background: var(--slider-rail-bg);
    border-radius: var(--slider-rail-radius);
    box-shadow: var(--slider-rail-ring);
    transition: height var(--dur-base) var(--ease-precise);
  }

  /* From the start to the value under a resting pointer, lighter than the
     fill (a video timeline's). Seen only where a token gives it a colour. */
  .c-slider__hover {
    position: absolute;
    right: calc(100% - var(--_hover-to));
    left: 0;
    height: var(--slider-rail-h);
    pointer-events: none;
    background: var(--slider-hover-band);
    border-radius: var(--slider-rail-radius);
    transition: height var(--dur-base) var(--ease-precise);
  }

  .c-slider__fill {
    position: absolute;
    right: calc(100% - var(--slider-to));
    left: var(--slider-from);
    height: var(--slider-rail-h);
    pointer-events: none;
    background: var(--_fill);
    border-radius: var(--slider-rail-radius);
    transition: height var(--dur-base) var(--ease-precise);
  }

  .c-slider__thumb {
    position: absolute;
    top: 50%;
    left: var(--slider-to);
    z-index: 1;
    /* Sized, not scaled, by the thumb scale: the tooltip's anchor inside
       keeps its place while the thumb grows. */
    --_thumb-size: calc(var(--_thumb) * var(--slider-thumb-scale));

    width: var(--_thumb-size);
    height: var(--_thumb-size);
    padding: 0;
    margin: calc(var(--_thumb-size) / -2) 0 0 calc(var(--_thumb-size) / -2);
    cursor: grab;
    background: var(--_thumb-bg);
    border: 0;
    border-radius: var(--slider-thumb-radius);
    outline: none;
    box-shadow: var(--slider-thumb-ring);
    transition:
      box-shadow var(--dur-base) var(--ease-precise),
      width var(--dur-base) var(--ease-precise),
      height var(--dur-base) var(--ease-precise),
      margin var(--dur-base) var(--ease-precise);
  }

  /* The press area: at least a target's size, the look unchanged. Two
     thumbs close together share some of it: the press takes the nearer. */
  .c-slider__thumb::before {
    position: absolute;
    inset: min(0px, calc((var(--_thumb-size) - var(--target-min)) / 2));
    content: '';
    border-radius: 50%;
  }

  /* The tooltip's anchor: a line as tall as the thumb, at the value shown.
     The fill lets the pointer through, so the point under the anchor is the
     track or the thumb, never a part that would count as covering it. */
  .c-slider__tip {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(50% + var(--_tip-dx));
    width: 0;
    pointer-events: none;
  }

  .c-slider__thumb--from {
    left: var(--slider-from);
  }

  .c-slider__thumb--active {
    z-index: 2;
  }

  .c-slider--dragging .c-slider__track,
  .c-slider--dragging .c-slider__thumb {
    cursor: grabbing;
  }

  .c-slider__thumb:hover {
    box-shadow: var(--slider-hover-ring);
  }

  .c-slider__thumb:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-slider--invalid {
    --_fill: var(--slider-invalid-fill);
    --_thumb-bg: var(--slider-invalid-thumb-bg);
  }

  .c-slider--invalid .c-slider__thumb {
    box-shadow: var(--slider-invalid-thumb-ring);
  }

  .c-slider--invalid .c-slider__thumb:hover {
    box-shadow:
      var(--slider-invalid-thumb-ring), var(--slider-invalid-hover-ring);
  }

  .c-slider--invalid .c-slider__thumb:focus-visible {
    box-shadow: var(--ring-out-error);
  }

  .c-slider--disabled {
    --_fill: var(--slider-disabled-fill);
    --_thumb-bg: var(--slider-disabled-thumb-bg);
  }

  .c-slider--disabled .c-slider__track {
    cursor: not-allowed;
  }

  .c-slider--disabled .c-slider__track::before {
    box-shadow: var(--slider-disabled-rail-ring);
  }

  .c-slider--disabled .c-slider__thumb,
  .c-slider--disabled .c-slider__thumb:hover {
    cursor: not-allowed;
    box-shadow: var(--slider-disabled-thumb-ring);
  }

  .c-slider__ticks {
    position: relative;
    height: var(--slider-tick-h);
    margin-top: calc(var(--d-field-gap) / -2);
  }

  .c-slider__tick {
    position: absolute;
    top: 0;
    width: var(--slider-tick-w);
    height: 100%;
    margin-left: calc(var(--slider-tick-w) / -2);
    background: var(--slider-tick);
  }

  .c-slider__scale {
    position: relative;
    height: 1.4em;
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    color: var(--slider-scale-fg);
  }

  .c-slider__mark {
    position: absolute;
    top: 0;
    white-space: nowrap;
  }

  /* The field sits on the track's line: the band grows to the field's
     height, and the field is centred on it. */
  .c-slider--with-end {
    align-items: flex-start;
  }

  .c-slider--with-end .c-slider__track,
  .c-slider__end {
    height: max(var(--_band), var(--d-input-h));
  }

  .c-slider__end {
    display: flex;
    flex: none;
    align-items: center;
    width: var(--slider-end-w);
  }

  .c-slider__end > * {
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .c-slider__thumb {
      transition: none;
    }
  }

  /* Forced colours drop the fills: the rail grey, the part chosen and the
     thumbs in the system's highlight, all grey when disabled. */
  @media (forced-colors: active) {
    .c-slider__track::before {
      background: GrayText;
    }

    .c-slider__fill,
    .c-slider__thumb {
      background: Highlight;
    }

    .c-slider--disabled .c-slider__fill,
    .c-slider--disabled .c-slider__thumb {
      background: GrayText;
    }
  }
</style>
