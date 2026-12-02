<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    ref,
    useId,
    useSlots,
    watch,
  } from 'vue';
  import {
    provideOverlayLayer,
    useOverlayTarget,
  } from '../../composables/useOverlayLayer';
  import { resetFormState } from '../../composables/useFormState';
  import { useScrollLock } from '../../composables/useScrollLock';
  import { dialogFocusDelegate, showModalOnTop } from '../../helpers/overlay';
  import { hasContent } from '../../helpers/slots';
  import CButton from '../CButton/CButton.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';

  interface Props {
    /** The resource it shows: "ceph-prod-1". */
    title?: string;

    /**
     * A small line in capitals above the title: what kind of thing it is
     * ("Cluster"), when the same drawer opens for clusters and servers.
     */
    eyebrow?: string;

    /** One line of context under the title: "Cluster · Frankfurt". Markup goes in `#description`. */
    description?: string;

    /** Esc, a click outside and the close button do nothing: while its action runs. */
    persistent?: boolean;

    /** The close button in the corner. */
    closable?: boolean;

    /** Accessible name of the close button. */
    closeLabel?: string;

    /** Accessible name of the edge that resizes it. */
    resizeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    eyebrow: undefined,
    description: undefined,
    persistent: false,
    closable: true,
    closeLabel: 'Close',
    resizeLabel: 'Resize',
  });

  /** Open or closed. Esc, a click outside and the close button set it to `false`. */
  const show = defineModel<boolean>('show', { default: false });

  /**
   * Its width in pixels; dragging the left edge changes it, from 400 to
   * 800 and never past 60% of the window. Bind it to keep a user's width
   * between visits.
   */
  const width = defineModel<number>('width', { default: 480 });

  defineSlots<{
    /** The body: sections with a title each, 28 px apart. It scrolls; the head and the foot stay. */
    default?: () => unknown;
    /** The title with markup of its own: the name and a status tag beside it. */
    title?: () => unknown;
    /** The line under the title, with markup. */
    description?: () => unknown;
    /** Tabs under the head, over the body. */
    tabs?: () => unknown;
    /**
     * The actions at the foot, each as wide as the drawer, one under the
     * other: the main one first. A read-only drawer has none.
     */
    footer?: () => unknown;
    /** Under the actions: what the main one will do ("Restarts every manager once"). */
    note?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (
    name: 'default' | 'title' | 'description' | 'tabs' | 'footer' | 'note',
  ) => hasContent(slots[name]?.());

  const dialog = ref<HTMLDialogElement | null>(null);
  const rendered = ref(show.value);
  const leaving = ref(false);
  // The body's slot, drawn only while the dialog is open.
  const bodyShown = ref(false);
  const dialogId = useId();
  const titleId = useId();
  const descriptionId = useId();

  // In the browser's top layer, with the page inert: lists and tooltips
  // opened inside go into the drawer.
  // Where it opens from: the body, or the element of a scoped theme or of
  // the overlay around it, whose theme it takes.
  const overlayTarget = useOverlayTarget();

  provideOverlayLayer(dialogId);
  // Drawn apart from the page: a form around it does not disable it.
  resetFormState();

  const scroll = useScrollLock();
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;

  async function open(): Promise<void> {
    clearTimeout(leaveTimer);
    leaving.value = false;

    if (rendered.value && dialog.value?.open) {
      return;
    }

    rendered.value = true;
    await nextTick();
    showModalOnTop(dialog.value);
    scroll.lock();

    // The body comes once the dialog is open: closed, the dialog is not laid
    // out, and what measures itself on mount (a list's columns) would measure
    // nothing and jump. `showModal()` chose the focus without it: chosen
    // again with it, as the browser would have.
    const focused = document.activeElement;

    bodyShown.value = true;
    await nextTick();

    if (dialog.value?.open && document.activeElement === focused) {
      (dialogFocusDelegate(dialog.value) ?? dialog.value).focus();
    }
  }

  function finishClose(): void {
    dialog.value?.close();
    rendered.value = false;
    bodyShown.value = false;
    leaving.value = false;
    scroll.unlock();
  }

  function close(): void {
    if (!rendered.value || leaving.value) {
      return;
    }

    const duration = parseFloat(
      getComputedStyle(dialog.value as Element).getPropertyValue(
        '--drawer-leave-ms',
      ),
    );

    leaving.value = true;
    leaveTimer = setTimeout(finishClose, Number.isNaN(duration) ? 0 : duration);
  }

  watch(show, (isOpen) => (isOpen ? void open() : close()), {
    immediate: true,
  });

  function dismiss(): void {
    if (!props.persistent) {
      show.value = false;
    }
  }

  // Esc is the drawer's to handle, not the browser's: see CModal.
  function onKeydown(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !event.isComposing
    ) {
      event.preventDefault();
      dismiss();
    }
  }

  function onCancel(event: Event): void {
    event.preventDefault();
    dismiss();
  }

  function onNativeClose(): void {
    if (!show.value || leaving.value || !rendered.value) {
      return;
    }

    if (props.persistent) {
      showModalOnTop(dialog.value);
    } else {
      show.value = false;
    }
  }

  // A click that starts and ends on the scrim, not in the panel, closes it.
  let pressedOutside = false;

  function onPointerdown(event: PointerEvent): void {
    pressedOutside = event.target === dialog.value;
  }

  function onClick(event: MouseEvent): void {
    if (event.target === dialog.value && pressedOutside) {
      dismiss();
    }

    pressedOutside = false;
  }

  // ── Width ──

  const MIN_WIDTH = 400;
  const MAX_WIDTH = 800;
  const DEFAULT_WIDTH = 480;
  const KEY_STEP = 16;

  const windowWidth = ref(
    typeof window === 'undefined' ? Infinity : window.innerWidth,
  );

  function onResize(): void {
    windowWidth.value = window.innerWidth;
  }

  watch(
    rendered,
    (isRendered) => {
      if (typeof window === 'undefined') {
        return;
      }

      if (isRendered) {
        onResize();
        window.addEventListener('resize', onResize);
      } else {
        window.removeEventListener('resize', onResize);
      }
    },
    { immediate: true },
  );

  const maxWidth = computed(() =>
    Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, windowWidth.value * 0.6)),
  );

  function clamp(value: number): number {
    return Math.round(Math.min(Math.max(value, MIN_WIDTH), maxWidth.value));
  }

  const shownWidth = computed(() => clamp(width.value));

  let dragFrom: { x: number; width: number } | undefined;
  const dragging = ref(false);

  function onEdgeDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    dragFrom = { x: event.clientX, width: shownWidth.value };
    dragging.value = true;
  }

  function onEdgeMove(event: PointerEvent): void {
    if (dragFrom) {
      width.value = clamp(dragFrom.width + dragFrom.x - event.clientX);
    }
  }

  function onEdgeUp(): void {
    dragFrom = undefined;
    dragging.value = false;
  }

  function onEdgeKeydown(event: KeyboardEvent): void {
    const step =
      event.key === 'ArrowLeft'
        ? KEY_STEP
        : event.key === 'ArrowRight'
          ? -KEY_STEP
          : 0;

    if (step) {
      event.preventDefault();
      width.value = clamp(shownWidth.value + step);
    }
  }

  function resetWidth(): void {
    width.value = DEFAULT_WIDTH;
  }

  onBeforeUnmount(() => {
    clearTimeout(leaveTimer);
    window.removeEventListener('resize', onResize);
    dialog.value?.close();
  });
