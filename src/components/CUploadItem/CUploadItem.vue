<!--
  One file in a `CUploadList`: its `name` and `size`, and the `status` the
  app sets as the upload goes, which brings the buttons that fit it.
-->
<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
  import type { LiHTMLAttributes } from 'vue';
  import { formatBytes } from '../../helpers/bytes';
  import type { UploadItemLabels, UploadStatus } from '../../types/upload';
  import CIcon from '../CIcon/CIcon.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';
  import CPopconfirm from '../CPopconfirm/CPopconfirm.vue';
  import CProgress from '../CProgress/CProgress.vue';
  import CSpinner from '../CSpinner/CSpinner.vue';
  import { useLocale } from '../../i18n/useLocale';

  // Native attributes (`LiHTMLAttributes`) go to its `<li>`.
  interface Props extends /* @vue-ignore */ LiHTMLAttributes {
    /**
     * The file name. When it is too long for the row, it is cut with an
     * ellipsis.
     */
    name: string;

    /** The file size in bytes, shown as `8.1 KiB`. */
    size?: number;

    /**
     * The state of the file, which decides the buttons. `default` and
     * `pending` show Remove, `uploading` shows Cancel, `success` shows
     * Delete, and `error` shows Retry and Delete. `deleting` shows the Delete
     * button dimmed, with a spinner next to "Deleting".
     */
    status?: UploadStatus;

    /** The progress of an `uploading` file, from 0 to 100. */
    percentage?: number;

    /**
     * Text shown in place of the status text, such as why the upload failed
     * ("Not a PEM certificate") or what the file is waiting for.
     */
    message?: string;

    /**
     * Turns the file name into a link that opens or downloads the stored file.
     */
    href?: string;

    /**
     * Your own texts for the status words and the button names. Each entry
     * you give replaces the text from the current language.
     */
    labels?: Partial<UploadItemLabels>;

    /**
     * Asks for confirmation, in a small popup at the button, before a stored
     * (`success`) file is deleted. A file that is not stored yet is removed
     * at once, because nothing is lost.
     */
    confirmDelete?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    size: undefined,
    status: 'default',
    percentage: 0,
    message: undefined,
    href: undefined,
    labels: undefined,
    confirmDelete: true,
  });

  const emit = defineEmits<{
    /**
     * Emitted when the user presses Remove or Delete. Take a file that is not
     * uploaded off the list, or delete a stored one (set `deleting` until
     * the server confirms).
     */
    remove: [];
    /** Emitted when the user presses Cancel: stop the running upload. */
    cancel: [];
    /** Emitted when the user presses Retry: upload the failed file again. */
    retry: [];
  }>();

  const locale = useLocale();

  const asks = computed(
    () => props.confirmDelete && props.status === 'success',
  );

  const text = computed<UploadItemLabels>(() => ({
    ...locale.value.uploadItem,
    confirmDeleteCancel: locale.value.common.cancel,
    ...props.labels,
  }));

  const busy = computed(() =>
    ['pending', 'uploading', 'deleting'].includes(props.status),
  );

  const percentShown = computed(() =>
    Math.min(100, Math.max(0, Math.round(Number(props.percentage) || 0))),
  );

  const statusText = computed(() => {
    if (props.message) {
      return props.message;
    }

    switch (props.status) {
      case 'pending':
        return text.value.pending;

      case 'uploading':
        return `${percentShown.value}%`;

      case 'success':
        return text.value.success;

      case 'error':
        return text.value.error;

      case 'deleting':
        return text.value.deleting;

      default:
        return '';
    }
  });

  /** Said once when the outcome arrives; the percentage is not read out. */
  const announcement = computed(() =>
    props.status === 'success' || props.status === 'error'
      ? `${props.name}: ${statusText.value}`
      : '',
  );

  const bar = computed(() => {
    if (props.status === 'uploading') {
      return { percentage: percentShown.value, color: 'neutral' as const };
    }

    // Both outcomes draw it full: a bar that vanishes on completion takes
    // the outcome with it.
    if (props.status === 'success') {
      return { percentage: 100, color: 'success' as const };
    }

    if (props.status === 'error') {
      return { percentage: 100, color: 'error' as const };
    }

    return null;
  });

  const mainLabel = computed(() => {
    switch (props.status) {
      case 'uploading':
        return text.value.cancel(props.name);

      case 'deleting':
        return text.value.removing(props.name);

      case 'success':

      case 'error':
        return text.value.delete(props.name);

      default:
        return text.value.remove(props.name);
    }
  });

  const rootRef = ref<HTMLLIElement | null>(null);
  const mainRef = ref<HTMLButtonElement | null>(null);
  /** A button of this item was pressed: keep the focus in the item. */
  let pressed = false;

  function act(what: 'remove' | 'cancel' | 'retry'): void {
    pressed = true;

    if (what === 'remove') {
      emit('remove');
    } else if (what === 'cancel') {
      emit('cancel');
    } else {
      emit('retry');
    }
  }

  function onMain(): void {
    // The popconfirm asks first, and its Delete does it.
    if (props.status === 'deleting' || asks.value) {
      return;
    }

    act(props.status === 'uploading' ? 'cancel' : 'remove');
  }

  // Retry goes away once the upload restarts: the focus moves to the
  // item's other button instead of falling to the page.
  watch(
    () => props.status,
    async () => {
      await nextTick();

      if (pressed && !rootRef.value?.contains(document.activeElement)) {
        mainRef.value?.focus();
      }

      pressed = false;
    },
  );

  // A row taken off the list while focus is in it hands the focus to the
  // next row, or the one before.
  onBeforeUnmount(() => {
    const root = rootRef.value;

    if (!root?.contains(document.activeElement)) {
      return;
    }

    const next = (root.nextElementSibling ??
      root.previousElementSibling) as HTMLElement | null;

    next?.querySelector<HTMLElement>('.c-upload-item__act:last-child')?.focus();
  });
