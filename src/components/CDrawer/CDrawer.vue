<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    ref,
    useAttrs,
    useSlots,
    watch,
  } from 'vue';
  import type { DialogHTMLAttributes } from 'vue';
  import { useModalDialog } from '../../composables/useModalDialog';
  import { hasContent } from '../../helpers/slots';
  import CButton from '../CButton/CButton.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';

  // Attributes (an id, a test id, aria-*, a class) go to the `<dialog>`: it
  // is drawn in the overlay layer, so there is no root for them to fall to.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`DialogHTMLAttributes`), `class` and `style` go to its
  // `<dialog>`, the layer over the whole window that holds the panel, drawn
  // while it is open.
  interface Props extends /* @vue-ignore */ Omit<
    DialogHTMLAttributes,
    'title' | 'open'
  > {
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
     * other: the main one first. A read-only drawer has none. They are
     * outside a `CForm` in the body: its Submit is a `type="submit"` button
     * with `form` set to the form's `id`.
     */
    footer?: () => unknown;
    /** Under the actions: what the main one will do ("Restarts every manager once"). */
    note?: () => unknown;
  }>();

  const slots = useSlots();
  const attrs = useAttrs();

  // Slots are not reactive: asked on every render.
  const has = (
    name: 'default' | 'title' | 'description' | 'tabs' | 'footer' | 'note',
  ) => hasContent(slots[name]?.());

  const {
    dialog,
    rendered,
    leaving,
    bodyShown,
    dialogId,
    titleId,
    descriptionId,
    overlayTarget,
    dismiss,
    events,
  } = useModalDialog({
    show,
    persistent: () => props.persistent,
    leaveVar: '--drawer-leave-ms',
    // The dialog has `tabindex="-1"`: with nothing else, it takes the focus.
    focusSelf: true,
    id: () => attrs.id as string | undefined,
  });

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

  onBeforeUnmount(() => window.removeEventListener('resize', onResize));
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
      v-bind="$attrs"
      v-on="events"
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

<!-- The dialog the panel sits in, shared with CModal and CCommandPalette. -->
<style src="../CModal/dialog.css"></style>

<style scoped>
  /* The dialog is the whole window, the panel on its right edge at full
     height, over the top bar: a click on the dialog itself is outside.
     It slides in whole from the right edge and out again, as naive-ui's. */
  .c-drawer {
    --drawer-leave-ms: 200;

    padding: 0;
    color: var(--drawer-fg);
  }

  .c-drawer[open] {
    justify-content: flex-end;
  }

  .c-drawer::backdrop {
    background: var(--drawer-scrim);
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
    left: calc(-1 * var(--drawer-grip-w) / 2);
    z-index: 1;
    width: var(--drawer-grip-w);
    cursor: ew-resize;
    outline: none;
    touch-action: none;
  }

  .c-drawer__edge::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc((var(--drawer-grip-w) - var(--bw-accent)) / 2);
    width: var(--bw-accent);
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
    padding: var(--space-6) var(--space-6) var(--space-2);
  }

  .c-drawer__heading {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-1);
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
    margin: calc(-1 * var(--space-1)) calc(-1 * var(--space-2)) 0 0;
  }

  .c-drawer__tabs {
    flex: none;
    padding: 0 var(--space-6);
  }

  /* Only the body scrolls; sections are 28 px apart. */
  .c-drawer__body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--drawer-section-gap);
    min-height: 0;
    padding: var(--space-4) var(--space-6) var(--space-6);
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
    padding: var(--space-4) var(--space-6);
    margin-top: auto;
    border-top: var(--bw-hair) solid var(--drawer-line);
  }

  .c-drawer__footer > :deep(.c-button) {
    justify-content: center;
    width: 100%;
  }

  .c-drawer__note {
    margin: 0;
    font-size: var(--fs-xs);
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
</style>
