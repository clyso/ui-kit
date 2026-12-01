<script setup lang="ts">
  import { nextTick, onBeforeUnmount, ref, useId, useSlots, watch } from 'vue';
  import {
    provideOverlayLayer,
    useOverlayTarget,
  } from '../../composables/useOverlayLayer';
  import { resetFormState } from '../../composables/useFormState';
  import { useScrollLock } from '../../composables/useScrollLock';
  import { dialogFocusDelegate, showModalOnTop } from '../../helpers/overlay';
  import { hasContent } from '../../helpers/slots';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';

  interface Props {
    /** What the user is asked, as a question or a command: "Pause replication?". */
    title?: string;

    /** A small line in capitals above the title: the thing the dialog is about ("Production · new server"). */
    eyebrow?: string;

    /** One line under the title. The rest goes in the body. */
    description?: string;

    /**
     * An action that cannot be undone, such as a delete: a warning sign
     * before the title, and the dialog is announced as an alert. The button
     * that does it is the `danger` one.
     */
    danger?: boolean;

    /**
     * Esc, a click outside and the close button do nothing: while the
     * dialog's action runs, so the result is not lost.
     */
    persistent?: boolean;

    /** The close button in the corner. */
    closable?: boolean;

    /** Accessible name of the close button. */
    closeLabel?: string;

    /** The panel's width; it never gets wider than the window less 16 px a side. */
    width?: number | string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    eyebrow: undefined,
    description: undefined,
    danger: false,
    persistent: false,
    closable: true,
    closeLabel: 'Close',
    width: 480,
  });

  /** Open or closed. Esc, a click outside and the close button set it to `false`. */
  const show = defineModel<boolean>('show', { default: false });

  defineSlots<{
    /** The message: a sentence or two, the values a form chose. Markup of its own. */
    default?: () => unknown;
    /** The title with markup of its own. */
    title?: () => unknown;
    /** The actions, at the end: the secondary one, then the main one last. */
    footer?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'default' | 'title' | 'footer') =>
    hasContent(slots[name]?.());

  const dialog = ref<HTMLDialogElement | null>(null);
  // Drawn while open, and while it fades out after closing.
  const rendered = ref(show.value);
  const leaving = ref(false);
  // The body's slot, drawn only while the dialog is open.
  const bodyShown = ref(false);
  const dialogId = useId();
  const titleId = useId();

  // The dialog is in the browser's top layer and the page under it is
  // inert: lists and tooltips opened inside go into the dialog.
  // Where it opens from: the body, or the element of a scoped theme or of
  // the overlay around it, whose theme it takes.
  const overlayTarget = useOverlayTarget();

  provideOverlayLayer(dialogId);
  // Drawn apart from the page: a form around it does not disable it.
  resetFormState();
  const descriptionId = useId();

  let leaveTimer: ReturnType<typeof setTimeout> | undefined;

  const scroll = useScrollLock();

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
      dialogFocusDelegate(dialog.value)?.focus();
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
        '--modal-leave-ms',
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

  // Esc is the dialog's to handle: the browser would close it behind the
  // model's back, and stops letting a page refuse a second Esc in a row.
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

  // Any other way the browser asks to close (a phone's back gesture).
  function onCancel(event: Event): void {
    event.preventDefault();
    dismiss();
  }

  // Closed by the browser anyway: the model follows, or a persistent dialog
  // comes straight back.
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

  // The dialog fills the window; a click that both starts and ends on it,
  // not on the panel inside, is a click outside. A text selection dragged
  // out of the panel ends on the dialog too, and must not close it.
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

  onBeforeUnmount(() => {
    clearTimeout(leaveTimer);
    // Closed before it goes, so the browser puts the focus back.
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
      class="c-modal"
      :class="{ 'c-modal--leaving': leaving }"
      :role="danger ? 'alertdialog' : undefined"
      :aria-labelledby="title || has('title') ? titleId : undefined"
      :aria-describedby="description ? descriptionId : undefined"
      @keydown="onKeydown"
      @cancel="onCancel"
      @close="onNativeClose"
      @pointerdown="onPointerdown"
      @click="onClick"
    >
      <div
        class="c-modal__panel"
        :style="{
          '--_width': typeof width === 'number' ? `${width}px` : width,
        }"
      >
        <div class="c-modal__head">
          <span
            v-if="danger"
            class="c-modal__icon"
            aria-hidden="true"
          >
            <CIcon name="warning" />
          </span>

          <div class="c-modal__heading">
            <CText
              v-if="eyebrow"
              class="c-modal__eyebrow"
              tag="p"
              eyebrow
            >
              {{ eyebrow }}
            </CText>
            <CTitle
              v-if="title || has('title')"
              :id="titleId"
              class="c-modal__title"
              :level="5"
              tag="h2"
              font="sans"
            >
              <slot name="title">{{ title }}</slot>
            </CTitle>
            <CText
              v-if="description"
              :id="descriptionId"
              class="c-modal__description"
              tag="p"
            >
              {{ description }}
            </CText>
          </div>

          <CButton
            v-if="closable"
            class="c-modal__close"
            variant="ghost"
            size="sm"
            icon="x"
            :label="closeLabel"
            :disabled="persistent"
            @click="dismiss"
          />
        </div>

        <div
          v-if="has('default')"
          class="c-modal__body"
        >
          <slot v-if="bodyShown"></slot>
        </div>

        <div
          v-if="has('footer')"
          class="c-modal__footer"
        >
          <slot name="footer"></slot>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
  /* The dialog is the whole window, the panel sits in its middle: a click
     on the dialog itself is a click outside. No dividers: spacing
     separates the head, the body and the actions. */
  .c-modal {
    --modal-leave-ms: 120;

    box-sizing: border-box;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    padding: var(--modal-edge) var(--space-4);
    margin: 0;
    /* Clipped, not hidden: the browser scrolls a hidden box to show what
       opening focuses, which cancels the panel's rise. */
    overflow: clip;
    color: var(--modal-fg);
    background: transparent;
    border: none;
  }

  .c-modal[open] {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* The page stays in view but out of focus. */
  .c-modal::backdrop {
    background: var(--modal-scrim);
    backdrop-filter: blur(var(--modal-blur, 4px));
    animation: c-modal-fade var(--dur-base) var(--ease-precise);
  }

  .c-modal__panel {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: min(var(--_width), 100%);
    max-height: 100%;
    font-family: var(--font-sans);
    background: var(--modal-bg);
    border: var(--modal-frame);
    border-radius: var(--modal-radius);
    box-shadow: var(--modal-shadow);
    animation: c-modal-in var(--dur-base) var(--ease-precise);
  }

  .c-modal--leaving .c-modal__panel,
  .c-modal--leaving::backdrop {
    opacity: 0;
    transition: opacity calc(var(--modal-leave-ms) * 1ms) var(--ease-precise);
  }

  .c-modal__head {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    padding: var(--modal-pad) var(--modal-pad) 0;
  }

  .c-modal__heading {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  /* CText eyebrow, CTitle level 5 and CText md, in the theme's colours. */
  .c-modal__eyebrow {
    --text-eyebrow-fg: var(--modal-eyebrow-fg);
  }

  .c-modal__title {
    --title-fg: var(--modal-title-fg);

    text-wrap: balance;
  }

  .c-modal__description {
    --text-fg: var(--modal-text-fg);

    line-height: 1.5;
  }

  .c-modal__icon {
    --icon-size: 18px;
    --icon-stroke: 1.5;

    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    width: 32px;
    height: 32px;
    color: var(--modal-icon-fg);
    background: var(--modal-icon-bg);
    border: var(--modal-icon-frame, none);
    border-radius: 50%;
  }

  .c-modal__close {
    flex: none;
    margin: -4px -8px 0 0;
  }

  /* Only the body scrolls in a dialog taller than the window. */
  .c-modal__body {
    /* Bold here, a `b` or the kit's CText, in the body's own strong colour. */
    --text-strong-fg: var(--modal-strong-fg);

    flex: 1 1 auto;
    min-height: 0;
    padding: 20px var(--modal-pad) 0;
    overflow-y: auto;
    font-size: var(--d-text-base);
    line-height: 1.55;
    color: var(--modal-text-fg);
  }

  .c-modal__body :deep(b),
  .c-modal__body :deep(strong) {
    color: var(--modal-strong-fg);
  }

  /* The body's blocks, a space apart; a wrapper with `c-modal__flow`
     (CDialog's message) spaces its own blocks the same way. */
  .c-modal__body > :deep(*),
  .c-modal__body :deep(.c-modal__flow > *) {
    margin: 0;
  }

  .c-modal__body > :deep(* + *),
  .c-modal__body :deep(.c-modal__flow > * + *) {
    margin-top: var(--space-4);
  }

  .c-modal__footer {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
    padding: var(--modal-pad);
  }

  /* With no body or footer under it, the head keeps the padding at its foot. */
  .c-modal__head:last-child {
    padding-bottom: var(--modal-pad);
  }

  .c-modal__body:last-child {
    padding-bottom: var(--modal-pad);
  }

  @keyframes c-modal-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }

  @keyframes c-modal-fade {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-modal {
      --modal-leave-ms: 0;
    }

    .c-modal__panel,
    .c-modal::backdrop {
      animation: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .c-modal::backdrop {
      backdrop-filter: none;
    }
  }
</style>
