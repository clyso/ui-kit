<script setup lang="ts">
  import { computed, ref, useAttrs, useSlots } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { controlAttrs } from '../../helpers/attrs';
  import { keepFocusPast } from '../../helpers/focus';
  import { hasContent } from '../../helpers/slots';
  import { STATUS_ICONS } from '../../helpers/statusIcons';
  import { useLocale } from '../../i18n/useLocale';
  import type { IconName } from '../../icons/registry';
  import type { Color } from '../../types/color';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';
  import AlertActions from './AlertActions.vue';

  // The alert takes the attributes (an id, a test id, aria-*); a class and
  // a style go to the block that folds, so a margin folds with it.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to the alert's `<div>`. `class` and
  // `style` go to the wrapper that folds the alert away.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'color' | 'title'
  > {
    /**
     * The type of message. `neutral` states a fact that is not a problem, such
     * as something paused on purpose. `info` gives context the user may ignore.
     * `success` reports a result the user was waiting for. `warning` reports
     * something that works worse than usual or cannot run here. `error` reports
     * something that failed. `primary` is news in the product's own colour that
     * fits none of these, such as a new version or a feature to try. For plain
     * information, use ordinary text instead of an alert.
     */
    color?: Color;

    /**
     * The main line: what happened, in one sentence. Often it is the whole
     * alert.
     */
    title?: string;

    /**
     * The icon before the text, by name. When left out, each `color` has its
     * own icon (a bell for `primary`). `false` shows no icon, for an alert that
     * frames content of its own.
     */
    icon?: IconName | false;

    /**
     * Shows a close button. When it is pressed, the alert folds away and emits
     * `close`. Bind `v-model:show` to show the alert again when there is news.
     */
    closable?: boolean;

    /**
     * The accessible name of the close button, read by screen readers. When
     * left out, the locale's text is used ("Dismiss" in English).
     */
    closeLabel?: string;

    /**
     * Turns the alert into a strip across the whole window, with square corners
     * and no stripe, for news about the whole system ("Maintenance tonight at
     * 22:00"). Put it at the very top of the app, in the `#header` slot of
     * `CLayout`, above the `CHeader`.
     */
    banner?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    color: 'info',
    title: undefined,
    icon: undefined,
    closable: false,
    closeLabel: undefined,
    banner: false,
  });

  const emit = defineEmits<{
    /**
     * Emitted when the close button is pressed, as the alert starts to fold
     * away.
     */
    close: [];
  }>();

  defineSlots<{
    /**
     * The details: why it happened and what happens next, in a sentence or two
     * or a list.
     */
    default?: () => unknown;
    /**
     * The title with markup, such as a name in bold or a link. Use it instead
     * of `title`.
     */
    title?: () => unknown;
    /**
     * Small buttons under the text for what the user can do about it (use
     * `size="sm"` with `soft` and `ghost`). They take the alert's colour unless
     * they set their own `color`. In a `neutral` or `primary` alert they stay
     * neutral.
     */
    actions?: () => unknown;
  }>();

  const locale = useLocale();
  const closeText = computed(
    () => props.closeLabel ?? locale.value.alert.dismiss,
  );

  const ICONS: Record<Color, IconName> = {
    neutral: 'info',
    primary: 'bell',
    ...STATUS_ICONS,
  };

  const shownIcon = computed(() =>
    props.icon === false ? undefined : (props.icon ?? ICONS[props.color]),
  );

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'default' | 'title' | 'actions') =>
    hasContent(slots[name]?.());

  /** Whether the alert is shown. The close button sets it to `false`. */
  const shown = defineModel<boolean>('show', { default: true });

  const attrs = useAttrs();

  // Attributes are not reactive to `computed`: read on every render.
  const outerAttrs = () => ({ class: attrs.class, style: attrs.style });

  // A failure or a risk is announced as it appears; the rest waits its turn.
  const role = computed(() =>
    props.color === 'error' || props.color === 'warning' ? 'alert' : 'status',
  );

  const box = ref<HTMLElement | null>(null);

  // Closed from the keyboard, the focus goes on to the next control, not
  // to the start of the page.
  function close(): void {
    keepFocusPast(box.value);
    shown.value = false;
    emit('close');
  }
</script>

