<script setup lang="ts">
  import {
    cloneVNode,
    computed,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    ref,
    useId,
    useAttrs,
    useSlots,
    watch,
  } from 'vue';
  import type { HTMLAttributes, VNode } from 'vue';
  import type { PopoverPlacement } from '../../types/popover';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useEscapeToDismiss } from '../../composables/useEscapeToDismiss';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import { firstNode, hasContent } from '../../helpers/slots';
  import { FOCUSABLE_INSIDE, NATIVE_CONTROL, WARM_MS, warm } from './warm';

  // No box of its own: the trigger sits in the page as it would without a
  // tooltip, and attributes (a popover's ARIA and click round the tooltip)
  // go on to it.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to the trigger, the element in the
  // default slot.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The text of the tooltip: one short line of plain text. Never put
     * something the user needs only here.
     */
    content?: string;

    /**
     * Where the tooltip appears: a side of the trigger and, along it, the
     * start, the middle or the end (`top-start`, `right-end`…). The default is
     * above the middle. It flips to the other side when there is no room.
     */
    placement?: PopoverPlacement;

    /**
     * How many milliseconds the pointer must rest on the trigger before the
     * tooltip shows. Keyboard focus shows it at once.
     */
    showDelay?: number;

    /**
     * Stops the tooltip from showing. Use it, for example, for a tooltip that
     * explains why a button is disabled, while the button is enabled.
     */
    disabled?: boolean;

    /**
     * Whether the tooltip is shown, for an app that keeps this state itself.
     * Bind it with `v-model:show`; the pointer and the focus still open and
     * close the tooltip through it. Set it, for example, to show a result for a
     * moment after a click ("Copied"). When left out, the tooltip keeps its own
     * state.
     */
    show?: boolean;

    /**
     * Gives a trigger that takes no focus (such as text) a tab stop, so
     * keyboard users can reach the tooltip. Turn it off when the keyboard has
     * another way to the same information, such as a select's hidden values,
     * which are ticked in its list.
     */
    keyboard?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    content: undefined,
    placement: 'top',
    showDelay: 400,
    disabled: false,
    keyboard: true,
    show: undefined,
  });

  const emit = defineEmits<{
    /**
     * Emitted for `v-model:show` when the pointer or the focus opens or closes
     * the tooltip.
     */
    'update:show': [shown: boolean];
  }>();

  defineSlots<{
    /**
     * The trigger: one element. An element that takes no focus (text) gets a
     * tab stop, so keyboard users can reach the tooltip too. A disabled button
     * does not react to the pointer either: wrap it in a `<span>`, which then
     * gets the tab stop.
     */
    default?: () => unknown;
    /**
     * The content with markup, such as a value in bold or a short list. Use it
     * instead of `content`.
     */
    content?: () => unknown;
  }>();

  const slots = useSlots();
  const attrs = useAttrs();

  // The trigger is drawn straight into this component's render, not through
  // a component of its own: one with no props would never be patched, and a
  // slot that changes its text (a list item replaced) would keep the old.
  const trigger = (): VNode | null => {
    const node = firstNode(slots.default?.());

    // The trigger's own id wins over one handed down: a label or a test
    // points at it.
    return node
      ? cloneVNode(
          node,
          { ...attrs, id: (node.props?.id as string | undefined) ?? attrs.id },
          true,
        )
      : null;
  };
  const instance = getCurrentInstance();

  const anchor = ref<HTMLElement | null>(null);
  const floating = ref<HTMLElement | null>(null);
  const arrow = ref<HTMLElement | null>(null);
  // Opened by the pointer or the focus. Bound, `show` decides; the pointer
  // and the focus then ask for a change through `update:show`.
  const active = ref(false);
  const open = computed(() =>
    props.show === undefined ? active.value : props.show && canShow(),
  );

  watch(
    () => props.show,
    (shown) => {
      if (shown !== undefined) {
        active.value = shown;
      }
    },
  );
  const overlayTarget = useOverlayTarget();
  const tipId = useId();

  let timer: ReturnType<typeof setTimeout> | undefined;

  const {
    placement: placed,
    arrowOffset,
    update: place,
  } = useFloatingPosition(anchor, floating, open, {
    placement: () => props.placement,
    gap: 10,
    arrow,
    realign: () => true,
    hideDetached: true,
  });

  // A text that changes while open (a slider's value under the pointer,
  // "Copied") may come with an anchor that moved: placed again at once.
  watch(
    () => props.content,
    () => {
      if (open.value) {
        void nextTick(place);
      }
    },
  );

  const side = computed(() => placed.value.split('-')[0]);

  const arrowStyle = computed(() => ({
    left: arrowOffset.value.x === undefined ? '' : `${arrowOffset.value.x}px`,
    top: arrowOffset.value.y === undefined ? '' : `${arrowOffset.value.y}px`,
  }));

  // The trigger is the slot's first element, found after the fragment's
  // start: the slot is drawn as it is, with no wrapper.
  function findTrigger(): HTMLElement | null {
    const end = instance?.subTree.anchor as Node | null;
    let node = (instance?.subTree.el as Node | null)?.nextSibling ?? null;

    while (node && node !== end && node.nodeType !== Node.ELEMENT_NODE) {
      node = node.nextSibling;
    }

    return node && node !== end ? (node as HTMLElement) : null;
  }

  function canShow(): boolean {
    return (
      !props.disabled && (!!props.content || hasContent(slots.content?.()))
    );
  }

  function show(): void {
    clearTimeout(timer);
    active.value = canShow();

    if (active.value) {
      emit('update:show', true);
    }
  }

  function onEnter(): void {
    if (!canShow()) {
      return;
    }

    clearTimeout(timer);

    if (Date.now() - warm.closedAt < WARM_MS) {
      show();
    } else {
      timer = setTimeout(show, props.showDelay);
    }
  }

  // A click focuses a button too; only focus from the keyboard shows the tip.
  function onFocus(event: FocusEvent): void {
    if ((event.target as Element).matches(':focus-visible')) {
      show();
    }
  }

  function hide(): void {
    clearTimeout(timer);

    if (active.value) {
      active.value = false;
      warm.closedAt = Date.now();
      emit('update:show', false);
    }
  }

  // A short grace lets the pointer move onto the bubble, so it can be read
  // under a magnifier; leaving the bubble hides it.
  function leave(): void {
    clearTimeout(timer);
    timer = setTimeout(hide, 120);
  }

  // Esc anywhere hides the tip, the innermost layer: a dialog under it
  // stays; a list of the trigger's own, open, gets its Esc too.
  useEscapeToDismiss({
    isOpen: () => open.value,
    floating: () => floating.value,
    dismiss: hide,
  });

  const LISTENERS = [
    ['mouseenter', onEnter],
    ['mouseleave', leave],
    ['focusin', onFocus],
    ['focusout', hide],
  ] as const;

  let ownTabStop = false;
  // A `title` on the trigger would show the browser's tooltip over this one.
  let ownTitle: string | null = null;

  function release(element: HTMLElement): void {
    LISTENERS.forEach(([name, listener]) =>
      element.removeEventListener(name, listener as EventListener),
    );

    if (ownTabStop) {
      element.removeAttribute('tabindex');
      element.classList.remove('c-tooltip-trigger');
    }

    if (ownTitle !== null) {
      element.setAttribute('title', ownTitle);
      ownTitle = null;
    }
  }

  // A trigger that takes no focus gets a tab stop; asked again on every
  // update, since what is in the slot may have changed. A native control
  // never gets one: disabled, it cannot take the focus anyway (wrap it in
  // a `<span>`).
  function placeTabStop(element: HTMLElement): void {
    // A kit field is a box round its input: the input inside takes the
    // focus, the box needs no stop of its own.
    const focusable =
      element.matches(NATIVE_CONTROL) ||
      (!ownTabStop && element.hasAttribute('tabindex')) ||
      element.querySelector(FOCUSABLE_INSIDE) !== null;
    // A disabled tooltip has nothing to show: no stop of its own either.
    const wanted = props.keyboard && !props.disabled && !focusable;

    // Set again on every update: a re-render of the trigger may drop them.
    if (wanted) {
      element.setAttribute('tabindex', '0');
      element.classList.add('c-tooltip-trigger');
    } else if (!wanted && ownTabStop) {
      element.removeAttribute('tabindex');
      element.classList.remove('c-tooltip-trigger');
    }

    ownTabStop = wanted;
  }

  // The pointer reached the bubble: it stays.
  function stay(): void {
    clearTimeout(timer);
  }

  function bind(): void {
    const element = findTrigger();

    if (element && element === anchor.value) {
      placeTabStop(element);

      if (element.hasAttribute('title')) {
        ownTitle = element.getAttribute('title');
        element.removeAttribute('title');
      }

      return;
    }

    if (anchor.value) {
      release(anchor.value);
    }

    anchor.value = element;

    if (!element) {
      return;
    }

    LISTENERS.forEach(([name, listener]) =>
      element.addEventListener(name, listener as EventListener),
    );

    ownTabStop = false;
    placeTabStop(element);
    ownTitle = element.getAttribute('title');
    element.removeAttribute('title');
  }

  onMounted(bind);
  onUpdated(bind);

  // The tip is added to what already describes the trigger (a field's
  // error), and only it is taken off again.
  function describedBy(add: boolean): void {
    const element = anchor.value;

    if (!element) {
      return;
    }

    const ids = (element.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((id) => id !== '' && id !== tipId);

    if (add) {
      ids.push(tipId);
    }

    if (ids.length > 0) {
      element.setAttribute('aria-describedby', ids.join(' '));
    } else {
      element.removeAttribute('aria-describedby');
    }
  }

  watch(open, describedBy);

  watch(
    () => props.disabled,
    (disabled) => disabled && hide(),
  );

  onBeforeUnmount(() => {
    clearTimeout(timer);

    if (anchor.value) {
      release(anchor.value);
    }
  });
</script>

<template>
  <component :is="trigger()" />

  <Teleport
    :to="overlayTarget"
    defer
  >
    <div
      v-if="open"
      :id="tipId"
      ref="floating"
      class="c-tooltip"
      :data-side="side"
      role="tooltip"
      @mouseenter="stay"
      @mouseleave="leave"
      @pointerdown="hide"
    >
      <slot name="content">{{ content }}</slot>
      <span
        ref="arrow"
        class="c-tooltip__arrow"
        :style="arrowStyle"
        aria-hidden="true"
      ></span>
    </div>
  </Teleport>
</template>

<style>
  /* A trigger given a tab stop shows focus as the kit's controls do. Not
     scoped: the trigger is the caller's element. */
  .c-tooltip-trigger:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    border-radius: var(--radius-sm);
    box-shadow: var(--ring-out);
  }
