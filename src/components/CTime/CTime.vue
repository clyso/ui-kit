<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import type { TimeHTMLAttributes } from 'vue';
  import { insideControl } from '../../helpers/control';
  import {
    dateFormatter,
    relativeTick,
    relativeTime,
    toDate,
    utcStamp,
  } from '../../helpers/time';
  import type { TimeFormat } from '../../types/time';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`TimeHTMLAttributes`) go to its `<time>`.
  interface Props extends /* @vue-ignore */ TimeHTMLAttributes {
    /**
     * The moment: a `Date`, milliseconds, or a string `Date` reads (ISO
     * 8601). A string that is no date is shown as it is, with no tooltip.
     */
    value: Date | number | string;

    /**
     * `relative` (the default) says how long ago, "5 minutes ago", and moves
     * on by itself. `date`, `time` (the clock, "14:22") and `datetime` are
     * the reader's own zone and language; `utc` is "14:22:18 UTC" today and
     * "2026-05-09 14:22:18 UTC" another day, the same for every reader.
     */
    format?: TimeFormat;

    /**
     * The time a relative one is counted from. Left out, the moment it is
     * drawn, moving on by itself: every second under a minute, less often
     * as it gets older. A list passes one clock to all its rows.
     */
    now?: Date | number;

    /** The language of the words and the date (BCP 47, `de-DE`); left out, the browser's. */
    locale?: string;

    /**
     * The exact time, in the reader's zone with its name, in a tooltip on
     * hover and keyboard focus. Off where the exact time is written beside.
     */
    tooltip?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    format: 'relative',
    now: undefined,
    locale: undefined,
    tooltip: true,
  });

  const date = computed(() => toDate(props.value));

  // The clock a relative time moves on with, when the host passes none.
  const clock = ref(Date.now());
  const reference = computed(
    () => new Date(props.now === undefined ? clock.value : props.now),
  );

  const OPTIONS: Record<
    Exclude<TimeFormat, 'relative' | 'utc'>,
    Intl.DateTimeFormatOptions
  > = {
    date: { dateStyle: 'medium' },
    // The clock as `datetime` writes it: "3:56 PM", not "03:56 PM".
    time: { timeStyle: 'short' },
    datetime: { dateStyle: 'medium', timeStyle: 'short' },
  };

  const text = computed(() => {
    const value = date.value;

    if (!value) {
      return String(props.value);
    }

    if (props.format === 'relative') {
      return relativeTime(value, reference.value, props.locale);
    }

    if (props.format === 'utc') {
      return utcStamp(value, reference.value);
    }

    return dateFormatter(props.locale, OPTIONS[props.format]).format(value);
  });

  const exact = computed(() =>
    date.value
      ? dateFormatter(props.locale, {
          dateStyle: 'full',
          timeStyle: 'long',
        }).format(date.value)
      : '',
  );

  let timer: ReturnType<typeof setTimeout> | undefined;

  // On its own clock, a time moves when its words may read differently: a
  // relative one on its tick, a UTC one at UTC midnight, when "today" ends
  // and the stamp takes its date. The reader's date and clock never move.
  function schedule(): void {
    clearTimeout(timer);
    // Read the clock now: a new value, or `now` taken away, is counted from
    // this moment, not from the last tick, which may be an hour old.
    clock.value = Date.now();

    if (props.now !== undefined || !date.value) {
      return;
    }

    if (props.format === 'relative') {
      timer = setTimeout(
        schedule,
        relativeTick(date.value, new Date(clock.value)),
      );
    } else if (props.format === 'utc') {
      const today = new Date(clock.value);
      const midnight = Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() + 1,
      );

      timer = setTimeout(schedule, midnight - clock.value);
    }
  }

  // Inside a link or a button the control reads the time out: the time
  // takes no tab stop of its own there.
  const element = ref<HTMLElement | null>(null);
  const inControl = ref(false);

  onMounted(() => {
    inControl.value = insideControl(element.value);
    schedule();
  });

  watch([() => props.value, () => props.format, () => props.now], schedule);

  onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <time
    ref="element"
    class="c-time"
    :datetime="date?.toISOString()"
    :lang="locale"
  >
    <CTooltip
      :content="exact"
      :disabled="!tooltip || !date"
      :keyboard="!inControl"
    >
      <span class="c-time__text">{{ text }}</span>
    </CTooltip>
  </time>
</template>

<style scoped>
  /* Digits of one width, so a ticking time does not jitter. */
  .c-time {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