</script>

<template>
  <Teleport
    :to="overlayTarget"
    defer
  >
    <dialog
      v-if="rendered"
      :id="dialogId"
      ref="dialog"
      class="c-drawer"
      tabindex="-1"
      :class="{ 'c-drawer--leaving': leaving }"
      :aria-labelledby="title || has('title') ? titleId : undefined"
      :aria-describedby="
        description || has('description') ? descriptionId : undefined
      "
      @keydown="onKeydown"
      @cancel="onCancel"
      @close="onNativeClose"
      @pointerdown="onPointerdown"
      @click="onClick"
    >
      <div
        class="c-drawer__panel"
        :style="{ '--_width': `${shownWidth}px` }"
      >
        <div class="c-drawer__head">
          <div class="c-drawer__heading">
            <CText
              v-if="eyebrow"
              class="c-drawer__eyebrow"
              tag="p"
              eyebrow
            >
              {{ eyebrow }}
            </CText>
            <CTitle
              v-if="title || has('title')"
              :id="titleId"
              class="c-drawer__title"
              :level="4"
              tag="h2"
            >
              <slot name="title">{{ title }}</slot>
            </CTitle>
            <CText
              v-if="description || has('description')"
              :id="descriptionId"
              class="c-drawer__description"
              tag="div"
            >
              <slot name="description">{{ description }}</slot>
            </CText>
          </div>

          <CButton
            v-if="closable"
            class="c-drawer__close"
            variant="ghost"
            size="sm"
            icon="x"
            :label="closeLabel"
            :disabled="persistent"
            @click="dismiss"
          />
        </div>

        <div
          v-if="has('tabs')"
          class="c-drawer__tabs"
        >
          <slot name="tabs"></slot>
        </div>

        <div
          v-if="has('default')"
          class="c-drawer__body"
        >
          <slot v-if="bodyShown"></slot>
        </div>

        <div
          v-if="has('footer')"
          class="c-drawer__footer"
        >
          <slot name="footer"></slot>
          <p
            v-if="has('note')"
            class="c-drawer__note"
          >
            <slot name="note"></slot>
          </p>
        </div>

        <!-- Lit while hovered or dragged. Last in the Tab order, so opening
             focuses the close button, not this. -->
        <div
          class="c-drawer__edge"
          :class="{ 'c-drawer__edge--dragging': dragging }"
          role="separator"
          aria-orientation="vertical"
          :aria-label="resizeLabel"
          :aria-valuemin="MIN_WIDTH"
          :aria-valuemax="Math.round(maxWidth)"
          :aria-valuenow="shownWidth"
          tabindex="0"
          @pointerdown="onEdgeDown"
          @pointermove="onEdgeMove"
          @pointerup="onEdgeUp"
          @pointercancel="onEdgeUp"
          @keydown="onEdgeKeydown"
          @dblclick="resetWidth"
        ></div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
  /* The dialog is the whole window, the panel on its right edge at full
     height, over the top bar: a click on the dialog itself is outside.
     It slides in whole from the right edge and out again, as naive-ui's. */
  .c-drawer {
    --drawer-leave-ms: 200;

    box-sizing: border-box;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    padding: 0;
    margin: 0;
    /* Not hidden: opening focuses the close button while the panel is
       still off the edge, and the browser would scroll a hidden box to
       show it, skipping the slide. A clipped box cannot be scrolled. */
    overflow: clip;
    color: var(--drawer-fg);
    background: transparent;
    border: none;
  }

  .c-drawer[open] {
    display: flex;
    justify-content: flex-end;
  }

  .c-drawer::backdrop {
    background: var(--drawer-scrim);
    backdrop-filter: blur(var(--modal-blur, 4px));
    animation: c-drawer-fade 200ms cubic-bezier(0, 0, 0.2, 1);
  }

  .c-drawer__panel {
    position: relative;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: min(var(--_width), 100%);
    height: 100%;
    font-family: var(--font-sans);
    background: var(--drawer-bg);
    border-left: var(--drawer-frame);
    box-shadow: var(--drawer-shadow);
    animation: c-drawer-in 300ms cubic-bezier(0, 0, 0.2, 1);
  }

  .c-drawer--leaving .c-drawer__panel {
    transform: translateX(100%);
    transition: transform calc(var(--drawer-leave-ms) * 1ms)
      cubic-bezier(0.4, 0, 1, 1);
  }

  .c-drawer--leaving::backdrop {
    opacity: 0;
    transition: opacity calc(var(--drawer-leave-ms) * 1ms)
      cubic-bezier(0.4, 0, 1, 1);
  }

  /* An 8 px grip over the left edge; the 3 px line in it lights up. */
  .c-drawer__edge {
    position: absolute;
    top: 0;
    bottom: 0;
    left: -4px;
    z-index: 1;
    width: 8px;
    cursor: ew-resize;
    outline: none;
    touch-action: none;
  }

  .c-drawer__edge::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 2.5px;
    width: 3px;
    content: '';
    background: transparent;
    transition: background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .c-drawer__edge:hover::before,
  .c-drawer__edge:focus-visible::before,
  .c-drawer__edge--dragging::before {
    background: var(--drawer-edge-hover);
  }

  /* Nothing to drag on a phone, where it fills the width. */
  @media (pointer: coarse) {
    .c-drawer__edge {
      display: none;
    }
  }

  .c-drawer__head {
    display: flex;
    flex: none;
    gap: var(--space-3);
    align-items: flex-start;
    padding: 24px 24px 8px;
  }

  .c-drawer__heading {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  /* CText eyebrow, CTitle level 4 and CText md, in the theme's colours;
     a status tag in `#title` or `#description` sits beside the text. */
  .c-drawer__eyebrow {
    --text-eyebrow-fg: var(--drawer-eyebrow-fg);
  }

  .c-drawer__title {
    --title-fg: var(--drawer-title-fg);

    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    overflow-wrap: anywhere;
  }

  .c-drawer__description {
    --text-fg: var(--drawer-text-fg);

    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }

  .c-drawer__close {
    flex: none;
    margin: -4px -8px 0 0;
  }

  .c-drawer__tabs {
    flex: none;
    padding: 0 24px;
  }

  /* Only the body scrolls; sections are 28 px apart. */
  .c-drawer__body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 28px;
    min-height: 0;
    padding: 16px 24px 24px;
    overflow-y: auto;
    font-size: var(--d-text-base);
    line-height: 1.55;
    color: var(--drawer-body-fg);
  }

  .c-drawer__body > :deep(*) {
    margin: 0;
  }

  /* The actions one under the other, as wide as the drawer, the note
     under them: an action is easy to find at the foot of a tall panel. */
  .c-drawer__footer {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--space-2);
    padding: 16px 24px;
    margin-top: auto;
    border-top: var(--bw-hair) solid var(--drawer-line);
  }

  .c-drawer__footer > :deep(.c-button) {
    justify-content: center;
    width: 100%;
  }

  .c-drawer__note {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--drawer-text-fg);
  }

  @keyframes c-drawer-in {
    from {
      transform: translateX(100%);
    }
  }

  @keyframes c-drawer-fade {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-drawer {
      --drawer-leave-ms: 0;
    }

    .c-drawer__panel,
    .c-drawer::backdrop {
      animation: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .c-drawer::backdrop {
      backdrop-filter: none;
    }
  }
</style>