<template>
  <CCollapseTransition
    class="c-alert__fold"
    :show="shown"
    v-bind="outerAttrs()"
  >
    <div
      v-bind="controlAttrs(attrs)"
      ref="box"
      class="c-alert"
      :class="[`c-alert--${color}`, { 'c-alert--banner': banner }]"
      :role="role"
    >
      <CIcon
        v-if="shownIcon"
        class="c-alert__icon"
        :name="shownIcon"
      />

      <div class="c-alert__body">
        <CText
          v-if="title || has('title')"
          class="c-alert__title"
          tag="div"
          strong
        >
          <slot name="title">{{ title }}</slot>
        </CText>

        <div
          v-if="has('default')"
          class="c-alert__text"
        >
          <slot></slot>
        </div>

        <AlertActions
          v-if="has('actions')"
          :color="color"
        >
          <slot name="actions"></slot>
        </AlertActions>
      </div>

      <CButton
        v-if="closable"
        class="c-alert__close"
        variant="ghost"
        size="sm"
        icon="x"
        :label="closeText"
        @click="close"
      />
    </div>
  </CCollapseTransition>
</template>

<style scoped>
  /* The stripe is a straight line drawn inside the box: as a border it
     would bend round the corners. */
  /* In a grid or a flex row, wide content (a code block) scrolls inside
     the alert rather than widening the page. */
  .c-alert__fold {
    min-width: 0;
  }

  .c-alert {
    --icon-size: var(--alert-icon);
    --icon-stroke: 1.5;
    --btn-link-fg: var(--alert-link-fg);

    position: relative;
    display: flex;
    box-sizing: border-box;
    gap: var(--space-3);
    align-items: flex-start;
    min-width: 0;
    padding: var(--d-cell-py) var(--d-cell-px) var(--d-cell-py)
      var(--alert-pad-left);
    overflow: hidden;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.5;
    color: var(--_fg, var(--alert-fg));
    background: var(--_bg);
    border: var(--_border, none);
    border-left-width: var(--alert-border-left-width, 0);
    border-radius: var(--alert-radius);
  }

  .c-alert::before {
    position: absolute;
    inset: 0 auto 0 0;
    width: var(--alert-stripe-width);
    content: '';
    background: var(--_stripe);
  }

  /* Edge to edge of the window: no corners, no stripe, and the even inset
     of the other side. A frame (high contrast) keeps its lines above and
     below, where the strip meets the page. */
  .c-alert--banner {
    padding-left: var(--d-cell-px);
    border-inline-width: 0;
    border-radius: 0;
  }

  .c-alert--banner::before {
    display: none;
  }

  .c-alert__icon {
    flex: none;
    margin-top: var(--alert-icon-nudge);
    color: var(--_icon);
  }

  .c-alert__body {
    flex: 1;
    min-width: 0;
    text-wrap: pretty;
  }

  /* CText bold, in the tone's title colour or the alert's own. */
  .c-alert__title {
    --text-fg: var(--_title, currentColor);
  }

  .c-alert__title + .c-alert__text {
    margin-top: var(--alert-text-gap);
  }

  .c-alert__text :deep(:is(p, ul, ol)) {
    margin: 0;
  }

  .c-alert__text :deep(:is(ul, ol)) {
    padding-left: var(--alert-list-indent);
  }

  .c-alert__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  .c-alert__close {
    flex: none;
    margin: calc(-1 * var(--space-1)) var(--alert-close-overhang)
      calc(-1 * var(--space-1)) auto;
  }

  .c-alert--neutral {
    --_bg: var(--alert-neutral-bg);
    --_stripe: var(--alert-neutral-stripe);
    --_icon: var(--alert-neutral-icon);
    --_border: var(--alert-neutral-border);
    --_title: var(--alert-neutral-title);
  }

  .c-alert--primary {
    --_bg: var(--alert-primary-bg);
    --_stripe: var(--alert-primary-stripe);
    --_icon: var(--alert-primary-icon);
    --_border: var(--alert-primary-border);
    --_title: var(--alert-primary-title);
  }

  .c-alert--info {
    --_bg: var(--alert-info-bg);
    --_stripe: var(--alert-info-stripe);
    --_icon: var(--alert-info-icon);
    --_border: var(--alert-info-border);
    --_title: var(--alert-info-title);
  }

  .c-alert--success {
    --_bg: var(--alert-success-bg);
    --_stripe: var(--alert-success-stripe);
    --_icon: var(--alert-success-icon);
    --_border: var(--alert-success-border);
    --_title: var(--alert-success-title);
  }

  .c-alert--warning {
    --_bg: var(--alert-warning-bg);
    --_stripe: var(--alert-warning-stripe);
    --_icon: var(--alert-warning-icon);
    --_border: var(--alert-warning-border);
    --_title: var(--alert-warning-title);
  }

  .c-alert--error {
    --_bg: var(--alert-error-bg);
    --_stripe: var(--alert-error-stripe);
    --_icon: var(--alert-error-icon);
    --_border: var(--alert-error-border);
    --_title: var(--alert-error-title);
  }
</style>
