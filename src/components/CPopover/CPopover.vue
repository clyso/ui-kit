<script setup lang="ts">
  import {
    cloneVNode,
    computed,
    nextTick,
    onBeforeUnmount,
    ref,
    useAttrs,
    useId,
    useSlots,
    watch,
    type VNode,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useCloseWhenBusy } from '../CLoading/busy';
  import { FOCUSABLE, tabbables } from '../../helpers/focus';
  import { isOnToast } from '../../helpers/overlay';
  import { useEscapeToDismiss } from '../../composables/useEscapeToDismiss';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import { firstNode, hasContent } from '../../helpers/slots';
  import type { PopoverPlacement, PopoverTrigger } from '../../types/popover';
  import OverlayLayer from './OverlayLayer';

  // Attributes (a class, a test id) go to the panel: the trigger is the
  // app's own element in the default slot.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to the panel's `<div>`, which
  // exists only while the panel is open. The trigger is the element in the
  // default slot.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * Whether the panel is open, for an app that keeps this state itself. Bind
     * it with `v-model:show`. When left out, the popover keeps its own state.
     */
    show?: boolean;

    /**
     * Where the panel opens: a side of the trigger and, along it, the start,
     * the middle or the end (`top`, `top-start`, `top-end`, `bottom…`, `left…`,
     * `right…`). The default is above the middle; a settings panel under a
     * toolbar button is usually `bottom-start`. With `flip`, the panel turns to
     * the other side when there is no room, and it always shifts along the side
     * to stay inside the window.
     */
    placement?: PopoverPlacement;

    /**
     * What opens the panel. `click` opens and closes it. `hover` opens it while
     * the pointer rests on the trigger or the panel, for information the user
     * only looks at (a click opens it too, for keyboard users). `focus` opens
     * it while the trigger has the focus. `manual` opens it only through
     * `show`.
     */
    trigger?: PopoverTrigger;

    /**
     * Shows a small arrow on the edge of the panel, pointing at the trigger.
     */
    showArrow?: boolean;

    /**
     * The space between the trigger and the panel, in pixels. When left out, it
     * is 10 with the arrow and 4 without.
     */
    offset?: number;

    /**
     * Lets the panel find room by itself. At the edge of the window it first
     * aligns with the other edge of the trigger (`top` becomes `top-end` at the
     * right edge), and then turns to the other side. When off, the panel keeps
     * `placement` and only shifts along the side to stay inside the window.
     */
    flip?: boolean;

    /**
     * How many milliseconds the pointer must rest before a `hover` popover
     * opens.
     */
    showDelay?: number;

    /**
     * How many milliseconds a `hover` popover waits before it closes after the
     * pointer leaves. This gives the user time to move the pointer across the
     * gap to the panel.
     */
    hideDelay?: number;

    /**
     * A heading at the top of the panel, above a dividing line. It is also the
     * panel's accessible name.
     */
    title?: string;

    /**
     * Removes the padding, so the content reaches the edges of the panel, such
     * as a list or a search.
     */
    flush?: boolean;

    /**
     * Makes the body scroll when the content is taller than the panel. When
     * off, the body is a column that does not scroll: the content fills it and
     * scrolls a part of its own, such as a list under a header and tabs that
     * stay in place.
     */
    scrollable?: boolean;

    /**
     * The width of the panel: a number of pixels, a CSS length, or `trigger` to
     * make it as wide as the trigger. When left out, it fits the content.
     */
    width?: number | string;

    /**
     * The accessible name of the panel. When left out, the title or the trigger
     * names it.
     */
    ariaLabel?: string;

    /**
     * Stops the panel from opening. The trigger stays as it is, and its own
     * click still works. Use it for a popover that is needed only sometimes,
     * without re-creating the trigger.
     */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    show: undefined,
    placement: 'top',
    trigger: 'click',
    showArrow: true,
    offset: undefined,
    flip: true,
    showDelay: 150,
    hideDelay: 150,
    title: undefined,
    flush: false,
    scrollable: true,
    width: undefined,
    ariaLabel: undefined,
    disabled: false,
  });

  const emit = defineEmits<{
    'update:show': [show: boolean];
  }>();

  defineSlots<{
    /**
     * The trigger: one element, usually a button. It gets the ARIA attributes.
     */
    default?: () => VNode[];
    /**
     * The content of the panel: anything, built from the kit's components.
     * `close` closes the panel.
     */
    content?: (props: { close: () => void }) => unknown;
    /**
     * A heading with markup, above a dividing line. Use it instead of `title`.
     */
    header?: () => unknown;
    /**
     * The panel's actions, at the bottom under a dividing line. `close` closes
     * the panel.
     */
    footer?: (props: { close: () => void }) => unknown;
  }>();

  const slots = useSlots();
  const overlayTarget = useOverlayTarget();
  const attrs = useAttrs();
  const triggerId = useId();
  const ownPanelId = useId();
  // The app's `id` on the panel, when it gives one, is the one the trigger
  // and the parts inside point at.
  const panelId = computed(
    () => (attrs.id as string | undefined) || ownPanelId,
  );

  // The app's own id on the trigger stays: a label, a link or a test may
  // point at it.
  function triggerIdOf(): string {
    const own = firstNode(slots.default?.())?.props?.id as string | undefined;

    return own ?? triggerId;
  }

  const ownShow = ref(false);
  const isOpen = computed(
    () => !props.disabled && (props.show ?? ownShow.value),
  );

  // Disabled while open: it closes for good, and says so, rather than
  // coming back by itself once enabled again.
  watch(
    () => props.disabled,
    (disabled) => {
      if (disabled && (props.show ?? ownShow.value)) {
        ownShow.value = false;
        emit('update:show', false);
      }
    },
  );

  function setOpen(value: boolean): void {
    if (value !== isOpen.value) {
      ownShow.value = value;
      emit('update:show', value);
    }
  }

  const triggerEl = ref<HTMLElement | null>(null);
  const panel = ref<HTMLElement | null>(null);
  const arrow = ref<HTMLElement | null>(null);
  const headerId = useId();

  function setTrigger(value: unknown): void {
    if (value instanceof HTMLElement) {
      triggerEl.value = value;
    } else if (value && typeof value === 'object' && '$el' in value) {
      // A component drawn as a fragment (a tooltip round the button) has a
      // text anchor for `$el`: its element follows it.
      const el = (value as { $el: Node }).$el;

      triggerEl.value =
        el instanceof HTMLElement
          ? el
          : ((el as CharacterData | null)
              ?.nextElementSibling as HTMLElement | null);
    } else {
      triggerEl.value = null;
    }
  }

  const {
    update: place,
    placement: placed,
    arrowOffset,
  } = useFloatingPosition(triggerEl, panel, isOpen, {
    placement: () => props.placement,
    gap: () => props.offset ?? (props.showArrow ? 10 : 4),
    flip: () => props.flip,
    realign: () => true,
    hideDetached: true,
    matchWidth: () => props.width === 'trigger',
    arrow,
  });

  const side = computed(() => placed.value.split('-')[0]);

  const arrowStyle = computed(() => ({
    left: arrowOffset.value.x === undefined ? '' : `${arrowOffset.value.x}px`,
    top: arrowOffset.value.y === undefined ? '' : `${arrowOffset.value.y}px`,
  }));

  const widthStyle = computed(() => {
    if (props.width === 'trigger') {
      return undefined;
    }

    return typeof props.width === 'number' ? `${props.width}px` : props.width;
  });

  // Slots are not reactive: asked on every render.
  const hasHeader = (): boolean =>
    !!props.title || hasContent(slots.header?.());
  const hasFooter = (): boolean =>
    hasContent(slots.footer?.({ close: () => undefined }));

  function focusables(): HTMLElement[] {
    return panel.value ? tabbables(panel.value) : [];
  }

  // ── Opening and closing ──

  let focusInside = false;

  function open(moveFocus: boolean): void {
    focusInside = moveFocus;
    setOpen(true);
  }

  /** Set while the focus is put back, so `trigger="focus"` does not reopen. */
  let refocusing = false;

  /**
   * Back to the trigger, or to the control inside it when the trigger is a
   * box (a `CInput`'s frame): a box takes no focus.
   */
  function focusTrigger(options?: FocusOptions): void {
    const el = triggerEl.value;

    if (!el) {
      return;
    }

    const target = el.matches(FOCUSABLE)
      ? el
      : (el.querySelector<HTMLElement>(FOCUSABLE) ?? el);

    refocusing = true;
    target.focus(options);
    refocusing = false;
  }

  /** Closes; `refocus` puts the focus back on the trigger. */
  function close(refocus = true): void {
    if (!isOpen.value) {
      return;
    }

    setOpen(false);

    // A parent that keeps it open (a confirm still running) keeps the focus.
    if (refocus && !isOpen.value) {
      focusTrigger();
    }
  }

  // The panel is teleported, so it does not turn inert with a busy block
  // round the trigger (CLoading, a refreshing table): it closes instead.
  useCloseWhenBusy(
    triggerEl,
    () => isOpen.value,
    () => close(panel.value?.contains(document.activeElement) ?? false),
  );

  function closeAndRefocus(): void {
    close(true);
  }

  // A click elsewhere takes the focus where it was clicked: the trigger
  // must not grab it on the way (and scroll the page to itself).
  let closedByOutside = false;

  function onDocumentPointer(event: PointerEvent): void {
    const target = event.target as Node;

    if (
      !panel.value?.contains(target) &&
      !triggerEl.value?.contains(target) &&
      !isOnToast(target)
    ) {
      closedByOutside = true;
      close(false);

      // Kept open by the parent (a confirm running): not closed from outside.
      if (isOpen.value) {
        closedByOutside = false;
      }
    }
  }

  watch(
    isOpen,
    async (opened) => {
      // Rendered on a server: no page to listen to.
      if (typeof document === 'undefined') {
        return;
      }

      if (!opened) {
        document.removeEventListener('pointerdown', onDocumentPointer, true);

        // Closed by the app (a Done button that sets `show`) with the focus
        // inside: it goes back to the trigger, not to the page's start.
        if (!closedByOutside && panel.value?.contains(document.activeElement)) {
          focusTrigger({ preventScroll: true });
        }

        closedByOutside = false;

        return;
      }

      document.addEventListener('pointerdown', onDocumentPointer, true);
      await nextTick();
      await place();
      panel.value?.setAttribute('data-placed', '');

      // The panel's own `autofocus` field wins: a search starts typed into.
      const target =
        panel.value?.querySelector<HTMLElement>('[autofocus]') ??
        (focusInside ? (focusables()[0] ?? panel.value) : null);

      target?.focus({ preventScroll: true });
      focusInside = false;
    },
    // Mounted open (`v-model:show` starting true): placed and listening too.
    { immediate: true },
  );

  // ── Hover ──

  let hoverTimer: ReturnType<typeof setTimeout> | undefined;

  // Closed by anything (the app's `show`, a pick, Esc): a hover that was
  // still waiting to open it must not bring it back.
  watch(isOpen, (opened) => {
    if (!opened) {
      clearTimeout(hoverTimer);
    }
  });

  function hoverOpen(): void {
    if (props.trigger === 'hover') {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => open(false), props.showDelay);
    }
  }

  // A short grace lets the pointer cross the gap to the panel.
  function hoverClose(): void {
    if (props.trigger === 'hover') {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => close(false), props.hideDelay);
    }
  }

  // ── Focus ──

  function focusOpen(): void {
    if (props.trigger === 'focus' && !refocusing) {
      open(false);
    }
  }

  // Focus moving into the panel keeps it; anywhere else closes it.
  function focusClose(event: FocusEvent): void {
    if (props.trigger !== 'focus') {
      return;
    }

    const next = event.relatedTarget as Node | null;

    if (!panel.value?.contains(next) && !triggerEl.value?.contains(next)) {
      close(false);
    }
  }

  function onPanelFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (
      props.trigger === 'focus' &&
      !panel.value?.contains(next) &&
      !triggerEl.value?.contains(next)
    ) {
      close(false);
    }
  }

  onBeforeUnmount(() => {
    clearTimeout(hoverTimer);
    document.removeEventListener('pointerdown', onDocumentPointer, true);
  });

  // ── Keys ──

  // Opened by the pointer, Esc anywhere closes it, the focus staying where
  // it is (WCAG 1.4.13); a dialog under it stays open. A click counts too:
  // Safari leaves the focus on the page, not on the button it clicks.
  useEscapeToDismiss({
    isOpen: () =>
      isOpen.value && (props.trigger === 'hover' || props.trigger === 'click'),
    floating: () => panel.value,
    trigger: () => triggerEl.value,
    dismiss: () => close(false),
  });

  function onPanelKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.defaultPrevented) {
      return;
    }

    // A modal or a drawer opened from the panel is drawn inside it: its keys
    // are its own (Esc closes it alone, Tab stays in it).
    const dialog = (event.target as Element | null)?.closest?.('dialog');

    if (dialog && panel.value?.contains(dialog)) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);

      return;
    }

    // The panel lives at the end of the page: Tab past its last control (or
    // Shift+Tab past its first) goes back to the trigger, where it came from.
    if (event.key === 'Tab') {
      const list = focusables();
      const edge = event.shiftKey ? list[0] : list[list.length - 1];

      if (list.length === 0 || document.activeElement === edge) {
        event.preventDefault();

        // A focus popover is open while its trigger has the focus: going
        // back to the trigger keeps it open.
        if (props.trigger === 'focus' && event.shiftKey) {
          focusTrigger();
        } else {
          close(true);
        }
      }
    }
  }

  // ── The trigger: the slot's own element, given the ARIA ──

  function onTriggerClick(event: MouseEvent): void {
    // Focus opens and closes it on its own; manual leaves it to the app.
    if (props.trigger === 'focus' || props.trigger === 'manual') {
      return;
    }

    // Hover has opened it already; the click that follows must not shut it.
    if (isOpen.value && props.trigger === 'hover') {
      clearTimeout(hoverTimer);
    } else if (isOpen.value) {
      close(false);
    } else {
      // A click from the keyboard (Enter, Space) has no pointer: the focus
      // goes into the panel, as the keys expect.
      open(event.detail === 0);
    }
  }

  function onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && isOpen.value) {
      event.preventDefault();
      close(true);
    } else if (event.key === 'Tab' && !event.shiftKey && isOpen.value) {
      const first = focusables()[0];

      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  // Drawn straight into this component's render, not through a component
  // of its own: one with no props would never be patched, and a slot that
  // changes its text (a list row replaced) would keep the old.
  const trigger = (): VNode | null => {
    const node = firstNode(slots.default?.());

    if (!node) {
      return null;
    }

    if (props.disabled) {
      return cloneVNode(node, { ref: setTrigger }, true);
    }

    return cloneVNode(
      node,
      {
        id: triggerIdOf(),
        // A panel opened by the focus is a field's companion, not one the
        // field opens: a text field takes no `aria-expanded` (only a
        // combobox does), and the field's own role stays.
        'aria-haspopup': props.trigger === 'focus' ? undefined : 'dialog',
        'aria-expanded':
          props.trigger === 'focus' ? undefined : String(isOpen.value),
        'aria-controls': isOpen.value ? panelId.value : undefined,
        onClick: onTriggerClick,
        onKeydown: onTriggerKeydown,
        onMouseenter: hoverOpen,
        onMouseleave: hoverClose,
        // focusin and focusout bubble: a field's box as the trigger works too.
        onFocusin: focusOpen,
        onFocusout: focusClose,
        ref: setTrigger,
      },
      true,
    );
  };
</script>

<template>
  <component :is="trigger()" />

  <Teleport
    :to="overlayTarget"
    defer
  >
    <div
      v-if="isOpen"
      v-bind="$attrs"
      :id="panelId"
      ref="panel"
      class="c-popover"
      :class="{
        'c-popover--flush': flush,
        'c-popover--fixed-body': !scrollable,
        'c-popover--arrow': showArrow,
        'c-popover--trigger-width': width === 'trigger',
      }"
      :data-side="side"
      :data-placement="placed"
      :style="
        widthStyle
          ? {
              width: widthStyle,
              maxWidth: 'calc(100vw - 2 * var(--dropdown-edge))',
            }
          : undefined
      "
      role="dialog"
      :aria-labelledby="
        ($attrs['aria-labelledby'] as string | undefined) ??
        (ariaLabel
          ? undefined
          : hasHeader()
            ? headerId
            : triggerEl?.id || triggerIdOf())
      "
      :aria-label="ariaLabel"
      tabindex="-1"
      @keydown="onPanelKeydown"
      @mouseenter="hoverOpen"
      @mouseleave="hoverClose"
      @focusout="onPanelFocusOut"
    >
      <!-- A select or a tooltip inside opens into the panel, so picking
           from it is a click inside, not one that closes the popover. -->
      <OverlayLayer :id="panelId">
        <div
          v-if="hasHeader()"
          :id="headerId"
          class="c-popover__header"
        >
          <slot name="header">{{ title }}</slot>
        </div>
        <div class="c-popover__body">
          <slot
            name="content"
            :close="closeAndRefocus"
          ></slot>
        </div>
        <div
          v-if="hasFooter()"
          class="c-popover__footer"
        >
          <slot
            name="footer"
            :close="closeAndRefocus"
          ></slot>
        </div>
      </OverlayLayer>
      <span
        v-if="showArrow"
        ref="arrow"
        class="c-popover__arrow"
        :style="arrowStyle"
        aria-hidden="true"
      ></span>
    </div>
  </Teleport>
