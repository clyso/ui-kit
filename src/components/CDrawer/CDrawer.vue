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
  import { useLocale } from '../../i18n/useLocale';
  import CButton from '../CButton/CButton.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';
  import ResizeHandle from '../resize/ResizeHandle.vue';

  // Attributes (an id, a test id, aria-*, a class) go to the `<dialog>`: it
  // is drawn in the overlay layer, so there is no root for them to fall to.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`DialogHTMLAttributes`), `class` and `style` go to the
  // `<dialog>`: the layer over the whole window that holds the panel. It exists
  // only while the drawer is open.
  interface Props extends /* @vue-ignore */ Omit<
    DialogHTMLAttributes,
    'title' | 'open'
  > {
    /** The title: the item the drawer shows, such as "ceph-prod-1". */
    title?: string;

    /**
     * A small line in capitals above the title that says what kind of thing it
     * is ("Cluster"), useful when the same drawer opens for clusters and
     * servers.
     */
    eyebrow?: string;

    /**
     * One line of context under the title: "Cluster · Frankfurt". For markup,
     * use the `#description` slot.
     */
    description?: string;

    /**
     * Makes Esc, a click outside and the close button do nothing. Set it while
     * the drawer's action runs.
     */
    persistent?: boolean;

    /** Shows the close button in the corner. */
    closable?: boolean;

    /**
     * The accessible name of the close button, read by screen readers. When
     * left out, the locale's text is used ("Close" in English).
     */
    closeLabel?: string;

    /**
     * The accessible name of the edge that resizes the drawer. When left out,
     * the locale's text is used ("Resize" in English).
     */
    resizeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    eyebrow: undefined,
    description: undefined,
    persistent: false,
    closable: true,
    closeLabel: undefined,
    resizeLabel: undefined,
  });

  const locale = useLocale();
  const closeText = computed(
    () => props.closeLabel ?? locale.value.common.close,
  );
  const resizeText = computed(
    () => props.resizeLabel ?? locale.value.drawer.resize,
  );

  /**
   * Whether the drawer is open. Esc, a click outside and the close button set
   * it to `false`.
   */
  const show = defineModel<boolean>('show', { default: false });

  /**
   * The width of the drawer, in pixels. Dragging the left edge changes it, from
   * 400 to 800 px and never wider than 60% of the window. Bind it to keep the
   * user's width between visits.
   */
  const width = defineModel<number>('width', { default: 480 });

  defineSlots<{
    /**
     * The body: sections, each with a title, 28 px apart. The body scrolls,
     * while the header and the footer stay.
     */
    default?: () => unknown;
    /**
     * The title with markup, such as the name with a status tag next to it. Use
     * it instead of `title`.
     */
    title?: () => unknown;
    /**
     * The line under the title, with markup. Use it instead of `description`.
     */
    description?: () => unknown;
    /** Tabs under the header, above the body. */
    tabs?: () => unknown;
    /**
     * The actions at the bottom, each as wide as the drawer, one under the
     * other, with the main action first. A read-only drawer has none. They are
     * outside a `CForm` in the body, so the form's submit button is a
     * `type="submit"` button with `form` set to the form's `id`.
     */
    footer?: () => unknown;
    /**
     * Text under the actions that says what the main action will do ("Restarts
     * every manager once").
     */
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

  // The edge is on the left: a drag or a key to the left widens it.
  let dragFrom: number | undefined;

  function onEdgeDragStart(): void {
    dragFrom = shownWidth.value;
  }

  function onEdgeDrag(delta: number): void {
    if (dragFrom !== undefined) {
      width.value = clamp(dragFrom - delta);
    }
  }

  function onEdgeDragEnd(): void {
    dragFrom = undefined;
  }

  function onEdgeStep(delta: number): void {
    width.value = clamp(shownWidth.value - delta);
  }

  // Home and End go to the narrowest and the widest width, as on a table's
  // column edge and a splitter's bar.
  function onEdgeHome(): void {
    width.value = MIN_WIDTH;
  }

  function onEdgeEnd(): void {
    width.value = Math.round(maxWidth.value);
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
            :label="closeText"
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
        <ResizeHandle
          class="c-drawer__edge"
          role="separator"
          aria-orientation="vertical"
          :aria-label="resizeText"
          :aria-valuemin="MIN_WIDTH"
          :aria-valuemax="Math.round(maxWidth)"
          :aria-valuenow="shownWidth"
          tabindex="0"
          @drag-start="onEdgeDragStart"
          @drag="onEdgeDrag"
          @drag-end="onEdgeDragEnd"
          @step="onEdgeStep"
          @home="onEdgeHome"
          @end="onEdgeEnd"
          @dblclick="resetWidth"
        />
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

  /* An 8 px grip over the left edge: the kit's resize edge, its line
     unseen at rest (the panel's own frame is there) and lit while
     hovered, focused or dragged. */
  .c-drawer__edge {
    --_resize-line: transparent;
    --_resize-active: var(--drawer-edge-hover);

    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(-1 * var(--drawer-grip-w) / 2);
    z-index: 1;
    width: var(--drawer-grip-w);
    cursor: ew-resize;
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