</style>

<style scoped>
  /* Inverted to the opposite surface, so it stands off the page. */
  .c-tooltip {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--tooltip-z);
    box-sizing: border-box;
    width: max-content;
    max-width: var(--tooltip-max-width);
    padding: var(--tooltip-pad);
    font-family: var(--font-sans);
    font-size: var(--d-text-sm);
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    overflow-wrap: anywhere;
    color: var(--tooltip-fg);
    pointer-events: auto;
    background: var(--tooltip-bg);
    border: var(--tooltip-frame);
    border-radius: var(--tooltip-radius);
    box-shadow: var(--tooltip-shadow);
    animation: c-tooltip-in var(--dur-fast) var(--ease-precise);
  }

  /* A square turned on its corner, half under the bubble; in a framed
     tooltip it carries the frame on its two outer sides. */
  .c-tooltip__arrow {
    position: absolute;
    box-sizing: border-box;
    width: var(--tooltip-arrow-size);
    height: var(--tooltip-arrow-size);
    background: inherit;
    border: inherit;
    border-radius: 0;
    transform: rotate(45deg);
  }

  .c-tooltip[data-side='top'] > .c-tooltip__arrow {
    bottom: var(--tooltip-arrow-inset);
    border-top-color: transparent;
    border-left-color: transparent;
  }

  .c-tooltip[data-side='bottom'] > .c-tooltip__arrow {
    top: var(--tooltip-arrow-inset);
    border-right-color: transparent;
    border-bottom-color: transparent;
  }

  .c-tooltip[data-side='left'] > .c-tooltip__arrow {
    right: var(--tooltip-arrow-inset);
    border-bottom-color: transparent;
    border-left-color: transparent;
  }

  .c-tooltip[data-side='right'] > .c-tooltip__arrow {
    left: var(--tooltip-arrow-inset);
    border-top-color: transparent;
    border-right-color: transparent;
  }

  @keyframes c-tooltip-in {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-tooltip {
      animation: none;
    }
  }
</style>