</script>

<template>
  <li
    ref="rootRef"
    class="c-upload-item"
    :class="`c-upload-item--${status}`"
    :aria-busy="busy || undefined"
  >
    <div class="c-upload-item__top">
      <CIcon
        class="c-upload-item__icon"
        name="file"
        size="inherit"
      />
      <a
        v-if="href"
        class="c-upload-item__name c-upload-item__name--link"
        :href="href"
        ><CEllipsis>{{ name }}</CEllipsis></a
      >
      <CEllipsis
        v-else
        class="c-upload-item__name"
        >{{ name }}</CEllipsis
      >

      <div class="c-upload-item__actions">
        <button
          v-if="status === 'error'"
          type="button"
          class="c-upload-item__act c-upload-item__act--retry"
          :aria-label="text.retry(name)"
          @click="act('retry')"
        >
          <CIcon
            name="refresh"
            size="inherit"
          />
        </button>
        <!-- One button whatever the status, so focus stays on it as the
             status changes. Busy, it stays focusable and says so. -->
        <CPopconfirm
          :title="text.confirmDelete(name)"
          :confirm-text="text.confirmDeleteOk"
          :cancel-text="text.confirmDeleteCancel"
          danger
          placement="top-end"
          :disabled="!asks"
          @confirm="act('remove')"
        >
          <button
            ref="mainRef"
            type="button"
            class="c-upload-item__act"
            :class="{ 'c-upload-item__act--danger': status !== 'deleting' }"
            :aria-label="mainLabel"
            :aria-disabled="status === 'deleting' || undefined"
            :aria-busy="status === 'deleting' || undefined"
            @click="onMain"
          >
            <!-- Busy, it keeps its glyph, dimmed: the one spinner is the
                 status's, by "Deleting". -->
            <CIcon
              :name="status === 'uploading' ? 'x' : 'trash'"
              size="inherit"
            />
          </button>
        </CPopconfirm>
      </div>
    </div>

    <div
      v-if="size !== undefined || statusText"
      class="c-upload-item__bottom"
    >
      <span class="c-upload-item__size">{{
        size !== undefined ? formatBytes(size) : ''
      }}</span>
      <span
        v-if="statusText"
        class="c-upload-item__status"
        :aria-hidden="status === 'uploading' || undefined"
      >
        <CSpinner
          v-if="status === 'pending' || status === 'deleting'"
          size="inherit"
          class="c-upload-item__spinner"
        />
        <CIcon
          v-else-if="status === 'success'"
          name="check-circle"
          size="inherit"
          class="c-upload-item__glyph"
        />
        <CIcon
          v-else-if="status === 'error'"
          name="x-circle"
          size="inherit"
          class="c-upload-item__glyph"
        />
        {{ statusText }}
      </span>
    </div>

    <CProgress
      v-if="bar"
      class="c-upload-item__progress"
      size="xs"
      flush
      :percentage="bar.percentage"
      :color="bar.color"
      :processing="status === 'uploading'"
      :aria-label="name"
    />

    <span
      class="c-visually-hidden"
      aria-live="polite"
      >{{ announcement }}</span
    >
  </li>
