<script setup lang="ts">
  import { useAttrs, useSlots } from 'vue';
  import type { DialogHTMLAttributes } from 'vue';
  import { useModalDialog } from '../../composables/useModalDialog';
  import { hasContent } from '../../helpers/slots';
  import CButton from '../CButton/CButton.vue';
  import CIcon from '../CIcon/CIcon.vue';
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
    /** The message: a sentence or two, the values a form chose, or a `CForm` asking for one value. Markup of its own. */
    default?: () => unknown;
    /** The title with markup of its own. */
    title?: () => unknown;
    /**
     * The actions, at the end: the secondary one, then the main one last.
     * They are outside a `CForm` in the body: its Submit is a
     * `type="submit"` button with `form` set to the form's `id`.
     */
    footer?: () => unknown;
  }>();

  const slots = useSlots();
  const attrs = useAttrs();

  // Slots are not reactive: asked on every render.
  const has = (name: 'default' | 'title' | 'footer') =>
    hasContent(slots[name]?.());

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
    leaveVar: '--modal-leave-ms',
    id: () => attrs.id as string | undefined,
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
      v-bind="$attrs"
      v-on="events"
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

<!-- The dialog the panel sits in, shared with CDrawer and CCommandPalette. -->
<style src="./dialog.css"></style>

<style scoped>
  /* The dialog is the whole window, the panel sits in its middle: a click
     on the dialog itself is a click outside. No dividers: spacing
     separates the head, the body and the actions. */
  .c-modal {
    --modal-leave-ms: 120;

    padding: var(--modal-edge) var(--space-4);
    color: var(--modal-fg);
  }

  .c-modal[open] {
    align-items: center;
    justify-content: center;
  }

  .c-modal::backdrop {
    background: var(--modal-scrim);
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
    --icon-size: var(--modal-icon);
    --icon-stroke: 1.5;

    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    width: var(--modal-icon-box);
    height: var(--modal-icon-box);
    color: var(--modal-icon-fg);
    background: var(--modal-icon-bg);
    border: var(--modal-icon-frame, none);
    border-radius: 50%;
  }

  .c-modal__close {
    flex: none;
    margin: calc(-1 * var(--space-1)) calc(-1 * var(--space-2)) 0 0;
  }

  /* Only the body scrolls in a dialog taller than the window. */
  .c-modal__body {
    /* Bold here, a `b` or the kit's CText, in the body's own strong colour. */
    --text-strong-fg: var(--modal-strong-fg);

    flex: 1 1 auto;
    min-height: 0;
    padding: var(--space-5) var(--modal-pad) 0;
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
      transform: translateY(var(--modal-enter-y)) scale(0.98);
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
</style>
