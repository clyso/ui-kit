<script setup lang="ts">
  import {
    computed,
    nextTick,
    ref,
    useId,
    watch,
    watchEffect,
    type StyleValue,
  } from 'vue';
  import { useCloseWhenBusy } from '../CLoading/busy';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import type {
    DateTimeLabels,
    DateTimeRange,
    DateTimeType,
  } from '../../types/date-time';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CInput from '../CInput/CInput.vue';
  import CText from '../CText/CText.vue';
  import {
    addDays,
    addMonths,
    dayOf,
    gridOf,
    monthOf,
    now,
    parseDay,
    parseTime,
    slotsOf,
    weekdayOf,
    type Month,
  } from './calendar';
  import { createFormat, localePattern } from './format';
  import { useFormState } from '../../composables/useFormState';
  import { useViewport } from '../../composables/useViewport';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';

  // Attributes (a class, a test id) go to the box, which is what a layout
  // places; the panel is teleported to the body.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the first `<input>` (a
  // range's start), `class` and `style` to the box around it.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<
        InputAttributes,
        | 'type'
        | 'placeholder'
        | 'min'
        | 'max'
        | 'size'
        | 'disabled'
        | 'readonly'
      > & {
        /**
         * What the user picks: a day (`2026-09-24`), a time of day (`14:00`),
         * both (`2026-09-24T14:00Z`, see `utc`), or a range of days, with or
         * without times.
         */
        type?: DateTimeType;

        /**
         * How the field shows and reads the value; `v-model` stays in ISO.
         * Use `iso` (`2026-09-24 14:00`), `locale` (the usual form in the
         * `locale`: `24.09.2026`, `09/24/2026 2:00 PM`), or a pattern of
         * Day.js tokens: `D MMM YYYY` (24 Sep 2026), `DD.MM.YYYY HH:mm`,
         * `MMM D, YYYY h:mm A`. `MMMM` and `MMM` are the month's name, and `A`
         * is AM or PM, in the `locale`; text in brackets is shown as it is:
         * `[at]`. The user can always type ISO too.
         */
        format?: 'iso' | 'locale' | (string & {});

        /**
         * Shows the format as a mask while the user types: the whole pattern
         * stays in the field, and each digit replaces the next letter
         * (`2025` → `2025-MM-DD`). The separators are never typed. It works
         * only with a format of fixed-width numbers (`YYYY`, `MM`, `DD`, `HH`,
         * `mm`), such as `iso`, `locale` in a 24-hour locale, or
         * `DD.MM.YYYY HH:mm`.
         */
        mask?: boolean;

        /**
         * Stops typing in the field: the value is picked only in the panel, and
         * a phone shows no keyboard. A press or Enter opens the panel.
         */
        inputReadOnly?: boolean;

        /**
         * Grey text shown while the field is empty. When it is left out, the
         * field shows the format's pattern, such as `YYYY-MM-DD`.
         */
        placeholder?: string;

        /**
         * The earliest value that can be picked, written in the format of
         * `v-model`.
         */
        min?: string;

        /**
         * The latest value that can be picked, written in the format of
         * `v-model`.
         */
        max?: string;

        /**
         * A function that returns `true` for days that cannot be picked, such
         * as weekends or holidays, in addition to the days outside `min` and
         * `max`.
         */
        disabledDate?: (day: string) => boolean;

        /**
         * The number of minutes between the times in the list. The user can
         * still type any minute.
         */
        timeStep?: number;

        /** The day the week starts on: 0 for Sunday, 1 for Monday. */
        firstDayOfWeek?: number;

        /**
         * Treats all times as UTC. Today and Now are taken in UTC, and a date
         * with a time is written with `Z` (`2026-09-24T14:00Z`), the form that
         * `new Date()` and `CTime` read. A value given without `Z` is read as
         * UTC too. When it is off, everything uses the browser's time zone and
         * the value has no zone.
         */
        utc?: boolean;

        /**
         * The language of the month and day names, and of `format="locale"`.
         * When it is left out, the app's language is used, or the browser's
         * if the app sets none.
         */
        locale?: string;

        /**
         * Adds a × button at the end of the field. It is shown while the field
         * has a value, and it empties the field without opening the panel.
         */
        clearable?: boolean;

        /**
         * The height of the field. `md` follows the density; `touch` also makes
         * the panel's cells 40 px.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /**
         * Turns the picker off: it cannot be opened or typed in. The value
         * stays readable.
         */
        disabled?: boolean;

        /**
         * The picker looks normal and can take focus, but it cannot be opened
         * or typed in.
         */
        readonly?: boolean;

        /**
         * Marks the value as wrong: the field gets a red frame, and screen
         * readers hear that the value is invalid (`aria-invalid`). Use it for
         * a picker outside a `CField`; inside a field, the field's `error`
         * does this.
         */
        invalid?: boolean;

        /**
         * Inside a `CField`, the message for typed text that the picker does
         * not accept: text that is not a date, a date outside `min` and `max`,
         * or a day that `disabledDate` turns off. It replaces the field's other
         * message until the text is fixed, and a `CForm` is not sent while it
         * shows. When it is left out, the text comes from the current language
         * ("Not a date this field takes." in English).
         */
        invalidText?: string;

        /**
         * The name that screen readers announce for a picker with no visible
         * label. Inside a `CField`, the field's label names it.
         */
        ariaLabel?: string;

        /**
         * Your own texts for the words in the panel and in the range field.
         * Each entry you give replaces the text from the current language.
         */
        labels?: Partial<DateTimeLabels>;
      }
    >(),
    {
      type: 'date',
      format: 'iso',
      mask: false,
      inputReadOnly: false,
      placeholder: undefined,
      min: undefined,
      max: undefined,
      disabledDate: undefined,
      timeStep: 30,
      firstDayOfWeek: 1,
      utc: true,
      locale: undefined,
      clearable: false,
      size: 'md',
      disabled: false,
      readonly: false,
      invalid: false,
      invalidText: undefined,
      label: undefined,
      labels: () => ({}),
    },
  );

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));

  /**
   * The value as ISO text, or `null` while it is empty: `2026-09-24`,
   * `14:00` or `2026-09-24T14:00Z`; for a range, `[start, end]` in the same
   * forms. Times are in UTC unless `utc` is off: a date with a time then
   * ends in `Z`, and is accepted with or without it. With `utc` off, the
   * value is in the browser's time and has no zone: `2026-09-24T14:00`.
   */
  const model = defineModel<string | DateTimeRange | null>({ default: null });

  const locale = useLocale();
  const localeCode = useLocaleCode();
  // The language of the dates: the prop's, the app's, else the browser's.
  const code = computed(() => props.locale ?? localeCode.value);

  const text = computed<DateTimeLabels>(() => {
    const { timeLocal, invalid, ...words } = locale.value.dateTimePicker;

    return {
      ...words,
      clear: locale.value.common.clear,
      time: props.utc ? words.time : timeLocal,
      ...props.labels,
    };
  });

  const invalidMessage = computed(
    () => props.invalidText ?? locale.value.dateTimePicker.invalid,
  );

  const overlayTarget = useOverlayTarget();
  const panelId = useId();

  // A range's start half takes the field's id; a single value's `CInput`
  // takes it itself.
  const {
    fieldId,
    fieldInvalid,
    fieldDescribedBy,
    fieldRequired,
    fieldLabelId,
    reportError,
  } = useFieldControl({
    claimId: props.type === 'daterange' || props.type === 'datetimerange',
  });

  const box = ref<HTMLElement | null>(null);
  const field = ref<InstanceType<typeof CInput> | null>(null);
  const startInput = ref<HTMLInputElement | null>(null);
  const endInput = ref<HTMLInputElement | null>(null);
  const panel = ref<HTMLElement | null>(null);
  const slotList = ref<HTMLElement | null>(null);

  const isRange = computed(
    () => props.type === 'daterange' || props.type === 'datetimerange',
  );
  /** The form one value takes: a range's ends are dates or datetimes. */
  const base = computed<'date' | 'time' | 'datetime'>(() =>
    props.type === 'daterange'
      ? 'date'
      : props.type === 'datetimerange'
        ? 'datetime'
        : props.type,
  );
  const hasDays = computed(() => base.value !== 'time');
  const hasTimeList = computed(
    () => props.type === 'time' || props.type === 'datetime',
  );

  const isOpen = ref(false);
  // The app's phone layout, at its `CLayout`'s breakpoint (768 by default):
  // one month, a range paging through one, and the times under the days.
  // Taken as the panel opens, so it does not change shape while in use.
  const { isMobile } = useViewport();
  const isNarrow = ref(false);

  // Opened with no room to its right, the panel hangs from the field's right edge.
  const alignEnd = ref(false);
  // The left calendar's month; a range shows the next one beside it.
  const shown = ref<Month>({ year: 2026, month: 0 });
  // A month or year page in place of one calendar's days.
  const page = ref<{ calendar: number; view: 'months' | 'years' } | null>(null);
  // The keyboard's place: a day, or a month or a year on a page.
  const cursor = ref('');
  const pageCursor = ref(0);

  // One value: the day and time picked before Confirm.
  const draftDay = ref<string | null>(null);
  const draftTime = ref<string | null>(null);

  // A range: its ends, the end the next press sets, and the day under the
  // pointer while the end is picked.
  const draftStart = ref<string | null>(null);
  const draftEnd = ref<string | null>(null);
  const startTime = ref('');
  const endTime = ref('');
  const active = ref<'start' | 'end'>('start');
  const hovered = ref<string | null>(null);

  // The end the next press sets: the end while only the start is set;
  // otherwise the start, so a press on a whole range starts a new one.
  const nextHalf = computed<'start' | 'end'>(() =>
    draftStart.value && !draftEnd.value ? 'end' : 'start',
  );

  const typed = ref('');
  const typedStart = ref('');
  const typedEnd = ref('');
  const typedWrong = ref(false);
  // The field's text was typed, not written there by a press in the panel:
  // only typed text is taken when the field is left.
  const handTyped = ref(false);

  // ── Values and text ──

  // With `utc`, a date with a time ends in `Z` in the model. The picker
  // works without it: `Z` is added as a value goes out and dropped as one
  // comes in, given or not.
  const zoned = computed(() => props.utc && base.value === 'datetime');

  const unzoned = (time: string) =>
    zoned.value ? time.replace(/Z$/i, '') : time;

  function toModel(
    value: string | DateTimeRange | null,
  ): string | DateTimeRange | null {
    const zone = (each: string) => (zoned.value ? `${each}Z` : each);

    if (value === null) {
      return null;
    }

    return Array.isArray(value)
      ? [zone(value[0]), zone(value[1])]
      : zone(value);
  }

  // The model's ISO text, and a min or a max, as a day and a time.
  function isoParts(value: string | null): {
    day: string | null;
    time: string | null;
  } {
    if (!value) {
      return { day: null, time: null };
    }

    if (base.value === 'time') {
      return { day: null, time: parseTime(value) };
    }

    const [day = '', time = ''] = value.trim().split(/[\sT]+/);

    if (base.value === 'date') {
      return { day: time ? null : parseDay(day), time: null };
    }

    return { day: parseDay(day), time: parseTime(unzoned(time)) };
  }

  const ISO = {
    date: 'YYYY-MM-DD',
    time: 'HH:mm',
    datetime: 'YYYY-MM-DD HH:mm',
  };

  const fmt = computed(() =>
    createFormat(
      props.format === 'iso'
        ? ISO[base.value]
        : props.format === 'locale'
          ? localePattern(code.value, base.value)
          : props.format,
      code.value,
    ),
  );
  // The format's day alone, for a range half typed without its time.
  const dayFmt = computed(
    () =>
      (base.value === 'date' ? fmt.value : fmt.value.day) ??
      createFormat(ISO.date, code.value),
  );
  const timeFmt = computed(
    () =>
      (base.value === 'time' ? fmt.value : fmt.value.time) ??
      createFormat('HH:mm', code.value),
  );

  // Typed text as a day and a time: in the format, or in ISO.
  function textParts(typedText: string): {
    day: string | null;
    time: string | null;
  } {
    return fmt.value.parse(typedText) ?? isoParts(typedText);
  }

  /** Typed text as one value in the model's form, or `null` when it is not one. */
  function parse(value: string): string | null {
    const { day, time } = textParts(value);

    if (base.value === 'date') {
      return day;
    }

    if (base.value === 'time') {
      return time;
    }

    return day && time ? `${day}T${time}` : null;
  }

  // The model's value as the format writes it; seconds are not shown.
  function display(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    const { day, time } = isoParts(value);
    const complete =
      base.value === 'date'
        ? !!day
        : base.value === 'time'
          ? !!time
          : !!day && !!time;

    return complete ? fmt.value.format(day, time) : value;
  }

  const rangeOf = (value: typeof model.value): DateTimeRange | null =>
    Array.isArray(value) ? value : null;
  const singleOf = (value: typeof model.value): string | null =>
    typeof value === 'string' ? value : null;

  // A bound in the type's own form: a day given to a datetime picker
  // covers the whole day, a datetime given to a date picker its day.
  function bound(value: string | undefined, end: boolean): string | null {
    if (!value) {
      return null;
    }

    const [day = '', time = ''] = value.trim().split(/[\sT]+/);

    if (base.value === 'time') {
      return parseTime(day);
    }

    const parsedDay = parseDay(day);

    if (base.value === 'date' || !parsedDay) {
      return parsedDay;
    }

    return `${parsedDay}T${parseTime(unzoned(time)) ?? (end ? '23:59' : '00:00')}`;
  }

  const minValue = computed(() => bound(props.min, false));
  const maxValue = computed(() => bound(props.max, true));
  const minDay = computed(() =>
    hasDays.value ? minValue.value?.slice(0, 10) : undefined,
  );
  const maxDay = computed(() =>
    hasDays.value ? maxValue.value?.slice(0, 10) : undefined,
  );

  function isDayDisabled(day: string): boolean {
    return (
      (!!minDay.value && day < minDay.value) ||
      (!!maxDay.value && day > maxDay.value) ||
      !!props.disabledDate?.(day)
    );
  }

  function isAllowed(value: string): boolean {
    const min = minValue.value;
    const max = maxValue.value;

    if ((min && value < min) || (max && value > max)) {
      return false;
    }

    const { day } = isoParts(value);

    return !day || !props.disabledDate?.(day);
  }

  function isTimeDisabled(time: string): boolean {
    if (base.value === 'time') {
      return !isAllowed(time);
    }

    return !!draftDay.value && !isAllowed(`${draftDay.value}T${time}`);
  }

  function showModel(): void {
    const range = rangeOf(model.value);

    typed.value = display(singleOf(model.value));
    typedStart.value = display(range?.[0]);
    typedEnd.value = display(range?.[1]);
    typedWrong.value = false;
    handTyped.value = false;
  }

  // A new format, or a new locale, rewrites the value shown.
  watch(
    [model, fmt],
    () => {
      showModel();

      // A value set from outside while the panel is open reaches it too.
      if (isOpen.value) {
        startOver();
      }
    },
    { immediate: true },
  );

  const placeholderText = computed(
    () => props.placeholder ?? fmt.value.placeholder,
  );

  /** What is typed goes in when it is a value that may be picked. */
  function commitTyped(): void {
    // Presses in the panel that were not finished are dropped, as Esc does.
    if (!handTyped.value) {
      showModel();

      return;
    }

    if (isRange.value) {
      commitTypedRange();

      return;
    }

    if (typed.value === display(singleOf(model.value))) {
      typedWrong.value = false;

      return;
    }

    if (typed.value.trim() === '') {
      model.value = null;
      typedWrong.value = false;

      return;
    }

    const value = parse(typed.value);

    if (value && isAllowed(value)) {
      model.value = toModel(value);
      typed.value = display(value);
      typedWrong.value = false;
    } else {
      typedWrong.value = true;
    }
  }

  // A half typed as a day alone takes the day's first or last minute.
  function parseHalf(value: string, last: boolean): string | null {
    const day =
      parseDay(value.trim()) ?? dayFmt.value.parse(value)?.day ?? null;

    return (
      parse(value) ??
      (base.value === 'datetime' && day
        ? `${day}T${last ? '23:59' : '00:00'}`
        : null)
    );
  }

  function commitTypedRange(): void {
    const range = rangeOf(model.value);

    if (
      typedStart.value === display(range?.[0]) &&
      typedEnd.value === display(range?.[1])
    ) {
      typedWrong.value = false;

      return;
    }

    if (typedStart.value.trim() === '' && typedEnd.value.trim() === '') {
      model.value = null;
      typedWrong.value = false;

      return;
    }

    const start = parseHalf(typedStart.value, false);
    const end = parseHalf(typedEnd.value, true);

    if (start && end && start <= end && isAllowed(start) && isAllowed(end)) {
      model.value = toModel([start, end]);
      showModel();
    } else {
      typedWrong.value = true;
    }
  }

  // The input the focus is in, for the mask's faint rest of the pattern.
  const focusedInput = ref<'single' | 'start' | 'end' | null>(null);
  const ghostStyle = ref<Record<string, string>>({});
  // How far each input's text is scrolled, so the faint pattern follows.
  const ghostScroll = ref({ single: 0, start: 0, end: 0 });

  function trackScroll(): void {
    void nextTick(() => {
      ghostScroll.value = {
        single:
          (field.value?.$el as HTMLElement | undefined)?.querySelector('input')
            ?.scrollLeft ?? 0,
        start: startInput.value?.scrollLeft ?? 0,
        end: endInput.value?.scrollLeft ?? 0,
      };
      placeGhost();
    });
  }

  function ghostFor(part: 'single' | 'start' | 'end', value: string): boolean {
    return (
      props.mask &&
      !!fmt.value.mask &&
      focusedInput.value === part &&
      value !== '' &&
      value.length < fmt.value.placeholder.length
    );
  }

  const restOf = (value: string) => fmt.value.placeholder.slice(value.length);

  // The single field's input sits inside `CInput`: the faint pattern is
  // laid over it at its place and in its font.
  function placeGhost(): void {
    const input = (field.value?.$el as HTMLElement | undefined)?.querySelector(
      'input',
    );
    const outer = box.value?.getBoundingClientRect();

    if (!input || !outer) {
      return;
    }

    const rect = input.getBoundingClientRect();
    const style = getComputedStyle(input);

    ghostStyle.value = {
      left: `${rect.left - outer.left}px`,
      top: `${rect.top - outer.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      font: style.font,
      letterSpacing: style.letterSpacing,
    };
  }

  function onSingleFocus(): void {
    focusedInput.value = 'single';
    placeGhost();
  }

  const maskEdit = computed(() => (props.mask ? fmt.value.mask : null));

  // With `mask`, an edit is made by the mask, not by the browser: a digit
  // overwrites its place, Backspace and Delete empty one, and pasted text
  // that is a value is written in the format.
  function onMaskBeforeInput(
    event: InputEvent,
    apply: (value: string) => void,
  ): void {
    const edit = maskEdit.value;
    const input = event.target as HTMLInputElement;
    const kind = event.inputType;

    // A word being composed (an IME) is left to the browser and fitted after,
    // the edits that end it too (Safari takes the word out and puts it back
    // in). Enter is followed by an `insertLineBreak` that changes nothing in
    // a one-line field: taken as typing, it would open the panel it closed.
    if (
      !edit ||
      kind.includes('Composition') ||
      kind === 'insertLineBreak' ||
      kind === 'insertParagraph' ||
      kind.startsWith('history')
    ) {
      return;
    }

    event.preventDefault();

    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    const data = event.data ?? event.dataTransfer?.getData('text/plain') ?? '';
    const whole = input.value.slice(0, start) + data + input.value.slice(end);
    const value = data.length > 1 ? parse(whole) : null;
    const result = value
      ? { text: display(value), caret: display(value).length }
      : edit({
          text: input.value,
          start,
          end,
          kind: kind.startsWith('insert')
            ? 'insert'
            : kind.endsWith('Forward')
              ? 'forward'
              : 'backward',
          data,
        });

    input.value = result.text;
    input.setSelectionRange(result.caret, result.caret);
    apply(result.text);
  }

  // Text that reached the field some other way (an IME, autofill) is fitted
  // to the mask as a whole.
  function fitTyped(input: HTMLInputElement | null | undefined, raw: string) {
    const edit = maskEdit.value;

    if (!edit || !input) {
      return raw;
    }

    const value = parse(raw);
    const fitted = value
      ? display(value)
      : edit({ text: '', start: 0, end: 0, kind: 'insert', data: raw }).text;

    input.value = fitted;

    return fitted;
  }

  // The first day written in typed text, wherever it stands and whether
  // its time is done or not.
  function dayIn(value: string): string | null {
    const trimmed = value.trim();

    for (let from = 0; from <= trimmed.length - 6; from += 1) {
      for (let to = trimmed.length; to >= from + 6; to -= 1) {
        const day = dayFmt.value.parse(trimmed.slice(from, to))?.day;

        if (day) {
          return day;
        }
      }
    }

    return parseDay(trimmed.split(/[\sT]+/)[0] ?? '');
  }

  const singleInput = () =>
    (field.value?.$el as HTMLElement | undefined)?.querySelector('input');

  function onType(raw: string): void {
    applySingle(fitTyped(singleInput(), raw));
  }

  function applySingle(value: string): void {
    handTyped.value = true;
    typed.value = value;
    typedWrong.value = false;
    open(false);
    trackScroll();

    // The panel follows the text: a day shows picked as soon as it is one.
    const { time } = textParts(value);
    const day = hasDays.value ? dayIn(value) : null;

    draftDay.value = day;
    draftTime.value = time;

    if (day) {
      cursor.value = day;
      showMonthOf(day);
    }

    if (time) {
      void nextTick(revealSlot);
    }
  }

  // As in the single field, a word being composed (an IME) is left as the
  // browser writes it and taken once it is composed: fitted while it grows,
  // the field would lose the word and get it a second time. Its text is
  // kept as it stands, so a render meanwhile does not put the field back.
  let composing = false;

  function onTypeHalf(half: 'start' | 'end', event: Event): void {
    const input = event.target as HTMLInputElement;

    if (composing) {
      if (half === 'start') {
        typedStart.value = input.value;
      } else {
        typedEnd.value = input.value;
      }

      return;
    }

    applyHalf(half, fitTyped(input, input.value));
  }

  function onHalfCompositionStart(): void {
    composing = true;
  }

  function onHalfCompositionEnd(
    half: 'start' | 'end',
    event: CompositionEvent,
  ): void {
    composing = false;
    onTypeHalf(half, event);
  }

  function applyHalf(half: 'start' | 'end', value: string): void {
    handTyped.value = true;
    open(false, half);
    trackScroll();

    if (half === 'start') {
      typedStart.value = value;
    } else {
      typedEnd.value = value;
    }

    typedWrong.value = false;

    const day = dayIn(value);
    const { time } = textParts(value);

    // A typed time goes to the foot's field, so Confirm takes it; a day
    // typed alone leaves the field empty, its day's first or last minute.
    if (day && props.type === 'datetimerange') {
      const shownTime = time ? timeFmt.value.format(null, time) : '';

      if (half === 'start') {
        startTime.value = shownTime;
      } else {
        endTime.value = shownTime;
      }
    }

    if (day) {
      // A start typed past the end begins a new range; an end before the
      // start is not drawn.
      if (half === 'start') {
        draftStart.value = day;

        if (draftEnd.value && draftEnd.value < day) {
          draftEnd.value = null;
          typedEnd.value = '';
        }
      } else if (!draftStart.value || day >= draftStart.value) {
        draftEnd.value = day;
      }

      cursor.value = day;
      showMonthOf(day);
    }
  }

  // ── Open and close ──

  const today = () => now(props.utc).day;

  // Today, or the nearest day `min` and `max` allow, so the panel opens on
  // a month with something to pick.
  function reachable(day: string): string {
    return minDay.value && day < minDay.value
      ? minDay.value
      : maxDay.value && day > maxDay.value
        ? maxDay.value
        : day;
  }

  function startOver(): void {
    page.value = null;
    hovered.value = null;

    if (isRange.value) {
      const range = rangeOf(model.value);
      const start = isoParts(range?.[0] ?? null);
      const end = isoParts(range?.[1] ?? null);
      const from =
        (active.value === 'end' ? end.day : start.day) ??
        start.day ??
        reachable(today());

      draftStart.value = start.day;
      draftEnd.value = end.day;
      startTime.value = start.time
        ? timeFmt.value.format(null, start.time)
        : '';
      endTime.value = end.time ? timeFmt.value.format(null, end.time) : '';
      cursor.value = from;
      shown.value = monthOf(start.day ?? from);
      showMonthOf(from);

      return;
    }

    const { day, time } = isoParts(parse(typed.value) ?? singleOf(model.value));
    const start = day ?? reachable(today());

    draftDay.value = day;
    draftTime.value = time;
    shown.value = monthOf(start);
    cursor.value = start;
  }

  function open(withKeyboard: boolean, half?: 'start' | 'end'): void {
    // Read-only (its own `readonly` or its form's): the value shows, the panel does not.
    if (isDisabled.value || isReadonly.value) {
      return;
    }

    if (half) {
      active.value = half;
    }

    if (!isOpen.value) {
      isNarrow.value = isMobile.value;
      startOver();
      alignEnd.value = false;
      isOpen.value = true;
      void nextTick(() => {
        placePanel();
        revealSlot();
      });
    }

    if (withKeyboard) {
      void nextTick(focusCursor);
    }
  }

  function placePanel(): void {
    const anchor = box.value?.getBoundingClientRect();
    const width = panel.value?.offsetWidth ?? 0;

    if (anchor) {
      alignEnd.value =
        anchor.left + width > window.innerWidth - 8 &&
        anchor.right - width >= 8;
    }
  }

  function focusField(): void {
    if (isRange.value) {
      (active.value === 'end' ? endInput : startInput).value?.focus();
    } else {
      field.value?.focus();
    }
  }

  function close(returnFocus = false): void {
    isOpen.value = false;
    hovered.value = null;

    if (returnFocus) {
      focusField();
    }
  }

  // The panel is teleported, so it does not turn inert with a busy block
  // round the field (CLoading, a refreshing table): it closes instead.
  useCloseWhenBusy(
    box,
    () => isOpen.value,
    () => close(panel.value?.contains(document.activeElement) ?? false),
  );

  function settle(value: string | DateTimeRange | null): void {
    model.value = toModel(value);
    showModel();
    close(true);
  }

  // A press in the panel keeps the focus where it is, in the field while
  // the mouse is used, so nothing closes it on the way. The range's time
  // fields take the focus as any field does.
  function onPanelPointerDown(event: PointerEvent): void {
    if (!(event.target as Element).closest('input')) {
      event.preventDefault();
    }
  }

  const holdsFocus = (node: Node | null) =>
    !!node && (!!box.value?.contains(node) || !!panel.value?.contains(node));

  function onFocusOut(event: FocusEvent): void {
    if (holdsFocus(event.relatedTarget as Node | null)) {
      return;
    }

    // At once, so a submit button pressed right after typing reads the
    // typed value.
    if (box.value?.contains(event.target as Node)) {
      commitTyped();
    }

    // A day the keyboard pages past is drawn anew and drops the focus for a
    // moment; the next one takes it right after.
    setTimeout(() => {
      if (!holdsFocus(document.activeElement)) {
        close();
        commitTyped();
      }
    });
  }

  useFloatingPosition(box, panel, isOpen, {
    placement: () => (alignEnd.value ? 'bottom-end' : 'bottom-start'),
    hideDetached: true,
  });

  // ── The field ──

  // A key of a word being composed is the IME's, and so is the one that
  // ends it: Safari sends that after the composition, as 229.
  function isImeKey(event: KeyboardEvent): boolean {
    return event.isComposing || event.keyCode === 229;
  }

  function onFieldKeydown(event: KeyboardEvent): void {
    if (isImeKey(event)) {
      return;
    }

    // A field that takes no typing opens on Enter or Space, as a button.
    if (
      props.inputReadOnly &&
      (event.key === 'Enter' || event.key === ' ') &&
      !isOpen.value
    ) {
      event.preventDefault();
      open(true);

      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        open(true);
        break;

      case 'Escape':
        // Esc closes the panel, not the modal or drawer around the field.
        if (isOpen.value) {
          event.preventDefault();
          event.stopPropagation();
          showModel();
          close();
        }

        break;

      case 'Enter':
        // Picks made in the panel, not typed, are confirmed by Enter.
        if (
          isOpen.value &&
          !handTyped.value &&
          (props.type === 'datetime' || props.type === 'datetimerange') &&
          confirm()
        ) {
          event.preventDefault();

          return;
        }

        commitTyped();
        close();

        // Text that is not a value does not submit the form with the old one.
        if (typedWrong.value) {
          event.preventDefault();
        }

        break;

      default:
    }
  }

  function onHalfKeydown(half: 'start' | 'end', event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && !isImeKey(event)) {
      event.preventDefault();
      open(true, half);

      return;
    }

    onFieldKeydown(event);
  }

  // A press anywhere in the field opens the panel, the icon too; one off
  // the text keeps the focus in the text.
  function onBoxPointerDown(event: PointerEvent): void {
    const target = event.target as Element;

    if (!target.closest('input, button')) {
      event.preventDefault();
    }
  }

  function onBoxClick(event: MouseEvent): void {
    const target = event.target as Element;

    if (isDisabled.value || isReadonly.value || target.closest('button')) {
      return;
    }

    open(false, target === endInput.value ? 'end' : 'start');

    if (!target.closest('input')) {
      focusField();
    }
  }

  // Esc on a part of the field with no keys of its own (the ×) closes the
  // panel too, and stops there rather than closing a modal around it.
  function onBoxEscape(event: KeyboardEvent): void {
    if (isOpen.value) {
      event.preventDefault();
      event.stopPropagation();
      showModel();
      close(true);
    }
  }

  function clear(): void {
    model.value = null;
    showModel();
    close();
    active.value = 'start';
    focusField();
  }

  // Each half as wide as the format's longest value, names included.
  const halfWidth = computed(
    () =>
      `${Math.max(fmt.value.width, text.value.startDate.length, text.value.endDate.length)}ch`,
  );

  // The half being typed in keeps the underline; otherwise it marks the
  // end the next press sets.
  const underlined = computed(() =>
    handTyped.value &&
    (focusedInput.value === 'start' || focusedInput.value === 'end')
      ? focusedInput.value
      : nextHalf.value,
  );

  const hasValue = computed(
    () => typedStart.value !== '' || typedEnd.value !== '',
  );

  const isInvalid = computed(
    () => props.invalid || fieldInvalid.value || typedWrong.value,
  );

  // Text the picker refuses tells the field why, in place of its other
  // message ("required" would be wrong: something is typed).
  watchEffect(() => {
    reportError(typedWrong.value ? invalidMessage.value : undefined);
  });

  // ── The calendars ──

  function monthAt(index: number): Month {
    const date = new Date(
      Date.UTC(shown.value.year, shown.value.month + index, 1),
    );

    return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
  }

  const calendars = computed(() =>
    (isRange.value && !isNarrow.value ? [0, 1] : [0]).map((index) => {
      const month = monthAt(index);

      return {
        index,
        month,
        days: gridOf(month, props.firstDayOfWeek),
        page: page.value?.calendar === index ? page.value.view : null,
      };
    }),
  );

  /** Shows the day's month, next to the one shown when a range has room for it. */
  function showMonthOf(day: string): void {
    const month = monthOf(day);
    const count = calendars.value.length;
    const offset =
      (month.year - shown.value.year) * 12 + month.month - shown.value.month;

    if (offset < 0) {
      shown.value = monthAt(offset);
    } else if (offset >= count) {
      shown.value = monthAt(offset - count + 1);
    }
  }

  const isIn = (day: string, month: Month) => {
    const of = monthOf(day);

    return of.year === month.year && of.month === month.month;
  };

  const selectedDay = computed(() =>
    isOpen.value ? draftDay.value : isoParts(singleOf(model.value)).day,
  );

  // The range drawn: what is picked, or up to the day under the pointer
  // while the end is picked.
  const previewing = computed(
    () =>
      !!draftStart.value &&
      !draftEnd.value &&
      nextHalf.value === 'end' &&
      !!hovered.value &&
      hovered.value > draftStart.value,
  );
  const rangeEnd = computed(() =>
    previewing.value ? hovered.value : draftEnd.value,
  );

  function dayClasses(day: string, month: Month): Record<string, boolean> {
    const classes: Record<string, boolean> = {
      'c-dtp__cell--out': !isIn(day, month),
      'c-dtp__cell--today': day === today(),
      'c-dtp__cell--disabled': isDayDisabled(day),
    };

    if (!isRange.value) {
      classes['c-dtp__cell--selected'] = day === selectedDay.value;

      return classes;
    }

    const start = draftStart.value;
    const end = rangeEnd.value;
    const preview = previewing.value;
    const between = !!start && !!end && day > start && day < end;

    classes['c-dtp__cell--selected'] =
      day === start || (!preview && day === end);
    classes['c-dtp__cell--range-start'] = !preview && !!end && day === start;
    classes['c-dtp__cell--range-end'] = !preview && !!start && day === end;
    classes['c-dtp__cell--in-range'] = !preview && between;
    classes['c-dtp__cell--in-preview'] = preview && between;
    classes['c-dtp__cell--preview-end'] = preview && day === end;

    return classes;
  }

  function isPressed(day: string): boolean {
    return isRange.value
      ? day === draftStart.value || day === draftEnd.value
      : day === selectedDay.value;
  }

  const weekNames = computed(() => {
    const format = new Intl.DateTimeFormat(code.value, {
      weekday: 'short',
      timeZone: 'UTC',
    });

    // 2024-01-07 was a Sunday.
    return Array.from({ length: 7 }, (_, index) =>
      format
        .format(
          new Date(Date.UTC(2024, 0, 7 + ((props.firstDayOfWeek + index) % 7))),
        )
        .slice(0, 2),
    );
  });

  const monthNames = computed(() =>
    ['long', 'short'].map((width) => {
      const format = new Intl.DateTimeFormat(code.value, {
        month: width as 'long' | 'short',
        timeZone: 'UTC',
      });

      return Array.from({ length: 12 }, (_, month) =>
        format.format(new Date(Date.UTC(2024, month, 1))),
      );
    }),
  );

  const dayLabel = computed(
    () =>
      new Intl.DateTimeFormat(code.value, {
        dateStyle: 'full',
        timeZone: 'UTC',
      }),
  );

  function labelOf(day: string): string {
    const { year, month } = monthOf(day);

    return dayLabel.value.format(
      new Date(Date.UTC(year, month, Number(day.slice(8, 10)))),
    );
  }

  function pickDay(day: string): void {
    if (isDayDisabled(day)) {
      return;
    }

    cursor.value = day;

    if (isRange.value) {
      pickRangeDay(day);

      return;
    }

    if (props.type === 'date') {
      settle(day);

      return;
    }

    draftDay.value = day;
    showMonthOf(day);
    writeSingle();
  }

  // The field shows what the panel holds, so Enter and leaving the field
  // take the picks, not text typed before them.
  function writeSingle(): void {
    typed.value = draftDay.value
      ? fmt.value.format(draftDay.value, draftTime.value)
      : '';
    typedWrong.value = false;
    handTyped.value = false;
  }

  // The halves show what the panel holds, its days and the foot's times,
  // so the two never disagree.
  function writeHalves(): void {
    const halfText = (picked: string | null, time: string | null) =>
      picked
        ? fmt.value.format(picked, base.value === 'datetime' ? time : null)
        : '';
    const timeOf = (value: string, fallback: string) =>
      timeFmt.value.parse(value)?.time ?? parseTime(value) ?? fallback;

    typedStart.value = halfText(
      draftStart.value,
      timeOf(startTime.value, '00:00'),
    );
    typedEnd.value = halfText(draftEnd.value, timeOf(endTime.value, '23:59'));
    typedWrong.value = false;
    handTyped.value = false;
  }

  // A time changed in the foot shows in its half at once.
  watch([startTime, endTime], () => {
    if (
      isOpen.value &&
      props.type === 'datetimerange' &&
      focusedInput.value !== 'start' &&
      focusedInput.value !== 'end'
    ) {
      writeHalves();
    }
  });

  function pickRangeDay(day: string): void {
    const start = draftStart.value;
    const end = draftEnd.value;

    // The press sets the end the field underlines. One before the start
    // moves the start, so the ends never swap; an end typed before any
    // start is kept when the start comes before it.
    if (underlined.value === 'end' && start && day >= start) {
      draftEnd.value = day;
    } else {
      draftStart.value = day;
      draftEnd.value = end && !start && day <= end ? end : null;
      active.value = 'end';
    }

    hovered.value = null;
    showMonthOf(day);

    writeHalves();

    if (props.type === 'daterange' && draftStart.value && draftEnd.value) {
      settle([draftStart.value, draftEnd.value]);
    }
  }

  const rangeNote = computed(() => {
    if (!draftStart.value) {
      return text.value.pickStart;
    }

    if (!draftEnd.value) {
      return text.value.pickEnd;
    }

    const [from, to] = [draftStart.value, draftEnd.value].map((day) =>
      Date.UTC(
        Number(day.slice(0, 4)),
        Number(day.slice(5, 7)) - 1,
        Number(day.slice(8, 10)),
      ),
    ) as [number, number];

    return text.value.days(Math.round((to - from) / 86_400_000) + 1);
  });

  // ── Month and year pages ──

  function pageStartOf(year: number): number {
    return year - (((year % 12) + 12) % 12);
  }

  const isMonthDisabled = (year: number, month: number) =>
    (!!minDay.value && dayOf(year, month + 1, 0) < minDay.value) ||
    (!!maxDay.value && dayOf(year, month, 1) > maxDay.value);

  const isYearDisabled = (year: number) =>
    (!!minDay.value && `${year}-12-31` < minDay.value) ||
    (!!maxDay.value && `${year}-01-01` > maxDay.value);

  const pickedDay = computed(() => selectedDay.value ?? draftStart.value);

  function showPage(calendar: number, view: 'months' | 'years' | null): void {
    const month = monthAt(calendar);

    page.value = view ? { calendar, view } : null;
    pageCursor.value = view === 'months' ? month.month : month.year;
    refocus();
  }

  /** Puts a month in the calendar the page is in. */
  function setMonth(calendar: number, month: Month): void {
    const date = new Date(Date.UTC(month.year, month.month - calendar, 1));

    shown.value = { year: date.getUTCFullYear(), month: date.getUTCMonth() };
  }

  function pickMonth(calendar: number, month: number): void {
    const { year } = monthAt(calendar);

    if (isMonthDisabled(year, month)) {
      return;
    }

    const day = Number(cursor.value.slice(8, 10)) || 1;
    const last = Number(dayOf(year, month + 1, 0).slice(8, 10));

    setMonth(calendar, { year, month });
    cursor.value = dayOf(year, month, Math.min(day, last));
    showPage(calendar, null);
  }

  function pickYear(calendar: number, year: number): void {
    if (isYearDisabled(year)) {
      return;
    }

    setMonth(calendar, { year, month: monthAt(calendar).month });
    showPage(calendar, 'months');
  }

  // ── The heads ──

  function turn(calendar: number, direction: -1 | 1): void {
    const view = calendars.value[calendar]?.page;
    const step = view === 'months' ? 12 : view === 'years' ? 144 : 1;

    shown.value = monthAt(direction * step);

    if (!view) {
      cursor.value = addMonths(cursor.value, direction);
    } else if (view === 'years') {
      pageCursor.value += direction * 12;
    }

    // An arrow that has just run out is disabled under the focus: the
    // focus goes to the cursor instead of falling out of the panel.
    void nextTick(() => {
      const focused = document.activeElement as HTMLButtonElement | null;

      if (!focused || focused === document.body || focused.disabled) {
        focusCursor();
      }
    });
  }

  function prevDisabled(calendar: number): boolean {
    if (!minDay.value) {
      return false;
    }

    const { year, month } = monthAt(calendar);
    const view = calendars.value[calendar]?.page;
    const end =
      view === 'months'
        ? `${year - 1}-12-31`
        : view === 'years'
          ? `${pageStartOf(year) - 1}-12-31`
          : dayOf(year, month, 0);

    return end < minDay.value;
  }

  function nextDisabled(calendar: number): boolean {
    if (!maxDay.value) {
      return false;
    }

    const { year, month } = monthAt(calendar);
    const view = calendars.value[calendar]?.page;
    const start =
      view === 'months'
        ? `${year + 1}-01-01`
        : view === 'years'
          ? `${pageStartOf(year) + 12}-01-01`
          : dayOf(year, month + 1, 1);

    return start > maxDay.value;
  }

  function navLabels(calendar: number): [string, string] {
    const view = calendars.value[calendar]?.page;

    return view === 'months'
      ? [text.value.previousYear, text.value.nextYear]
      : view === 'years'
        ? [text.value.previousYears, text.value.nextYears]
        : [text.value.previousMonth, text.value.nextMonth];
  }

  // A range turns both months from its outer arrows; a page keeps its own.
  function hasPrev(calendar: number): boolean {
    return calendar === 0 || !!calendars.value[calendar]?.page;
  }

  function hasNext(calendar: number): boolean {
    return (
      calendar === calendars.value.length - 1 ||
      !!calendars.value[calendar]?.page
    );
  }

  // ── The keyboard in the panel ──

  function focusCursor(): void {
    const element = panel.value?.querySelector<HTMLElement>(
      hasDays.value
        ? '.c-dtp__cell[tabindex="0"]'
        : '.c-dtp__slot[tabindex="0"]',
    );

    element?.focus();
  }

  function refocus(): void {
    if (panel.value?.contains(document.activeElement)) {
      void nextTick(focusCursor);
    }
  }

  function moveCursor(target: string): void {
    // The keyboard stays among the days that can be reached.
    const day =
      minDay.value && target < minDay.value
        ? minDay.value
        : maxDay.value && target > maxDay.value
          ? maxDay.value
          : target;

    cursor.value = day;
    showMonthOf(day);
    void nextTick(focusCursor);
  }

  function onDaysKey(event: KeyboardEvent): boolean {
    const weekday = (weekdayOf(cursor.value) - props.firstDayOfWeek + 7) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor.value, -1),
      ArrowRight: () => addDays(cursor.value, 1),
      ArrowUp: () => addDays(cursor.value, -7),
      ArrowDown: () => addDays(cursor.value, 7),
      PageUp: () => addMonths(cursor.value, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(cursor.value, event.shiftKey ? 12 : 1),
      Home: () => addDays(cursor.value, -weekday),
      End: () => addDays(cursor.value, 6 - weekday),
    };
    const move = moves[event.key];

    if (!move) {
      return false;
    }

    moveCursor(move());

    // The keyboard previews a range's end as the pointer does.
    if (isRange.value) {
      hovered.value = cursor.value;
    }

    return true;
  }

  function onPageKey(event: KeyboardEvent, calendar: number): boolean {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -3,
      ArrowDown: 3,
    };
    const move = moves[event.key];

    if (move === undefined) {
      return false;
    }

    const { year, month } = monthAt(calendar);

    if (calendars.value[calendar]?.page === 'months') {
      const next = pageCursor.value + move;

      if (next < 0 || next > 11) {
        setMonth(calendar, { year: year + (next < 0 ? -1 : 1), month });
      }

      pageCursor.value = (next + 12) % 12;
    } else {
      pageCursor.value += move;

      const start = pageStartOf(year);

      if (pageCursor.value < start || pageCursor.value >= start + 12) {
        setMonth(calendar, {
          year: year + (pageCursor.value < start ? -12 : 12),
          month,
        });
      }
    }

    void nextTick(focusCursor);

    return true;
  }

  // The slot the time list's Tab stop is on, once the arrows moved it.
  const slotCursor = ref<string | null>(null);

  function onSlotsKey(event: KeyboardEvent): boolean {
    const slot = (event.target as HTMLElement).closest('.c-dtp__slot');
    const all = [
      ...(slotList.value?.querySelectorAll<HTMLElement>('.c-dtp__slot') ?? []),
    ];
    const at = slot ? all.indexOf(slot as HTMLElement) : -1;
    const targets: Record<string, number> = {
      ArrowUp: at - 1,
      ArrowDown: at + 1,
      Home: 0,
      End: all.length - 1,
    };
    const target = all[targets[event.key] ?? -1];

    if (at < 0 || !target) {
      return event.key in targets;
    }

    slotCursor.value = target.dataset.slot ?? null;
    target.focus();

    return true;
  }

  function onPanelKeydown(event: KeyboardEvent): void {
    // Enter in a time field of the foot confirms, as the button does.
    if (
      event.key === 'Enter' &&
      (event.target as Element).closest('.c-dtp__times')
    ) {
      event.preventDefault();
      confirm();

      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      showModel();
      close(true);

      return;
    }

    // The panel hangs off the field but lives at the end of the page:
    // Tab past either end goes back to the field instead of elsewhere.
    if (event.key === 'Tab') {
      const stops = [
        ...(panel.value?.querySelectorAll<HTMLElement>(
          'button:not(:disabled):not([tabindex="-1"]), input:not(:disabled)',
        ) ?? []),
      ];
      const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];

      if (event.target === edge) {
        event.preventDefault();
        close(true);
      }

      return;
    }

    const target = event.target as HTMLElement;
    const calendar = Number(
      target.closest<HTMLElement>('[data-calendar]')?.dataset.calendar ?? 0,
    );
    let used = false;

    if (target.closest('.c-dtp__slots')) {
      used = onSlotsKey(event);
    } else if (target.closest('.c-dtp__grid--days')) {
      used = onDaysKey(event);
    } else if (target.closest('.c-dtp__grid--pages')) {
      used = onPageKey(event, calendar);
    }

    if (used) {
      event.preventDefault();
    }
  }

  // ── Time ──

  const slots = computed(() => slotsOf(props.timeStep));

  const selectedTime = computed(() =>
    isOpen.value ? draftTime.value : isoParts(singleOf(model.value)).time,
  );

  // The slot the list starts on: the picked time, or the one before now.
  const homeSlot = computed(() => {
    const at = selectedTime.value ?? now(props.utc).time;

    return (
      [...slots.value].reverse().find((slot) => slot <= at) ?? slots.value[0]
    );
  });

  function revealSlot(): void {
    const list = slotList.value;
    const slot = list?.querySelector<HTMLElement>('.c-dtp__slot[tabindex="0"]');

    if (list && slot) {
      list.scrollTop =
        slot.offsetTop -
        list.offsetTop -
        list.clientHeight / 2 +
        slot.offsetHeight / 2;
      list.scrollLeft =
        slot.offsetLeft -
        list.offsetLeft -
        list.clientWidth / 2 +
        slot.offsetWidth / 2;
    }
  }

  function pickTime(time: string): void {
    if (isTimeDisabled(time)) {
      return;
    }

    slotCursor.value = null;

    if (props.type === 'time') {
      settle(time);

      return;
    }

    draftTime.value = time;
    writeSingle();
  }

  // ── The foot ──

  const nowValue = computed(() => {
    const { day, time } = now(props.utc);

    return { date: day, time, datetime: `${day}T${time}` }[base.value];
  });

  const readTime = (value: string) =>
    timeFmt.value.parse(value)?.time ?? parseTime(value);

  // A range's times are typed; left empty, the start is its day's first
  // minute and the end its last.
  const rangeTimes = computed(() => {
    const from = startTime.value.trim();
    const to = endTime.value.trim();

    return {
      start: from === '' ? '00:00' : readTime(from),
      end: to === '' ? '23:59' : readTime(to),
    };
  });

  const confirmedRange = computed<DateTimeRange | null>(() => {
    const { start, end } = rangeTimes.value;

    if (!draftStart.value || !draftEnd.value || !start || !end) {
      return null;
    }

    const range: DateTimeRange = [
      `${draftStart.value}T${start}`,
      `${draftEnd.value}T${end}`,
    ];

    return range[0] <= range[1] && isAllowed(range[0]) && isAllowed(range[1])
      ? range
      : null;
  });

  const canConfirm = computed(() =>
    props.type === 'datetimerange'
      ? !!confirmedRange.value
      : !!draftDay.value &&
        !!draftTime.value &&
        isAllowed(`${draftDay.value}T${draftTime.value}`),
  );

  /** Takes what the panel holds; false when it holds no whole value yet. */
  function confirm(): boolean {
    if (!canConfirm.value) {
      return false;
    }

    settle(
      props.type === 'datetimerange'
        ? confirmedRange.value
        : `${draftDay.value}T${draftTime.value}`,
    );

    return true;
  }

  defineExpose({
    /** Moves the focus into the field, with the text cursor in it. */
    focus: focusField,
  });
</script>

<template>
  <div
    ref="box"
    class="c-dtp"
    :style="$attrs.style as StyleValue"
    :class="[
      $attrs.class,
      { 'c-dtp--range': isRange, 'c-dtp--locked': inputReadOnly },
    ]"
    @pointerdown="onBoxPointerDown"
    @click="onBoxClick"
    @keydown.esc="onBoxEscape"
    @focusout="onFocusOut"
  >
    <div
      v-if="isRange"
      class="c-dtp__range"
      :class="[
        `c-dtp__range--${size}`,
        {
          'c-dtp__range--time': base === 'datetime',
          'c-dtp__range--invalid': isInvalid,
          'c-dtp__range--disabled': isDisabled,
        },
      ]"
      role="group"
      :aria-label="ariaLabel"
    >
      <span
        :id="`${panelId}-start`"
        class="c-visually-hidden"
        aria-hidden="true"
        >{{ text.startDate }}</span
      >
      <span
        :id="`${panelId}-end`"
        class="c-visually-hidden"
        aria-hidden="true"
        >{{ text.endDate }}</span
      >
      <span
        class="c-dtp__range-icon"
        aria-hidden="true"
      >
        <CIcon name="calendar" />
      </span>
      <!-- The attributes go on the first field: an `id` from outside is a
           `<label for>`'s, and its text then names the field. -->
      <input
        v-bind="controlAttrs($attrs)"
        :id="fieldId ?? ($attrs.id as string | undefined)"
        ref="startInput"
        class="c-dtp__half"
        :class="{ 'c-dtp__half--active': isOpen && underlined === 'start' }"
        type="text"
        autocomplete="off"
        :value="typedStart"
        :placeholder="text.startDate"
        :style="{ width: halfWidth }"
        :aria-label="
          fieldLabelId ? undefined : $attrs.id ? undefined : text.startDate
        "
        :aria-labelledby="
          ($attrs['aria-labelledby'] as string | undefined) ??
          (fieldLabelId ? `${fieldLabelId} ${panelId}-start` : undefined)
        "
        :aria-invalid="isInvalid || undefined"
        :aria-required="fieldRequired || undefined"
        :aria-describedby="
          joinIds(fieldDescribedBy, $attrs['aria-describedby'])
        "
        role="combobox"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? panelId : undefined"
        :disabled="isDisabled"
        :readonly="inputReadOnly || isReadonly"
        :aria-readonly="isReadonly || undefined"
        @input="onTypeHalf('start', $event)"
        @compositionstart="onHalfCompositionStart"
        @compositionend="onHalfCompositionEnd('start', $event)"
        @beforeinput="
          onMaskBeforeInput($event, (value) => applyHalf('start', value))
        "
        @focus="
          active = 'start';
          focusedInput = 'start';
        "
        @blur="focusedInput = null"
        @keydown="onHalfKeydown('start', $event)"
      />
      <span
        v-if="ghostFor('start', typedStart)"
        class="c-dtp__ghost c-dtp__ghost--half"
        :style="{
          left: `${startInput?.offsetLeft ?? 0}px`,
          width: `${startInput?.offsetWidth ?? 0}px`,
        }"
        aria-hidden="true"
        ><span
          class="c-dtp__ghost-text"
          :style="{ transform: `translateX(-${ghostScroll.start}px)` }"
          ><span class="c-dtp__ghost-typed">{{ typedStart }}</span
          >{{ restOf(typedStart) }}</span
        ></span
      >
      <span
        class="c-dtp__range-sep"
        aria-hidden="true"
      >
        <CIcon name="arrow-right" />
      </span>
      <input
        ref="endInput"
        class="c-dtp__half"
        :class="{ 'c-dtp__half--active': isOpen && underlined === 'end' }"
        type="text"
        autocomplete="off"
        :value="typedEnd"
        :placeholder="text.endDate"
        :style="{ width: halfWidth }"
        :aria-label="fieldLabelId ? undefined : text.endDate"
        :aria-labelledby="
          fieldLabelId ? `${fieldLabelId} ${panelId}-end` : undefined
        "
        :aria-invalid="isInvalid || undefined"
        :aria-describedby="fieldDescribedBy"
        role="combobox"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? panelId : undefined"
        :disabled="isDisabled"
        :readonly="inputReadOnly || isReadonly"
        :aria-readonly="isReadonly || undefined"
        @input="onTypeHalf('end', $event)"
        @compositionstart="onHalfCompositionStart"
        @compositionend="onHalfCompositionEnd('end', $event)"
        @beforeinput="
          onMaskBeforeInput($event, (value) => applyHalf('end', value))
        "
        @focus="
          active = 'end';
          focusedInput = 'end';
        "
        @blur="focusedInput = null"
        @keydown="onHalfKeydown('end', $event)"
      />
      <span
        v-if="ghostFor('end', typedEnd)"
        class="c-dtp__ghost c-dtp__ghost--half"
        :style="{
          left: `${endInput?.offsetLeft ?? 0}px`,
          width: `${endInput?.offsetWidth ?? 0}px`,
        }"
        aria-hidden="true"
        ><span
          class="c-dtp__ghost-text"
          :style="{ transform: `translateX(-${ghostScroll.end}px)` }"
          ><span class="c-dtp__ghost-typed">{{ typedEnd }}</span
          >{{ restOf(typedEnd) }}</span
        ></span
      >
      <!-- Kept in place while empty, so the field does not narrow. -->
      <button
        v-if="clearable && !isDisabled && !isReadonly"
        type="button"
        class="c-dtp__clear"
        :class="{ 'c-dtp__clear--idle': !hasValue }"
        :tabindex="hasValue ? undefined : -1"
        :aria-hidden="!hasValue || undefined"
        :aria-label="text.clear"
        @click="clear"
      >
        <CIcon name="x" />
      </button>
    </div>

    <CInput
      v-else
      v-bind="controlAttrs($attrs)"
      ref="field"
      :model-value="typed"
      :icon="hasDays ? 'calendar' : 'clock'"
      :size="size"
      :disabled="isDisabled"
      :invalid="invalid || typedWrong"
      :aria-label="ariaLabel"
      :placeholder="placeholderText"
      :clearable="clearable && !inputReadOnly"
      :readonly="inputReadOnly || isReadonly"
      autocomplete="off"
      role="combobox"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? panelId : undefined"
      @update:model-value="onType"
      @beforeinput="onMaskBeforeInput($event, applySingle)"
      @keydown="onFieldKeydown"
      @focus="onSingleFocus"
      @blur="focusedInput = null"
      @clear="clear"
    >
      <!-- A read-only CInput drops its own clear button; the picker still clears. -->
      <template
        v-if="
          inputReadOnly &&
          clearable &&
          typed !== '' &&
          !isDisabled &&
          !isReadonly
        "
        #actions
      >
        <button
          type="button"
          class="c-dtp__field-clear"
          :aria-label="text.clear"
          @click="clear"
        >
          <CIcon name="x" />
        </button>
      </template>
    </CInput>

    <span
      v-if="!isRange && ghostFor('single', typed)"
      class="c-dtp__ghost"
      :style="ghostStyle"
      aria-hidden="true"
      ><span
        class="c-dtp__ghost-text"
        :style="{ transform: `translateX(-${ghostScroll.single}px)` }"
        ><span class="c-dtp__ghost-typed">{{ typed }}</span
        >{{ restOf(typed) }}</span
      ></span
    >
  </div>

  <Teleport
    :to="overlayTarget"
    defer
  >
    <div
      v-if="isOpen"
      :id="panelId"
      ref="panel"
      class="c-dtp__panel"
      :class="[
        `c-dtp__panel--${type}`,
        {
          'c-dtp__panel--touch': size === 'touch',
          'c-dtp__panel--narrow': isNarrow,
        },
      ]"
      role="dialog"
      :aria-label="type === 'time' ? text.timeDialog : text.dialog"
      @pointerdown="onPanelPointerDown"
      @keydown="onPanelKeydown"
      @focusout="onFocusOut"
    >
      <div class="c-dtp__body">
        <template v-if="hasDays">
          <div
            v-for="cal in calendars"
            :key="cal.index"
            class="c-dtp__cal"
            :data-calendar="cal.index"
          >
            <div class="c-dtp__head">
              <button
                v-if="hasPrev(cal.index)"
                type="button"
                class="c-dtp__nav"
                :aria-label="navLabels(cal.index)[0]"
                :disabled="prevDisabled(cal.index)"
                @click="turn(cal.index, -1)"
              >
                <CIcon name="chevron-left" />
              </button>
              <span
                v-else
                class="c-dtp__nav"
                aria-hidden="true"
              ></span>

              <div class="c-dtp__title">
                <template v-if="!cal.page">
                  <button
                    type="button"
                    class="c-dtp__title-button"
                    :aria-label="`${text.chooseMonth}, ${monthNames[0]?.[cal.month.month]}`"
                    @click="showPage(cal.index, 'months')"
                  >
                    {{ monthNames[0]?.[cal.month.month] }}
                  </button>
                  <button
                    type="button"
                    class="c-dtp__title-button"
                    :aria-label="`${text.chooseYear}, ${cal.month.year}`"
                    @click="showPage(cal.index, 'years')"
                  >
                    {{ cal.month.year }}
                  </button>
                </template>

                <button
                  v-else-if="cal.page === 'months'"
                  type="button"
                  class="c-dtp__title-button"
                  :aria-label="`${text.chooseYear}, ${cal.month.year}`"
                  @click="showPage(cal.index, 'years')"
                >
                  {{ cal.month.year }}
                </button>

                <button
                  v-else
                  type="button"
                  class="c-dtp__title-button"
                  :aria-label="`${text.backToDays}, ${pageStartOf(cal.month.year)}–${pageStartOf(cal.month.year) + 11}`"
                  @click="showPage(cal.index, null)"
                >
                  {{ pageStartOf(cal.month.year) }} –
                  {{ pageStartOf(cal.month.year) + 11 }}
                </button>
              </div>

              <button
                v-if="hasNext(cal.index)"
                type="button"
                class="c-dtp__nav"
                :aria-label="navLabels(cal.index)[1]"
                :disabled="nextDisabled(cal.index)"
                @click="turn(cal.index, 1)"
              >
                <CIcon name="chevron-right" />
              </button>
              <span
                v-else
                class="c-dtp__nav"
                aria-hidden="true"
              ></span>
            </div>

            <template v-if="!cal.page">
              <div
                class="c-dtp__week"
                aria-hidden="true"
              >
                <span
                  v-for="(name, index) in weekNames"
                  :key="index"
                  >{{ name }}</span
                >
              </div>
              <div
                class="c-dtp__grid c-dtp__grid--days"
                role="group"
                :aria-label="`${monthNames[0]?.[cal.month.month]} ${cal.month.year}`"
                @pointerleave="hovered = null"
              >
                <template
                  v-for="day in cal.days"
                  :key="day"
                >
                  <!-- A range leaves other months' days blank: a day never shows twice. -->
                  <span
                    v-if="isRange && !isIn(day, cal.month)"
                    class="c-dtp__blank"
                  ></span>
                  <button
                    v-else
                    type="button"
                    class="c-dtp__cell"
                    :class="dayClasses(day, cal.month)"
                    :tabindex="day === cursor && isIn(day, cal.month) ? 0 : -1"
                    :aria-label="labelOf(day)"
                    :aria-pressed="isPressed(day)"
                    :aria-current="day === today() ? 'date' : undefined"
                    :aria-disabled="isDayDisabled(day) || undefined"
                    @click="pickDay(day)"
                    @focus="cursor = day"
                    @pointerenter="hovered = day"
                  >
                    {{ Number(day.slice(8, 10)) }}
                  </button>
                </template>
              </div>
            </template>

            <div
              v-else-if="cal.page === 'months'"
              class="c-dtp__grid c-dtp__grid--pages"
              role="group"
              :aria-label="String(cal.month.year)"
            >
              <button
                v-for="(name, month) in monthNames[1]"
                :key="name"
                type="button"
                class="c-dtp__cell"
                :class="{
                  'c-dtp__cell--selected':
                    !!pickedDay &&
                    isIn(pickedDay, { year: cal.month.year, month }),
                  'c-dtp__cell--disabled': isMonthDisabled(
                    cal.month.year,
                    month,
                  ),
                }"
                :tabindex="month === pageCursor ? 0 : -1"
                :aria-pressed="
                  !!pickedDay &&
                  isIn(pickedDay, { year: cal.month.year, month })
                "
                :aria-label="monthNames[0]?.[month]"
                :aria-disabled="
                  isMonthDisabled(cal.month.year, month) || undefined
                "
                @click="pickMonth(cal.index, month)"
                @focus="pageCursor = month"
              >
                {{ name }}
              </button>
            </div>

            <div
              v-else
              class="c-dtp__grid c-dtp__grid--pages"
              role="group"
              :aria-label="`${pageStartOf(cal.month.year)}–${pageStartOf(cal.month.year) + 11}`"
            >
              <button
                v-for="year in Array.from(
                  { length: 12 },
                  (_, index) => pageStartOf(cal.month.year) + index,
                )"
                :key="year"
                type="button"
                class="c-dtp__cell"
                :class="{
                  'c-dtp__cell--selected':
                    pickedDay?.slice(0, 4) === String(year),
                  'c-dtp__cell--disabled': isYearDisabled(year),
                }"
                :tabindex="year === pageCursor ? 0 : -1"
                :aria-pressed="pickedDay?.slice(0, 4) === String(year)"
                :aria-disabled="isYearDisabled(year) || undefined"
                @click="pickYear(cal.index, year)"
                @focus="pageCursor = year"
              >
                {{ year }}
              </button>
            </div>
          </div>
        </template>

        <div
          v-if="hasTimeList"
          class="c-dtp__time"
        >
          <CText
            class="c-dtp__time-label"
            aria-hidden="true"
            eyebrow
            >{{ text.time }}</CText
          >
          <div
            ref="slotList"
            class="c-dtp__slots"
            role="group"
            :aria-label="text.time"
          >
            <button
              v-for="slot in slots"
              :key="slot"
              type="button"
              class="c-dtp__slot"
              :class="{
                'c-dtp__slot--selected': slot === selectedTime,
                'c-dtp__slot--disabled': isTimeDisabled(slot),
              }"
              :tabindex="slot === (slotCursor ?? homeSlot) ? 0 : -1"
              :data-slot="slot"
              :aria-pressed="slot === selectedTime"
              :aria-disabled="isTimeDisabled(slot) || undefined"
              @click="pickTime(slot)"
            >
              {{ timeFmt.format(null, slot) }}
            </button>
          </div>
        </div>
      </div>

      <div class="c-dtp__foot">
        <span
          v-if="type === 'daterange'"
          class="c-dtp__note"
          aria-live="polite"
          >{{ rangeNote }}</span
        >

        <template v-else-if="type === 'datetimerange'">
          <div class="c-dtp__times">
            <span class="c-dtp__times-label">{{ text.from }}</span>
            <CInput
              v-model="startTime"
              class="c-dtp__time-field"
              size="sm"
              :placeholder="timeFmt.format(null, '00:00')"
              :style="{ width: `calc(${timeFmt.width}ch + 20px)` }"
              :aria-label="text.startTime"
              :invalid="!rangeTimes.start"
            />
            <span class="c-dtp__times-label">{{ text.to }}</span>
            <CInput
              v-model="endTime"
              class="c-dtp__time-field"
              size="sm"
              :placeholder="timeFmt.format(null, '23:59')"
              :style="{ width: `calc(${timeFmt.width}ch + 20px)` }"
              :aria-label="text.endTime"
              :invalid="!rangeTimes.end"
            />
            <span class="c-dtp__note">{{ text.time }}</span>
          </div>
          <CButton
            class="c-dtp__confirm"
            variant="solid"
            size="sm"
            :disabled="!canConfirm"
            @click="confirm"
            >{{ text.confirm }}</CButton
          >
        </template>

        <template v-else>
          <CButton
            variant="ghost"
            size="sm"
            :disabled="!isAllowed(nowValue)"
            @click="settle(nowValue)"
            >{{ text.now }}</CButton
          >
          <CButton
            v-if="type === 'datetime'"
            class="c-dtp__confirm"
            variant="solid"
            size="sm"
            :disabled="!canConfirm"
            @click="confirm"
            >{{ text.confirm }}</CButton
          >
        </template>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  .c-dtp {
    position: relative;
    min-width: 0;
  }

  /* The mask's rest of the pattern, faint, laid over the field where the
     typed text ends; the typed part is there only to take its room. */
  .c-dtp__ghost {
    position: absolute;
    display: flex;
    align-items: center;
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    color: var(--picker-mask-fg);
    white-space: pre;
    pointer-events: none;
  }

  .c-dtp__ghost--half {
    top: 0;
    bottom: 0;
  }

  .c-dtp__ghost-text {
    white-space: pre;
  }

  .c-dtp__ghost-typed {
    visibility: hidden;
  }

  /* A field that takes no typing is a button for the panel: an arrow
     pointer, never a text caret. */
  .c-dtp--locked,
  .c-dtp--locked .c-dtp__range,
  .c-dtp--locked .c-dtp__half,
  .c-dtp--locked :deep(.c-input),
  .c-dtp--locked :deep(.c-input__control) {
    cursor: pointer;
  }

  .c-dtp--locked :deep(.c-input--readonly:hover) {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-dtp__field-clear {
    display: grid;
    place-items: center;
    min-width: var(--inp-affix-min);
    align-self: stretch;
    padding: 0;
    color: inherit;
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
  }

  .c-dtp__field-clear:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-dtp__field-clear:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* A range is one box with two halves, each as wide as a date: the input's
     box, token for token. */
  .c-dtp--range {
    display: inline-flex;
    max-width: 100%;
    vertical-align: top;
  }

  .c-dtp__range {
    --_h: var(--d-input-h);

    position: relative;
    --_px: var(--d-input-px);
    --icon-size: var(--inp-affix-icon);

    display: flex;
    box-sizing: border-box;
    gap: var(--inp-affix-inset);
    align-items: center;
    max-width: 100%;
    height: var(--_h);
    padding: 0 var(--_px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--inp-fg);
    cursor: text;
    background: var(--inp-bg);
    border: var(--inp-border-width) solid var(--inp-border);
    border-radius: var(--inp-radius);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      background-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise);
  }

  .c-dtp__range:hover {
    background: var(--inp-bg-hover);
    border-color: var(--inp-border-hover);
  }

  .c-dtp__range:focus-within {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    background: var(--inp-bg-focus);
    border-color: var(--inp-border-focus);
    box-shadow: var(--ring-out);
  }

  .c-dtp__range--invalid,
  .c-dtp__range--invalid:hover,
  .c-dtp__range--invalid:focus-within {
    border-color: var(--inp-border-error);
    border-style: var(--inp-error-border-style);
    border-width: var(--inp-error-border-width);
  }

  .c-dtp__range--invalid:focus-within {
    box-shadow: var(--ring-out-error);
  }

  .c-dtp__range--disabled,
  .c-dtp__range--disabled:hover {
    color: var(--inp-fg-disabled);
    cursor: not-allowed;
    background: var(--inp-bg-disabled);
    border-color: var(--inp-border);
    border-style: var(--inp-disabled-border-style);
    box-shadow: none;
  }

  .c-dtp__range--sm {
    --_h: var(--inp-h-sm);
    --_px: var(--inp-px-sm);

    font-size: var(--inp-font-sm);
  }

  .c-dtp__range--lg {
    --_h: var(--inp-h-lg);
    --_px: var(--inp-px-lg);

    font-size: var(--inp-font-lg);
  }

  .c-dtp__range--touch {
    --_h: var(--inp-h-touch);
    --_px: var(--inp-px-lg);
  }

  .c-dtp__range-icon,
  .c-dtp__clear {
    display: flex;
    flex: none;
    align-items: center;
    align-self: stretch;
    justify-content: center;
    min-width: var(--inp-affix-min);
    color: var(--inp-affix-fg);
  }

  .c-dtp__range-icon {
    margin-left: calc(var(--inp-affix-inset) - var(--_px));
  }

  .c-dtp__half {
    flex: 0 1 auto;
    text-overflow: ellipsis;
    align-self: stretch;
    min-width: 0;
    padding: 0;
    margin: 0;
    font: inherit;
    font-variant-numeric: tabular-nums;
    color: inherit;
    background: transparent;
    border: none;
    outline: none;
  }

  .c-dtp__half::placeholder {
    color: var(--inp-placeholder-fg);
    opacity: 1;
  }

  .c-dtp__half:disabled {
    cursor: not-allowed;
  }

  /* The half the next press sets: an accent underline, so the missing end
     shows at a glance. */
  .c-dtp__half--active {
    box-shadow: inset 0 calc(-1 * var(--bw-base)) 0 var(--picker-half-mark);
  }

  .c-dtp__range-sep {
    --icon-size: var(--ico-sm);

    display: grid;
    flex: none;
    place-items: center;
    margin-inline: var(--space-2);
    color: var(--picker-range-sep);
  }

  .c-dtp__clear {
    padding: 0;
    margin-right: calc(var(--inp-affix-inset) - var(--_px));
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
    transition:
      color 120ms,
      transform 120ms;
  }

  .c-dtp__clear--idle {
    visibility: hidden;
  }

  .c-dtp__clear:hover {
    color: var(--inp-affix-fg-hover);
  }

  .c-dtp__clear:active {
    transform: scale(0.88);
  }

  .c-dtp__clear:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* The panel is the select's list frame: the same kind of object hanging
     off the same kind of box. */
  .c-dtp__panel {
    --_cell: var(--picker-cell-w);
    --_row: var(--picker-cell-h);
    --_gap: var(--picker-cell-gap);
    --_nav: var(--picker-nav-size);

    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    box-sizing: border-box;
    width: max-content;
    max-width: calc(100vw - 2 * var(--dropdown-edge));
    /* Kept to the room under or over the field: on a phone it scrolls. */
    overflow: hidden auto;
    overscroll-behavior: contain;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--picker-fg);
    background: var(--dropdown-bg);
    border: var(--dropdown-border);
    border-radius: var(--dropdown-radius);
    box-shadow: var(--dropdown-shadow);
  }

  /* Below the touch minimum on a fine pointer; a finger gets 40 px cells. */
  .c-dtp__panel--touch {
    --_cell: var(--picker-cell-w-touch);
    --_row: var(--picker-cell-h-touch);
    --_gap: var(--space-1);
    --_nav: var(--picker-nav-size-touch);
  }

  @media (pointer: coarse) {
    .c-dtp__panel {
      --_cell: var(--picker-cell-w-touch);
      --_row: var(--picker-cell-h-touch);
      --_gap: var(--space-1);
      --_nav: var(--picker-nav-size-touch);
    }

    .c-dtp__slot {
      padding: var(--picker-slot-pad-touch);
    }
  }

  .c-dtp__head {
    display: flex;
    gap: var(--space-1);
    align-items: center;
    padding: var(--picker-head-pad);
  }

  .c-dtp__nav,
  .c-dtp__title-button,
  .c-dtp__cell,
  .c-dtp__slot {
    padding: 0;
    margin: 0;
    font: inherit;
    color: var(--picker-fg);
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--picker-cell-radius);
    transition:
      background-color 150ms,
      color 150ms;
  }

  .c-dtp__nav {
    --icon-size: var(--ico-sm);
    --icon-stroke: 2;

    display: grid;
    flex: none;
    place-items: center;
    width: var(--_nav);
    height: var(--_nav);
    color: var(--picker-nav-fg);
  }

  span.c-dtp__nav {
    cursor: default;
  }

  /* An arrow with nothing left past it is disabled, not hidden: a control
     that vanishes moves the two beside it. */
  .c-dtp__nav:disabled {
    color: var(--picker-disabled-fg);
    cursor: not-allowed;
  }

  .c-dtp__title {
    display: flex;
    flex: 1;
    justify-content: center;
  }

  .c-dtp__title-button {
    padding: var(--picker-title-pad);
    font-weight: 600;
  }

  button.c-dtp__nav:not(:disabled):hover,
  .c-dtp__title-button:hover,
  .c-dtp__cell:not(.c-dtp__cell--disabled, .c-dtp__cell--selected):hover,
  .c-dtp__slot:not(.c-dtp__slot--disabled, .c-dtp__slot--selected):hover {
    color: var(--picker-cell-fg-hover);
    background: var(--picker-cell-bg-hover);
    outline: var(--picker-cell-outline-hover);
    outline-offset: var(--picker-cell-outline-hover-offset);
  }

  .c-dtp__nav:focus-visible,
  .c-dtp__title-button:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  .c-dtp__body {
    display: flex;
    align-items: stretch;
  }

  .c-dtp__cal {
    padding: 0 var(--space-2) var(--space-2);
  }

  /* A range's two months, a rule between them. */
  .c-dtp__cal + .c-dtp__cal {
    border-left: var(--bw-hair) solid var(--picker-sep);
  }

  .c-dtp__week,
  .c-dtp__grid--days {
    display: grid;
    grid-template-columns: repeat(7, var(--_cell));
    gap: var(--_gap);
  }

  .c-dtp__week > span {
    display: grid;
    place-items: center;
    height: var(--picker-week-h);
    font-size: var(--fs-tiny);
    font-weight: 600;
    color: var(--picker-week-fg);
    text-transform: uppercase;
    letter-spacing: var(--tracking-loose);
  }

  /* Six weeks always: a panel that changes height as you page moves the
     foot under the cursor. */
  .c-dtp__grid--days {
    grid-auto-rows: var(--_row);
  }

  /* Months and years are 3 × 4 in the days' box, so the panel keeps its
     size as the body swaps. */
  .c-dtp__grid--pages {
    display: grid;
    grid-template-rows: repeat(4, 1fr);
    grid-template-columns: repeat(3, 1fr);
    gap: var(--_gap);
    width: calc(var(--_cell) * 7 + var(--_gap) * 6);
    height: calc(var(--_row) * 6 + var(--_gap) * 5);
    margin-top: var(--picker-week-h);
  }

  .c-dtp__cell {
    display: grid;
    place-items: center;
    font-variant-numeric: tabular-nums;
  }

  /* Another month: dimmed, still a day to press. */
  .c-dtp__cell--out {
    color: var(--picker-out-fg);
    opacity: var(--picker-out-opacity);
  }

  /* Today a ring, the pick a fill: a picked today reads as both. */
  .c-dtp__cell--today {
    box-shadow: inset 0 0 0 var(--picker-today-ring);
  }

  .c-dtp__cell--selected,
  .c-dtp__slot--selected {
    font-weight: 600;
    color: var(--picker-selected-fg);
    background: var(--picker-selected-bg);
    opacity: 1;
  }

  .c-dtp__cell--selected.c-dtp__cell--today {
    box-shadow: none;
  }

  /* The days between a range's ends: one band, bridged over the grid's gap
     except at the week's end. */
  .c-dtp__cell--in-range {
    color: var(--picker-range-fg);
    background: var(--picker-range-bg);
    border-radius: 0;
    box-shadow:
      var(--picker-range-mark),
      var(--_gap) 0 0 var(--picker-range-bg);
  }

  .c-dtp__cell--range-start {
    border-radius: var(--picker-cell-radius) 0 0 var(--picker-cell-radius);
    box-shadow: var(--_gap) 0 0 var(--picker-range-bg);
  }

  .c-dtp__cell--range-end {
    border-radius: 0 var(--picker-cell-radius) var(--picker-cell-radius) 0;
  }

  .c-dtp__cell--range-start.c-dtp__cell--range-end {
    border-radius: var(--picker-cell-radius);
    box-shadow: none;
  }

  /* The underline listed first, so the ring does not paint over it. */
  .c-dtp__cell--in-range.c-dtp__cell--today {
    box-shadow:
      var(--picker-range-mark),
      inset 0 0 0 var(--picker-today-ring),
      var(--_gap) 0 0 var(--picker-range-bg);
  }

  .c-dtp__grid--days > .c-dtp__cell--in-range:nth-child(7n) {
    box-shadow: var(--picker-range-mark);
  }

  .c-dtp__grid--days > .c-dtp__cell--range-start:nth-child(7n) {
    box-shadow: none;
  }

  /* While the end is picked, the range to the pointer is a dashed band:
     nothing is set yet. */
  .c-dtp__cell--in-preview {
    border-block: var(--bw-hair) dashed var(--picker-preview-line);
    border-radius: 0;
  }

  .c-dtp__cell--preview-end {
    border: var(--bw-hair) dashed var(--picker-preview-line);
    border-left: 0;
    border-radius: 0 var(--picker-cell-radius) var(--picker-cell-radius) 0;
  }

  /* Unavailable is struck through, not only grey: grey says "another month". */
  .c-dtp__cell--disabled {
    color: var(--picker-disabled-fg);
    text-decoration: line-through;
    text-decoration-thickness: var(--bw-hair);
    cursor: not-allowed;
    background: none;
  }

  .c-dtp__slot--disabled {
    color: var(--picker-disabled-fg);
    cursor: not-allowed;
  }

  /* The keyboard's place: a ring in the accent, which shows on the fill. */
  .c-dtp__cell:focus-visible,
  .c-dtp__slot:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: inset 0 0 0 var(--picker-cursor-ring);
  }

  /* On the fill the accent ring would vanish: a ring of the fill's ink,
     set in from its edge. */
  .c-dtp__cell--selected:focus-visible,
  .c-dtp__slot--selected:focus-visible {
    box-shadow:
      inset 0 0 0 var(--bw-base) var(--picker-selected-bg),
      inset 0 0 0 calc(2 * var(--bw-base)) var(--picker-selected-fg);
  }

  /* Inside a range the cursor keeps the band whole. */
  .c-dtp__cell--in-range:focus-visible {
    box-shadow:
      inset 0 0 0 var(--picker-cursor-ring),
      var(--picker-range-mark),
      var(--_gap) 0 0 var(--picker-range-bg);
  }

  .c-dtp__grid--days > .c-dtp__cell--in-range:nth-child(7n):focus-visible {
    box-shadow:
      inset 0 0 0 var(--picker-cursor-ring),
      var(--picker-range-mark);
  }

  .c-dtp__time {
    display: flex;
    flex-direction: column;
    min-width: var(--picker-time-w);
    border-left: var(--bw-hair) solid var(--picker-sep);
  }

  .c-dtp__panel--time .c-dtp__time {
    min-width: var(--picker-time-w-alone);
    border-left: 0;
  }

  /* A CText eyebrow in the theme's colour. */
  .c-dtp__time-label {
    --text-eyebrow-fg: var(--picker-week-fg);

    padding: var(--picker-time-label-pad);
  }

  .c-dtp__slots {
    display: flex;
    flex-direction: column;
    gap: var(--picker-slot-gap);
    max-height: var(--picker-slots-max-h);
    padding: var(--picker-slots-pad);
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  /* Beside the days the list is as tall as they are. */
  .c-dtp__panel--datetime .c-dtp__slots {
    flex: 1 1 0;
    min-height: 0;
    max-height: none;
  }

  .c-dtp__slot {
    flex: none;
    padding: var(--picker-slot-pad);
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
    text-align: left;
  }

  .c-dtp__panel--touch .c-dtp__slot {
    padding: var(--picker-slot-pad-touch);
  }

  /* A phone (the app's phone layout, at its CLayout's breakpoint) has no
     room for two things side by side: the times run in a row under the
     days; a range shows one month at a time. */
  .c-dtp__panel--narrow.c-dtp__panel--datetime .c-dtp__body,
  .c-dtp__panel--narrow.c-dtp__panel--daterange .c-dtp__body,
  .c-dtp__panel--narrow.c-dtp__panel--datetimerange .c-dtp__body {
    flex-direction: column;
  }

  /* The month keeps its own width, centred, when the times or the foot
     make the panel wider. */
  .c-dtp__panel--narrow .c-dtp__cal {
    align-self: center;
  }

  .c-dtp__panel--narrow .c-dtp__cal + .c-dtp__cal,
  .c-dtp__panel--narrow.c-dtp__panel--datetime .c-dtp__time {
    min-width: 0;
    border-top: var(--bw-hair) solid var(--picker-sep);
    border-left: 0;
  }

  .c-dtp__panel--narrow.c-dtp__panel--datetime .c-dtp__slots {
    flex: none;
    flex-direction: row;
    padding: 0 var(--space-2) var(--space-2);
    overflow-x: auto;
    overflow-y: hidden;
  }

  .c-dtp__foot {
    display: flex;
    box-sizing: border-box;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    justify-content: space-between;
    min-height: var(--picker-foot-min-h);
    padding: var(--space-2);
    border-top: var(--bw-hair) solid var(--picker-sep);
  }

  /* Confirm stays at the right when the foot wraps on a phone. */
  .c-dtp__confirm {
    margin-left: auto;
  }

  .c-dtp__note {
    padding: 0 var(--space-1);
    font-size: var(--d-text-base);
    font-variant-numeric: tabular-nums;
    color: var(--picker-note-fg);
    white-space: nowrap;
  }

  .c-dtp__times {
    display: flex;
    flex-wrap: wrap;
    gap: var(--picker-times-gap);
    align-items: center;
  }

  .c-dtp__times-label {
    padding-left: var(--space-1);
    font-size: var(--d-text-base);
    color: var(--picker-label-fg);
  }

  .c-dtp__time-field {
    flex: none;
  }
</style>
