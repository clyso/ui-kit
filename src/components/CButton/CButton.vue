<script setup lang="ts">
  import {
    computed,
    inject,
    resolveComponent,
    useAttrs,
    useSlots,
    warn,
  } from 'vue';
  import type { FunctionalComponent, VNode } from 'vue';
  import { useFormState } from '../../composables/useFormState';
  import { firstNode, hasContent } from '../../helpers/slots';
  import type { IconName } from '../../icons/registry';
  import type {
    ButtonColor,
    ButtonSize,
    ButtonVariant,
  } from '../../types/button';
  import type { RouteTo } from '../../types/route';
  import {
    BUTTON_SIZE_INJECTION_KEY,
    useButtonSize,
  } from '../../composables/useButtonSize';
  import CIcon from '../CIcon/CIcon.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';

  // Attributes go to the button or link itself, not to the RouterLink
  // around it.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /**
     * How it looks. `outline` is the default: most buttons on a screen are
     * not the main action. `solid` is the main action, one per visible
     * region; with `color="error"` it is the final "delete it forever" step,
     * at most one in view. `soft` is a soft fill with no edge: less than
     * `outline`, still a button and not a link (Copy beside a value, a
     * toolbar's commands). `ghost` is for dense rows and toolbars. `link` is
     * a quiet action beside other content ("Show details", "View all"),
     * inline and with no padding: an `<a>` with `href` or `to`, a `<button>`
     * without.
     */
    variant?: ButtonVariant;

    /**
     * What it means: `neutral` (the default; `primary` for `solid`),
     * `primary` for a `link` in a sentence in the link colour, `error` for a
     * destructive one (`solid` the final step, `outline` a quiet "Remove").
     * The design system draws these pairs only; any other is drawn in the
     * variant's own colour, with a warning in development.
     */
    color?: ButtonColor;

    /**
     * `md` follows the ambient density. `xs` (26) is for table rows only, `sm`
     * (30) and `lg` (44) are fixed heights. `sm` and `md` are below the 44px
     * touch target: where a finger is the input, use `touch`. Left out, a
     * button takes the size its place gives (a result's actions), or `md`.
     */
    size?: ButtonSize;

    /** Blocks interaction and dims the button. `click` is not emitted. */
    disabled?: boolean;

    /**
     * Work started by this button is running. The label stays, a spinner
     * takes the icon's place, `aria-busy` is set and `click` is not emitted.
     * The button is not dimmed: it is busy, not unavailable.
     */
    loading?: boolean;

    /**
     * Leading icon by name. For artwork outside the icon set, use the `icon`
     * slot instead; the slot wins when both are given.
     */
    icon?: IconName;

    /** Fills the width of its container: form footers, drawers, narrow columns. */
    block?: boolean;

    /**
     * Accessible name, and the tooltip, of a button with no text. Required
     * then: an icon alone tells a screen reader nothing. A button is icon-only
     * when its default slot is empty.
     */
    label?: string;

    /**
     * The native `type`. Means what it means in HTML. A `submit` button in a
     * read-only `CForm` is disabled: the form sends nothing.
     */
    type?: 'button' | 'submit' | 'reset';

    /**
     * Navigation drawn as a button: rendered as vue-router's `RouterLink`, so
     * it opens in a new tab on cmd/middle click and its address can be copied.
     * Needs the router installed. Disabled, it is a plain disabled button.
     */
    to?: RouteTo;

    /** Like `to`, for an address outside the app: a plain `<a>`. */
    href?: string;

    /**
     * A toggle that shows and hides something under it ("Show details"):
     * a chevron after the label points `down` while it is closed and turns
     * `up` while it is open, and `aria-expanded` follows. Pair it with the
     * `aria-controls` of what it opens.
     */
    disclosure?: 'down' | 'up';
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'outline',
    color: undefined,
    size: undefined,
    disabled: false,
    loading: false,
    icon: undefined,
    block: false,
    label: undefined,
    type: 'button',
    to: undefined,
    href: undefined,
    disclosure: undefined,
  });

  // Its own size, or the one its place gives.
  const shownSize = useButtonSize(() => props.size);

  // The pairs of variant and colour the design system draws, each by the
  // class (its role's name in the design system) that draws it.
  const DRAWN: Partial<Record<`${ButtonVariant}:${ButtonColor}`, string>> = {
    'solid:primary': 'primary',
    'solid:error': 'danger',
    'outline:neutral': 'secondary',
    'outline:error': 'danger-outline',
    'soft:neutral': 'tertiary',
    'ghost:neutral': 'ghost',
    'link:neutral': 'link',
    'link:primary': 'link-accent',
  };

  const ownColor = (variant: ButtonVariant): ButtonColor =>
    variant === 'solid' ? 'primary' : 'neutral';

  const shownColor = computed(() => props.color ?? ownColor(props.variant));

  const look = computed(() => {
    const drawn = DRAWN[`${props.variant}:${shownColor.value}`];

    if (drawn) {
      return drawn;
    }

    warn(
      `CButton: variant="${props.variant}" with color="${shownColor.value}" is not drawn by the design system; it is drawn in the variant's own colour.`,
    );

    return DRAWN[`${props.variant}:${ownColor(props.variant)}`]!;
  });

  const isLink = computed(() => props.variant === 'link');

  // A link with no size of its own, and none from its place, is a link in a
  // line of text: it takes the text's size.
  const placeSize = inject(BUTTON_SIZE_INJECTION_KEY, undefined);
  const inText = computed(
    () => isLink.value && props.size === undefined && !placeSize,
  );

  const emit = defineEmits<{
    /** The button was pressed. Not emitted while `disabled` or `loading`. */
    click: [event: MouseEvent];
  }>();

  defineSlots<{
    /** The label. Leave it empty for an icon-only button, and give `label`. */
    default?: () => VNode[];
    /** Leading icon, drawn as it comes and sized to the button. Decorative: hidden from assistive technology. */
    icon?: () => VNode[];
  }>();

  const slots = useSlots();
  const attrs = useAttrs();

  // Slots are not reactive, so these are read on every render, not cached.
  const iconOnly = (): boolean => !hasContent(slots.default?.());
  const hasIconSlot = (): boolean => hasContent(slots.icon?.());

  const isRouterLink = computed(
    () => props.to !== undefined && !props.disabled,
  );
  const isAnchor = computed(
    () => !isRouterLink.value && props.href !== undefined && !props.disabled,
  );

  const tag = computed(() =>
    isRouterLink.value || isAnchor.value ? 'a' : 'button',
  );

  // Takes RouterLink's place where it does not wrap the element: the slot
  // gets no address from it and nothing to navigate with.
  const NoRouterLink: FunctionalComponent = (_, { slots: linkSlots }) =>
    firstNode(linkSlots.default?.({}));

  const routerLink = computed(() => {
    if (!isRouterLink.value) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved === 'string') {
      warn('CButton: `to` needs vue-router installed; drawn as a plain link.');

      return null;
    }

    return resolved;
  });

  const plainHref = computed(() => {
    if (isAnchor.value) {
      return props.href;
    }

    return isRouterLink.value && typeof props.to === 'string'
      ? props.to
      : undefined;
  });

  // A submit button in a read-only form would send nothing: it is off.
  const { isReadonly: inReadonlyForm } = useFormState(() => ({}));
  const sendsNothing = computed(
    () => props.type === 'submit' && inReadonlyForm.value,
  );

  const buttonAttrs = computed(() =>
    tag.value === 'button'
      ? {
          type: props.type,
          disabled: props.disabled || sendsNothing.value || undefined,
        }
      : {},
  );

  const isDestructive = computed(() => shownColor.value === 'error');

  function onClick(
    event: MouseEvent,
    navigate?: (event: MouseEvent) => unknown,
  ): void {
    if (props.disabled || props.loading || sendsNothing.value) {
      event.preventDefault();

      return;
    }

    emit('click', event);
    void navigate?.(event);
  }

  let warnedUnnamed = false;

  /** The accessible name an icon-only button takes from `label`. */
  function iconOnlyName(): string | undefined {
    if (!iconOnly()) {
      return undefined;
    }

    if (!props.label && !attrs['aria-label'] && !warnedUnnamed) {
      warnedUnnamed = true;
      warn(
        'CButton: an icon-only button needs `label`: the icon alone names nothing.',
      );
    }

    return props.label;
  }