</template>

<style scoped>
  .c-upload-item {
    position: relative;
    padding: var(--upload-item-pad);
    overflow: hidden;
    border: var(--upload-item-border);
    border-radius: var(--upload-item-radius);
  }

  .c-upload-item__top {
    display: flex;
    gap: var(--upload-item-gap);
    align-items: center;
  }

  .c-upload-item__icon {
    flex: none;
    font-size: var(--upload-item-icon);
    color: var(--upload-item-icon-fg);
  }

  .c-upload-item__name {
    min-width: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    font-weight: 500;
    color: var(--upload-item-name-fg);
  }

  .c-upload-item__name--link {
    text-decoration: none;
  }

  .c-upload-item__name--link:hover {
    color: var(--upload-item-link-hover-fg);
  }

  .c-upload-item__name--link:focus-visible {
    border-radius: var(--radius-sm);
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-upload-item__actions {
    display: flex;
    flex: none;
    gap: var(--upload-actions-gap);
    align-items: center;
    margin-left: auto;
  }

  /* The icon button at its smallest: ghost until hovered, tinted by what
     it does. */
  .c-upload-item__act {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--upload-act-size);
    height: var(--upload-act-size);
    padding: 0;
    font-size: var(--upload-act-icon);
    color: var(--upload-act-fg);
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--upload-act-radius);
    transition:
      background-color var(--dur-base) var(--ease-precise),
      color var(--dur-base) var(--ease-precise);
  }

  .c-upload-item__act:hover:not([aria-disabled='true']) {
    background: var(--upload-act-hover-bg);
    outline: var(--upload-act-hover-outline);
    outline-offset: var(--upload-act-hover-outline-offset);
  }

  .c-upload-item__act--danger:hover:not([aria-disabled='true']) {
    color: var(--upload-act-danger);
  }

  .c-upload-item__act--retry:hover:not([aria-disabled='true']) {
    color: var(--upload-act-retry);
  }

  .c-upload-item__act:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-in);
  }

  .c-upload-item__act[aria-disabled='true'] {
    color: var(--upload-act-disabled-fg);
    cursor: progress;
  }

  /* Indented to the name, not to the icon: size and status belong to the
     file name. */
  .c-upload-item__bottom {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    min-height: var(--upload-bottom-min-h);
    padding-left: calc(var(--upload-item-icon) + var(--upload-item-gap));
  }

  .c-upload-item__size {
    flex: none;
    white-space: nowrap;
  }

  .c-upload-item__size,
  .c-upload-item__status {
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    color: var(--upload-item-meta-fg);
  }

  .c-upload-item__status {
    display: flex;
    gap: var(--upload-status-gap);
    align-items: center;
    min-width: 0;
    text-align: right;
  }

  .c-upload-item__glyph {
    flex: none;
    font-size: var(--upload-status-icon);
  }

  .c-upload-item__spinner {
    flex: none;
    font-size: var(--upload-status-spinner);
  }

  .c-upload-item--success .c-upload-item__status {
    color: var(--upload-success-fg);
  }

  .c-upload-item--error .c-upload-item__status {
    color: var(--upload-error-fg);
  }

  /* Pinned to the bottom edge inside the item's corners: progress reads
     as a property of the row, not a widget under it. */
  .c-upload-item__progress {
    /* The bar's own frame gives way to one rule on top (HC): the item's
       border already draws the other three sides. */
    --progress-frame: none;
    --progress-frame-w: 0px;

    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    border-top: var(--upload-progress-rule);
  }

  @media (prefers-reduced-motion: reduce) {
    .c-upload-item__act {
      transition: none;
    }
  }
</style>
