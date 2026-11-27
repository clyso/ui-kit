<script setup lang="ts">
  import { computed, ref, useAttrs, useSlots } from 'vue';
  import { controlAttrs } from '../../helpers/attrs';
  import { keepFocusPast } from '../../helpers/focus';
  import { hasContent } from '../../helpers/slots';
  import { STATUS_ICONS } from '../../helpers/statusIcons';
  import type { IconName } from '../../icons/registry';
  import type { Color } from '../../types/color';
  import CButton from '../CButton/CButton.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';

  // The alert takes the attributes (an id, a test id, aria-*); a class and
  // a style go to the block that folds, so a margin folds with it.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /**
     * `neutral` states a fact that is no problem: something paused on
     * purpose. `info` is context the user may ignore, `success` a result
     * they waited for, `warning` something degraded or that can't run here,
     * `error` something that failed. `primary` is news in the product's
     * own colour that is none of these: a new version, a feature to try.
     * Plain information is grey text, not an alert: when every hint is a
     * box, the boxes stop being read.
     */
    color?: Color;

    /** What happened, in one line. Often the whole alert. */
    title?: string;

    /**
     * The icon before the text, by name. Left out, the type's own (a bell
     * for `primary`); `false` shows none, where the alert is a frame for
     * content of its own.
     */
    icon?: IconName | false;

    /**
     * A close button: the alert folds away and `close` is emitted. Bind
     * `v-model:show` to bring it back when there is news.
     */
    closable?: boolean;

    /** Accessible name of the close button. */
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    color: 'info',
    title: undefined,
    icon: undefined,
    closable: false,
    closeLabel: 'Dismiss',
  });

  const emit = defineEmits<{
    /** The close button was pressed; the alert has started to fold away. */
    close: [];
  }>();

  defineSlots<{
    /** Why, and what happens next: a sentence or two, or a list. */
    default?: () => unknown;
    /** The title with markup of its own: a name in bold, a link. */
    title?: () => unknown;
    /** Small buttons under the text: what to do about it (`sm`, `tertiary` and `ghost`). */
    actions?: () => unknown;
  }>();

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

  /** Shown or folded away. The close button sets it to `false`. */
  const shown = defineModel<boolean>('show', { default: true });

  const attrs = useAttrs();

  // Attributes are not reactive to `computed`: read on every render.
  const outerAttrs = () => ({ class: attrs.class, style: attrs.style });

  function innerAttrs(): Record<string, unknown> {
    const { class: _class, style: _style, ...rest } = attrs;

    return rest;
  }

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
      :class="`c-alert--${color}`"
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

        <div
          v-if="has('actions')"
          class="c-alert__actions"
        >
          <slot name="actions"></slot>
        </div>
      </div>

      <CButton
        v-if="closable"
        class="c-alert__close"
        variant="ghost"
        size="sm"
        icon="x"
        :label="closeLabel"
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
    --icon-size: 18px;
    --icon-stroke: 1.5;

    position: relative;
    display: flex;
    box-sizing: border-box;
    gap: 12px;
    align-items: flex-start;
    min-width: 0;
    padding: var(--d-cell-py) var(--d-cell-px) var(--d-cell-py) 17px;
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

  .c-alert__icon {
    flex: none;
    margin-top: 1px;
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
    margin-top: 2px;
  }

  .c-alert__text :deep(:is(p, ul, ol)) {
    margin: 0;
  }

  .c-alert__text :deep(:is(ul, ol)) {
    padding-left: 18px;
  }

  .c-alert__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  .c-alert__close {
    flex: none;
    margin: -4px -6px -4px auto;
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