</template>

<style scoped>
  /* The dropdown's frame: one surface for everything that opens from a
     trigger. The frame does not scroll, so the arrow on its edge is not
     cut off; the body inside it does. */
  .c-popover {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    /* Measured at its own width, not squeezed by the window's edge, so a
       side with no room is seen to have none and another is tried. */
    width: max-content;
    max-width: min(
      var(--popover-max-w),
      calc(100vw - 2 * var(--dropdown-edge))
    );
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.45;
    color: var(--popover-fg);
    background: var(--dropdown-bg);
    border: var(--dropdown-border);
    border-radius: var(--dropdown-radius);
    box-shadow: var(--dropdown-shadow);
    outline: none;
  }

  /* Until the first position is computed it would flash at the corner. */
  /* As wide as the trigger, however wide that is. */
  .c-popover--trigger-width {
    max-width: calc(100vw - 2 * var(--dropdown-edge));
  }

  /* Until the first position is computed it would flash at the corner.
     Transparent, not hidden: the focus goes in at that moment, and
     focus() skips a hidden element. */
  .c-popover:not([data-placed]) {
    opacity: 0;
  }

  .c-popover__body {
    flex: 1 1 auto;
    min-height: 0;
    padding: var(--popover-pad);
    overflow: auto;
  }

  .c-popover--flush .c-popover__body {
    padding: 0;
  }

  .c-popover--fixed-body .c-popover__body {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .c-popover__header {
    flex: none;
    padding: var(--popover-head-pad) var(--popover-pad);
    font-weight: 600;
    color: var(--popover-title-fg);
    border-bottom: var(--popover-rule);
  }

  .c-popover__footer {
    flex: none;
    padding: var(--popover-head-pad) var(--popover-pad);
    border-top: var(--popover-rule);
  }

  /* A square turned on its corner, half under the panel; it carries the
     frame on its two outer sides, so the frame runs round it. */
  .c-popover__arrow {
    position: absolute;
    box-sizing: border-box;
    width: var(--popover-arrow-size);
    height: var(--popover-arrow-size);
    pointer-events: none;
    background: inherit;
    border: inherit;
    border-radius: 0;
    transform: rotate(45deg);
  }

  .c-popover[data-side='top'] > .c-popover__arrow {
    box-shadow: var(--popover-arrow-shadow-offset)
      var(--popover-arrow-shadow-offset) var(--popover-arrow-shadow-blur)
      var(--popover-arrow-shadow);
    bottom: var(--popover-arrow-inset);
    border-top-color: transparent;
    border-left-color: transparent;
  }

  .c-popover[data-side='bottom'] > .c-popover__arrow {
    box-shadow: calc(-1 * var(--popover-arrow-shadow-offset))
      calc(-1 * var(--popover-arrow-shadow-offset))
      var(--popover-arrow-shadow-blur) var(--popover-arrow-shadow);
    top: var(--popover-arrow-inset);
    border-right-color: transparent;
    border-bottom-color: transparent;
  }

  .c-popover[data-side='left'] > .c-popover__arrow {
    box-shadow: var(--popover-arrow-shadow-offset)
      calc(-1 * var(--popover-arrow-shadow-offset))
      var(--popover-arrow-shadow-blur) var(--popover-arrow-shadow);
    right: var(--popover-arrow-inset);
    border-bottom-color: transparent;
    border-left-color: transparent;
  }

  .c-popover[data-side='right'] > .c-popover__arrow {
    box-shadow: calc(-1 * var(--popover-arrow-shadow-offset))
      var(--popover-arrow-shadow-offset) var(--popover-arrow-shadow-blur)
      var(--popover-arrow-shadow);
    left: var(--popover-arrow-inset);
    border-top-color: transparent;
    border-right-color: transparent;
  }
</style>
