<script setup lang="ts">
  import {
    cloneVNode,
    computed,
    nextTick,
    onBeforeUnmount,
    ref,
    useId,
    useSlots,
    watch,
    type VNode,
  } from 'vue';
  import { useFloatingPosition } from '../../composables/useFloatingPosition';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import { firstNode } from '../../helpers/slots';
  import OverlayLayer from './OverlayLayer';

  // Attributes (a class, a test id) go to the panel: the trigger is the
  // app's own element in the default slot.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /**
     * Open or closed, for an app that holds that state itself. Bind with
     * `v-model:show`; left out, the popover keeps it.
     */
    show?: boolean;

    /**
     * Under the trigger, against its left (`bottom-start`) or right
     * (`bottom-end`) edge. It flips above, and shifts along, when there is
     * no room.
     */
    placement?: 'bottom-start' | 'bottom-end';

    /**
     * `click` toggles it; `hover` opens it while the pointer rests on the
     * trigger or the panel, for a look that asks nothing (who else is on
     * the page). A hover popover opens on a click too, for the keyboard.
     */
    trigger?: 'click' | 'hover';

    /** The content runs to the panel's edges, with no padding: a list, a search. */
    flush?: boolean;

    /** The panel's width: pixels or a CSS length. Left out, it fits the content. */
    width?: number | string;

    /** Accessible name of the panel. Left out, the trigger names it. */
    label?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    show: undefined,
    placement: 'bottom-start',
    trigger: 'click',
    flush: false,
    width: undefined,
    label: undefined,
  });

  const emit = defineEmits<{
    'update:show': [show: boolean];
  }>();

  defineSlots<{
    /** The trigger: one element, a button usually. It gets the ARIA. */
    default?: () => VNode[];
    /** What opens: anything, built from the kit's components. */
    content?: (props: { close: () => void }) => unknown;
  }>();

  const slots = useSlots();
  const overlayTarget = useOverlayTarget();
  const triggerId = useId();
  const panelId = useId();

  // The app's own id on the trigger stays: a label, a link or a test may
  // point at it.
  function triggerIdOf(): string {
    const own = firstNode(slots.default?.())?.props?.id as string | undefined;

    return own ?? triggerId;
  }

  const ownShow = ref(false);
  const isOpen = computed(() => props.show ?? ownShow.value);

  function setOpen(value: boolean): void {
    if (value !== isOpen.value) {
      ownShow.value = value;
      emit('update:show', value);
    }
  }

  const triggerEl = ref<HTMLElement | null>(null);
  const panel = ref<HTMLElement | null>(null);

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

  const { update: place } = useFloatingPosition(triggerEl, panel, isOpen, {
    placement: () => props.placement,
  });

  const widthStyle = computed(() =>
    typeof props.width === 'number' ? `${props.width}px` : props.width,
  );

  const FOCUSABLE =
    'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

  function focusables(): HTMLElement[] {
    return [...(panel.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
  }

  // ── Opening and closing ──

  let focusInside = false;

  function open(moveFocus: boolean): void {
    focusInside = moveFocus;
    setOpen(true);
  }

  /** Closes; `refocus` puts the focus back on the trigger. */
  function close(refocus = true): void {
    if (!isOpen.value) {
      return;
    }

    setOpen(false);

    if (refocus) {
      triggerEl.value?.focus();
    }
  }

  function closeAndRefocus(): void {
    close(true);
  }

  // A click elsewhere takes the focus where it was clicked: the trigger
  // must not grab it on the way (and scroll the page to itself).
  let closedByOutside = false;

  function onDocumentPointer(event: PointerEvent): void {
    const target = event.target as Node;

    if (!panel.value?.contains(target) && !triggerEl.value?.contains(target)) {
      closedByOutside = true;
      close(false);
    }
  }

  watch(isOpen, async (opened) => {
    if (!opened) {
      document.removeEventListener('pointerdown', onDocumentPointer, true);

      // Closed by the app (a Done button that sets `show`) with the focus
      // inside: it goes back to the trigger, not to the page's start.
      if (!closedByOutside && panel.value?.contains(document.activeElement)) {
        triggerEl.value?.focus({ preventScroll: true });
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
  });

  // ── Hover ──

  let hoverTimer: ReturnType<typeof setTimeout> | undefined;

  function hoverOpen(): void {
    if (props.trigger === 'hover') {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => open(false), 150);
    }
  }

  // A short grace lets the pointer cross the gap to the panel.
  function hoverClose(): void {
    if (props.trigger === 'hover') {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => close(false), 150);
    }
  }

  onBeforeUnmount(() => {
    clearTimeout(hoverTimer);
    document.removeEventListener('pointerdown', onDocumentPointer, true);
  });

  // ── Keys ──

  function onPanelKeydown(event: KeyboardEvent): void {
    if (event.isComposing) {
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
        close(true);
      }
    }
  }

  // ── The trigger: the slot's own element, given the ARIA ──

  function onTriggerClick(event: MouseEvent): void {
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

  const Trigger = () => {
    const node = firstNode(slots.default?.());

    if (!node) {
      return null;
    }

    return cloneVNode(
      node,
      {
        id: triggerIdOf(),
        'aria-haspopup': 'dialog',
        'aria-expanded': String(isOpen.value),
        'aria-controls': isOpen.value ? panelId : undefined,
        onClick: onTriggerClick,
        onKeydown: onTriggerKeydown,
        onMouseenter: hoverOpen,
        onMouseleave: hoverClose,
        ref: setTrigger,
      },
      true,
    );
  };
</script>

<template>
  <Trigger />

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
      :class="{ 'c-popover--flush': flush }"
      :style="{ width: widthStyle }"
      role="dialog"
      :aria-labelledby="label ? undefined : triggerEl?.id || triggerIdOf()"
      :aria-label="label"
      tabindex="-1"
      @keydown="onPanelKeydown"
      @mouseenter="hoverOpen"
      @mouseleave="hoverClose"
    >
      <!-- A select or a tooltip inside opens into the panel, so picking
           from it is a click inside, not one that closes the popover. -->
      <OverlayLayer :id="panelId">
        <slot
          name="content"
          :close="closeAndRefocus"
        ></slot>
      </OverlayLayer>
    </div>
  </Teleport>
</template>

<style scoped>
  /* The dropdown's frame: one surface for everything that opens from a trigger. */
  .c-popover {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--dropdown-z);
    box-sizing: border-box;
    max-width: calc(100vw - 16px);
    padding: var(--popover-pad);
    overflow: auto;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: 1.45;
    color: var(--fg-1);
    background: var(--dropdown-bg);
    border: var(--dropdown-border);
    border-radius: var(--dropdown-radius);
    box-shadow: var(--dropdown-shadow);
    outline: none;
  }

  /* Until the first position is computed it would flash at the corner. */
  .c-popover:not([data-placed]) {
    visibility: hidden;
  }

  .c-popover--flush {
    padding: 0;
  }
</style>