</script>

<template>
  <component
    :is="routerLink ?? NoRouterLink"
    v-slot="{ href, navigate, isExactActive }"
    v-bind="routerLink ? { to, custom: true } : {}"
  >
    <component
      :is="tag"
      v-bind="{ ...$attrs, ...buttonAttrs }"
      class="c-button"
      :class="[
        `c-button--${look}`,
        `c-button--${shownSize}`,
        {
          'c-button--block': block,
          'c-button--icon-only': iconOnly(),
          'c-button--loading': loading,
          'c-button--disclosure': disclosure,
          'c-button--in-text': inText,
        },
      ]"
      :href="href ?? plainHref"
      :aria-current="isExactActive ? 'page' : $attrs['aria-current']"
      :aria-disabled="loading || $attrs['aria-disabled']"
      :aria-busy="loading || $attrs['aria-busy']"
      :aria-expanded="
        disclosure ? disclosure === 'up' : $attrs['aria-expanded']
      "
      :aria-label="iconOnlyName() ?? $attrs['aria-label']"
      :title="iconOnlyName() ?? $attrs['title']"
      @click="onClick($event, navigate)"
    >
      <span
        v-if="loading"
        class="c-button__icon"
      >
        <span class="c-button__spinner"><CSpinner size="inherit" /></span>
      </span>

      <span
        v-else-if="hasIconSlot()"
        class="c-button__icon"
        aria-hidden="true"
      >
        <slot name="icon"></slot>
      </span>

      <span
        v-else-if="icon"
        class="c-button__icon"
      >
        <CIcon :name="icon" />
      </span>

      <span
        v-else-if="isDestructive"
        class="c-button__icon c-button__marker"
      >
        <CIcon name="x" />
      </span>

      <slot v-if="!iconOnly()"></slot>

      <!-- A disclosure's chevron, after the label: it turns as it opens. -->
      <span
        v-if="disclosure && !iconOnly()"
        class="c-button__icon c-button__disclosure"
        :class="{ 'c-button__disclosure--up': disclosure === 'up' }"
        aria-hidden="true"
      >
        <CIcon name="chevron-down" />
      </span>
    </component>
  </component>
</template>

<style scoped>
  .c-button {
    --_h: var(--d-input-h);
    --_pad: var(--btn-pad-md);
    --_icon: var(--btn-icon-md);
    --_spinner: var(--btn-spinner-md);

    position: relative;
    /* The overlay below sits over the fill and under the label. */
    isolation: isolate;
    display: inline-flex;
    box-sizing: border-box;
    flex: none;
    gap: var(--btn-gap);
    align-items: center;
    justify-content: center;
    height: var(--_h);
    padding: 0 var(--_pad);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    font-weight: 400;
    line-height: 1;
    color: var(--_fg);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    background-color: var(--_bg);
    border: var(--btn-border-width) solid var(--_border);
    border-radius: var(--btn-radius);
    transition:
      background-color var(--dur-slow) var(--ease-out-soft),
      border-color var(--dur-slow) var(--ease-out-soft),
      color var(--dur-slow) var(--ease-out-soft),
      box-shadow var(--dur-slow) var(--ease-out-soft);
  }

  /* The hover and press tint: a layer of its own, not a gradient, so it
     fades in and out like the rest (a gradient cannot be animated). */
  .c-button::after {
    position: absolute;
    inset: calc(-1 * var(--btn-border-width));
    z-index: -1;
    pointer-events: none;
    content: '';
    background-color: transparent;
    border-radius: inherit;
    transition: background-color var(--dur-slow) var(--ease-out-soft);
  }

  .c-button:hover {
    color: var(--_fg-hover);
    background-color: var(--_bg-hover);
    border-color: var(--_border-hover);
    outline: var(--_outline-hover);
    outline-offset: 1px;
  }

  .c-button:hover::after {
    background-color: var(--_overlay-hover);
  }

  .c-button:active {
    color: var(--_fg-active);
    background-color: var(--_bg-active);
    border-color: var(--_border-active);
    outline: none;
  }

  .c-button:active::after {
    background-color: var(--_overlay-active);
  }

  .c-button:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-button:disabled {
    cursor: not-allowed;
    box-shadow: none;
    opacity: var(--btn-disabled-opacity);
  }

  .c-button:disabled,
  .c-button--loading {
    pointer-events: none;
  }

  .c-button--loading {
    cursor: progress;
  }

  /* ── Variants. A state the theme does not restate keeps the resting value. ── */

  .c-button--primary {
    --_fg: var(--btn-primary-fg);
    --_bg: var(--btn-primary-bg);
    --_border: var(--btn-primary-border, transparent);
    --_fg-hover: var(--btn-primary-fg-hover, var(--_fg));
    --_bg-hover: var(--btn-primary-bg-hover, var(--_bg));
    --_border-hover: var(--btn-primary-border-hover, var(--_border));
    --_overlay-hover: var(--btn-primary-overlay-hover, transparent);
    --_fg-active: var(--btn-primary-fg-active, var(--_fg));
    --_bg-active: var(--btn-primary-bg-active, var(--_bg));
    --_border-active: var(--btn-primary-border-active, var(--_border));
    --_overlay-active: var(--btn-primary-overlay-active, transparent);
  }

  .c-button--secondary {
    --_fg: var(--btn-secondary-fg);
    --_bg: transparent;
    --_border: var(--btn-secondary-border);
    --_fg-hover: var(--btn-secondary-fg-hover, var(--_fg));
    --_bg-hover: var(--_bg);
    --_border-hover: var(--btn-secondary-border-hover, var(--_border));
    --_overlay-hover: transparent;
    --_fg-active: var(--btn-secondary-fg-active, var(--_fg));
    --_bg-active: var(--btn-secondary-bg-active, var(--_bg));
    --_border-active: var(--btn-secondary-border-active, var(--_border));
    --_overlay-active: var(--btn-secondary-overlay-active, transparent);
  }

  .c-button--tertiary {
    --_fg: var(--btn-tertiary-fg);
    --_bg: var(--btn-tertiary-bg);
    --_border: var(--btn-tertiary-border, transparent);
    --_fg-hover: var(--btn-tertiary-fg-hover, var(--_fg));
    --_bg-hover: var(--btn-tertiary-bg-hover, var(--_bg));
    --_border-hover: var(--btn-tertiary-border-hover, var(--_border));
    --_overlay-hover: var(--btn-tertiary-overlay-hover, transparent);
    --_fg-active: var(--btn-tertiary-fg-active, var(--_fg));
    --_bg-active: var(--btn-tertiary-bg-active, var(--_bg));
    --_border-active: var(--btn-tertiary-border-active, var(--_border));
    --_overlay-active: var(--btn-tertiary-overlay-active, transparent);
  }

  .c-button--ghost {
    --_fg: var(--btn-ghost-fg);
    --_bg: transparent;
    --_border: transparent;
    --_fg-hover: var(--btn-ghost-fg-hover, var(--_fg));
    --_bg-hover: var(--btn-ghost-bg-hover, var(--_bg));
    --_border-hover: transparent;
    --_overlay-hover: transparent;
    --_outline-hover: var(--btn-ghost-outline-hover, none);
    --_fg-active: var(--btn-ghost-fg-active, var(--_fg));
    --_bg-active: var(--btn-ghost-bg-active, var(--_bg));
    --_border-active: transparent;
    --_overlay-active: var(--btn-ghost-overlay-active, transparent);
  }

  .c-button--link,
  .c-button--link-accent {
    --_fg: var(--btn-link-fg);
    --_bg: transparent;
    --_border: transparent;
    --_fg-hover: var(--btn-link-fg-hover, var(--_fg));
    --_bg-hover: transparent;
    --_border-hover: transparent;
    --_overlay-hover: transparent;
    --_fg-active: var(--btn-link-fg-active, var(--_fg));
    --_bg-active: transparent;
    --_border-active: transparent;
    --_overlay-active: transparent;
  }

  /* A link in a sentence: the link colour of the design system. */
  .c-button--link-accent {
    --_fg: var(--btn-link-accent-fg);
    --_fg-hover: var(--btn-link-accent-fg-hover);
    --_fg-active: var(--btn-link-accent-fg-active);
  }

  .c-button--danger {
    --_fg: var(--btn-danger-fg);
    --_bg: var(--btn-danger-bg);
    --_border: var(--btn-danger-border, transparent);
    --_fg-hover: var(--btn-danger-fg-hover, var(--_fg));
    --_bg-hover: var(--btn-danger-bg-hover, var(--_bg));
    --_border-hover: var(--btn-danger-border-hover, var(--_border));
    --_overlay-hover: var(--btn-danger-overlay-hover, transparent);
    --_fg-active: var(--btn-danger-fg-active, var(--_fg));
    --_bg-active: var(--btn-danger-bg-active, var(--_bg));
    --_border-active: var(--btn-danger-border-active, var(--_border));
    --_overlay-active: var(--btn-danger-overlay-active, transparent);
  }

  .c-button--danger-outline {
    --_fg: var(--btn-danger-outline-fg);
    --_bg: transparent;
    --_border: var(--btn-danger-outline-border);
    --_fg-hover: var(--btn-danger-outline-fg-hover, var(--_fg));
    --_bg-hover: var(--btn-danger-outline-bg-hover, var(--_bg));
    --_border-hover: var(--_border);
    --_overlay-hover: transparent;
    --_fg-active: var(--btn-danger-outline-fg-active, var(--_fg));
    --_bg-active: var(--btn-danger-outline-bg-active, var(--_bg));
    --_border-active: var(--_border);
    --_overlay-active: transparent;
  }

  /* ── Sizes ── */

  .c-button--xs {
    --_h: var(--btn-h-xs);
    --_pad: var(--btn-pad-xs);
    --_icon: var(--btn-icon-xs);
    --_spinner: var(--btn-spinner-xs);

    gap: var(--btn-gap-xs);
    font-size: var(--btn-font-xs);
  }

  .c-button--sm {
    --_h: var(--btn-h-sm);
    --_pad: var(--btn-pad-sm);
    --_icon: var(--btn-icon-sm);
    --_spinner: var(--btn-spinner-sm);

    font-size: var(--btn-font-sm);
  }

  .c-button--lg {
    --_h: var(--btn-h-lg);
    --_pad: var(--btn-pad-lg);
    --_icon: var(--btn-icon-lg);
    --_spinner: var(--btn-spinner-lg);

    font-size: var(--btn-font-lg);
  }

  .c-button--touch {
    --_h: var(--btn-h-touch);
    --_pad: var(--btn-pad-touch);
    --_icon: var(--btn-icon-touch);
    --_spinner: var(--btn-spinner-touch);

    height: auto;
    min-height: var(--_h);
  }

  .c-button--icon-only {
    width: var(--_h);
    min-width: var(--_h);
    padding: 0;
  }

  .c-button--block {
    display: flex;
    width: 100%;
  }

  /* ── Icon box: the slot's icon, the spinner or the danger cross ── */

  .c-button--disclosure {
    gap: var(--btn-disclosure-gap);
  }

  /* Two classes: over `.c-button__icon`'s size and stroke. */
  .c-button__icon.c-button__disclosure {
    --_icon: var(--btn-disclosure-icon);
    --icon-stroke: var(--btn-disclosure-stroke);

    transition: transform var(--dur-slow) var(--ease-out-soft);
  }

  .c-button__disclosure--up {
    transform: rotate(180deg);
  }

  @media (prefers-reduced-motion: reduce) {
    .c-button__disclosure {
      transition: none;
    }
  }

  .c-button__icon {
    --icon-size: var(--_icon);
    --icon-stroke: var(--btn-icon-stroke);

    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--_icon);
    height: var(--_icon);
    font-size: var(--_icon);
  }

  /* Only sized to the icon's place: an icon in the slot is drawn as it
     comes, outline or solid. */
  .c-button__icon :slotted(svg) {
    width: 100%;
    height: 100%;
  }

  /* The spinner is smaller than an icon: a full ring reads larger than a
     glyph of the same box. It keeps the icon's place, so nothing moves. */
  .c-button__spinner {
    display: inline-flex;
    font-size: var(--_spinner);
  }

  /* A link is inline: no padding and no fixed height, so it sits in a
     line of text. Its size, colours and states are as before. */
  .c-button.c-button--link,
  .c-button.c-button--link-accent {
    height: auto;
    padding: 0;
    vertical-align: baseline;
  }

  .c-button.c-button--in-text {
    font-size: inherit;
    line-height: inherit;
  }

  .c-button__marker {
    display: var(--btn-danger-marker-display);
  }

  @media (forced-colors: active) {
    .c-button:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
</style>
