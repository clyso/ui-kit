<script setup lang="ts">
  import {
    computed,
    getCurrentInstance,
    ref,
    useId,
    useSlots,
    type StyleValue,
  } from 'vue';
  import { controlAttrs, type InputAttributes } from '../../helpers/attrs';
  import { hasContent } from '../../helpers/slots';
  import { formatBytes } from '../../helpers/bytes';
  import { joinIds, useFieldControl } from '../../composables/useField';
  import type { UploadRejection } from '../../types/upload';
  import CIcon from '../CIcon/CIcon.vue';
  import { useFormState } from '../../composables/useFormState';
  import { useLocale } from '../../i18n/useLocale';

  // Attributes go to the file input: `name`, `capture`, a test id. A class
  // and a style go to the zone, which is what a layout places.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`InputHTMLAttributes`) go to the file `<input>`, `class`
  // and `style` to the `<label>` around it, the area that takes a drop.
  interface Props extends /* @vue-ignore */ Omit<
    InputAttributes,
    'accept' | 'multiple' | 'disabled' | 'readonly' | 'onSelect'
  > {
    /**
     * The file types that are accepted, as in the `accept` attribute of a
     * file input: extensions and MIME types separated by commas (`.pem,.crt`,
     * `image/*`). Dropped files are checked against it too, which the
     * browser does not do on its own.
     */
    accept?: string;

    /**
     * Accepts several files at once, and whole folders dropped on the zone
     * (every file inside, at any depth). When it is off, only one file is
     * taken.
     */
    multiple?: boolean;

    /**
     * Makes a click open the system's folder chooser instead of the file
     * chooser. Every file in the chosen folder is taken, each with its path.
     * A drop still takes both files and folders.
     */
    directory?: boolean;

    /** The largest file size that is accepted, in bytes. */
    maxSize?: number;

    /**
     * How many more files may be added: the room left in the list, not the
     * total. Files beyond it are refused with the reason `count`.
     */
    maxCount?: number;

    /**
     * The main line of text in the zone. When it is left out, the text comes
     * from the current language ("Drag and drop your file here" in English).
     */
    text?: string;

    /**
     * The main line while a file is dragged over the zone. When it is left
     * out, the text comes from the current language ("Drop your file here"
     * in English).
     */
    dropText?: string;

    /**
     * The small line under the main one. When it is left out, it is built
     * from `accept` and `maxSize` in the current language:
     * `.pem · .crt · max 256 KiB`.
     */
    meta?: string;

    /**
     * Turns the zone off: it looks dimmed and takes neither a click nor a drop.
     */
    disabled?: boolean;

    /** The zone looks normal, but it takes neither a click nor a drop. */
    readonly?: boolean;

    /**
     * Marks the zone as wrong: it gets a red border, and screen readers hear
     * that it is invalid (`aria-invalid`). Use it for a zone outside a
     * `CField`; inside a field, the field's `error` does this.
     */
    invalid?: boolean;

    /**
     * The name that screen readers announce for a zone with no field label.
     * Inside a `CField`, the field's label names it.
     */
    ariaLabel?: string;

    /**
     * A function that returns the message for a refused file; the message
     * goes to `v-model:error`. When it is left out, the message comes from
     * the current language ("“bundle.zip” is not an accepted type." in
     * English). Each refused file gets its own line. With more than three
     * lines, the message starts with the number of refused files, shows
     * three lines, and counts the rest ("and 4 more.").
     */
    rejectMessage?: (rejection: UploadRejection) => string;
  }

  const props = withDefaults(defineProps<Props>(), {
    accept: undefined,
    multiple: false,
    directory: false,
    maxSize: undefined,
    maxCount: undefined,
    text: undefined,
    dropText: undefined,
    meta: undefined,
    disabled: false,
    readonly: false,
    invalid: false,
    ariaLabel: undefined,
    rejectMessage: undefined,
  });

  const locale = useLocale();
  const words = computed(() => locale.value.uploadDrop);

  // The form's disabled and read-only states reach the control here.
  const { isDisabled, isReadonly } = useFormState(() => ({
    disabled: props.disabled,
    readonly: props.readonly,
  }));
  // Read-only (its own `readonly` or its form's): the zone shows as usual and takes the
  // focus, but takes no file, dropped or picked.
  const isLocked = computed(() => isDisabled.value || isReadonly.value);

  function refuseInReadonly(event: Event): void {
    if (isReadonly.value) {
      event.preventDefault();
    }
  }

  /**
   * Why the last files were refused, one line per file. It is cleared by
   * the next pick in which every file is accepted. Bind it to the `error`
   * of the `CField`, which shows each line separately. When it is not
   * bound, the zone does not turn red; show the problem yourself from the
   * `reject` event.
   */
  const error = defineModel<string | undefined>('error');

  const emit = defineEmits<{
    /**
     * Emitted with the accepted files, in the order they were picked; start
     * their upload here. `paths` holds the place of each file inside a
     * dropped folder (`certs/eu/ca.pem`), which can serve as an object key;
     * for a file dropped or picked on its own, it is just the file name.
     */
    select: [files: File[], paths: string[]];
    /** Emitted with the refused files and the reason for each. */
    reject: [rejections: UploadRejection[]];
  }>();

  defineSlots<{
    /** Your own content in place of the icon and the two lines of text. */
    default?: () => unknown;
  }>();

  const slots = useSlots();
  // Slots are not reactive, so this is read on every render; an empty slot
  // keeps the zone's own content.
  const hasOwn = (): boolean => hasContent(slots.default?.());
  const field = useFieldControl();
  const metaId = useId();
  const inputRef = ref<HTMLInputElement | null>(null);
  /** dragenter and dragleave fire for every child crossed: count them. */
  const dragDepth = ref(0);
  const dragging = computed(() => dragDepth.value > 0 && !isLocked.value);

  // The zone turns red on its own message only where it is shown: with
  // `v-model:error` unbound, the app says it through `reject` instead.
  const instance = getCurrentInstance();
  const errorBound = (): boolean =>
    instance?.vnode.props?.['onUpdate:error'] !== undefined;

  const isInvalid = computed(
    () =>
      props.invalid ||
      field.fieldInvalid.value ||
      (errorBound() && !!error.value),
  );

  const accepted = computed(() =>
    (props.accept ?? '')
      .split(',')
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean),
  );

  const metaText = computed(() => {
    if (props.meta !== undefined) {
      return props.meta;
    }

    const parts = accepted.value.filter((part) => part.startsWith('.'));

    if (props.maxSize !== undefined) {
      parts.push(words.value.maxSize(formatBytes(props.maxSize)));
    }

    return parts.join(' · ');
  });

  // A folder holds many files: `directory` takes them all, as `multiple`.
  const takesMany = computed(() => props.multiple || props.directory);

  const restText = computed(
    () =>
      props.text ??
      (props.directory
        ? words.value.textFolder
        : takesMany.value
          ? words.value.textMany
          : words.value.text),
  );

  const dropLine = computed(
    () =>
      props.dropText ??
      (takesMany.value ? words.value.dropMany : words.value.drop),
  );

  function typeOk(file: File): boolean {
    if (accepted.value.length === 0) {
      return true;
    }

    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();

    return accepted.value.some((rule) => {
      if (rule.startsWith('.')) {
        return name.endsWith(rule);
      }

      if (rule.endsWith('/*')) {
        return type.startsWith(rule.slice(0, -1));
      }

      return type === rule;
    });
  }

  function defaultMessage({ path, reason }: UploadRejection): string {
    const said = words.value;

    if (reason === 'type') {
      return said.rejectType(path);
    }

    if (reason === 'size') {
      return said.rejectSize(path, formatBytes(props.maxSize ?? 0));
    }

    if (props.maxCount === 0) {
      return said.rejectFull;
    }

    return takesMany.value ? said.rejectTooMany(path) : said.rejectOnlyOne;
  }

  /** Past this many lines the message counts the rest instead. */
  const MAX_LINES = 3;

  // Every file turned down, one line each, the same line said once ("Only
  // one file can be added."). Many: a count first, three lines, the rest
  // counted.
  function rejectionText(rejected: UploadRejection[]): string {
    const message = props.rejectMessage ?? defaultMessage;
    const lines = [...new Set(rejected.map((one) => message(one)))];

    if (lines.length <= MAX_LINES) {
      return lines.join('\n');
    }

    return [
      words.value.rejectedCount(rejected.length),
      ...lines.slice(0, MAX_LINES),
      words.value.rejectedMore(lines.length - MAX_LINES),
    ].join('\n');
  }

  function take(list: FileList | File[] | Picked[] | null | undefined): void {
    // A file from a folder knows its path; one picked alone, its name (or
    // the path under a folder chosen in the dialog).
    const raw: (File | Picked)[] = list
      ? Array.from(list as ArrayLike<File | Picked>)
      : [];
    const files: Picked[] = raw.map((one) =>
      one instanceof File
        ? { file: one, path: one.webkitRelativePath || one.name }
        : one,
    );

    if (isLocked.value || files.length === 0) {
      return;
    }

    const room = Math.min(
      takesMany.value ? Infinity : 1,
      props.maxCount ?? Infinity,
    );
    const taken: Picked[] = [];
    const rejected: UploadRejection[] = [];

    for (const one of files) {
      const { file, path } = one;

      if (!typeOk(file)) {
        rejected.push({ file, path, reason: 'type' });
      } else if (props.maxSize !== undefined && file.size > props.maxSize) {
        rejected.push({ file, path, reason: 'size' });
      } else if (taken.length >= room) {
        rejected.push({ file, path, reason: 'count' });
      } else {
        taken.push(one);
      }
    }

    if (rejected.length > 0) {
      error.value = rejectionText(rejected);
      emit('reject', rejected);
    } else if (error.value) {
      error.value = undefined;
    }

    if (taken.length > 0) {
      emit(
        'select',
        taken.map(({ file }) => file),
        taken.map(({ path }) => path),
      );
    }
  }

  function onChange(): void {
    const input = inputRef.value;

    take(input?.files);

    // Picking the same file again must fire `change` again.
    if (input) {
      input.value = '';
    }
  }

  function hasFiles(event: DragEvent): boolean {
    return Array.from(event.dataTransfer?.types ?? []).includes('Files');
  }

  function onDragEnter(event: DragEvent): void {
    if (!hasFiles(event)) {
      return;
    }

    event.preventDefault();
    dragDepth.value += 1;
  }

  function onDragOver(event: DragEvent): void {
    if (!hasFiles(event)) {
      return;
    }

    // Without this the browser opens the file instead of dropping it here.
    event.preventDefault();

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = isLocked.value ? 'none' : 'copy';
    }
  }

  function onDragLeave(): void {
    dragDepth.value = Math.max(0, dragDepth.value - 1);
  }

  /** What the operating system leaves in folders; never uploaded. */
  const JUNK = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

  interface Picked {
    file: File;
    path: string;
  }

  function fileOf(entry: FileSystemFileEntry): Promise<File | null> {
    return new Promise((resolve) => entry.file(resolve, () => resolve(null)));
  }

  /** A folder's entries; a reader hands them over in batches. */
  async function entriesOf(
    folder: FileSystemDirectoryEntry,
  ): Promise<FileSystemEntry[]> {
    const reader = folder.createReader();
    const all: FileSystemEntry[] = [];

    for (;;) {
      const batch = await new Promise<FileSystemEntry[]>((resolve) =>
        reader.readEntries(resolve, () => resolve([])),
      );

      if (batch.length === 0) {
        return all;
      }

      all.push(...batch);
    }
  }

  /** Every file under an entry, with its path from the dropped folder. */
  async function walk(entry: FileSystemEntry, into: Picked[]): Promise<void> {
    if (entry.isFile) {
      const file = await fileOf(entry as FileSystemFileEntry);

      if (file && !JUNK.has(file.name)) {
        into.push({ file, path: entry.fullPath.replace(/^\//, '') });
      }

      return;
    }

    if (entry.isDirectory) {
      const children = await entriesOf(entry as FileSystemDirectoryEntry);

      for (const child of children) {
        await walk(child, into);
      }
    }
  }

  async function onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    dragDepth.value = 0;

    if (isLocked.value) {
      return;
    }

    const transfer = event.dataTransfer;
    // Entries are read now: the transfer is emptied once the event is over.
    const entries = Array.from(transfer?.items ?? [])
      .filter((item) => item.kind === 'file')
      .map((item) => ({ item, entry: item.webkitGetAsEntry?.() ?? null }));

    // Files and folders together: a folder is opened and every file in it,
    // at any depth, is taken with its path.
    if (entries.some(({ entry }) => entry?.isDirectory)) {
      const picked: Picked[] = [];

      for (const { item, entry } of entries) {
        if (entry) {
          await walk(entry, picked);
        } else {
          const file = item.getAsFile();

          if (file) {
            picked.push({ file, path: file.name });
          }
        }
      }

      take(picked);

      return;
    }

    take(Array.from(transfer?.files ?? []));
  }

  /**
   * Opens the file chooser. Use it for a button elsewhere on the page that
   * adds files.
   */
  function open(): void {
    inputRef.value?.click();
  }

  defineExpose({ open });
</script>

<template>
  <label
    class="c-upload-drop"
    :class="[
      $attrs.class,
      {
        'c-upload-drop--dragover': dragging,
        'c-upload-drop--invalid': isInvalid,
        'c-upload-drop--disabled': isDisabled,
      },
    ]"
    :style="$attrs.style as StyleValue"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <input
      v-bind="controlAttrs($attrs)"
      :id="field.fieldId.value ?? ($attrs.id as string | undefined)"
      ref="inputRef"
      class="c-upload-drop__input"
      type="file"
      :accept="accept"
      :multiple="takesMany"
      :webkitdirectory="directory || undefined"
      :disabled="isDisabled"
      :required="
        field.fieldRequired.value || ($attrs.required as boolean | undefined)
      "
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="
        joinIds(
          field.fieldDescribedBy.value,
          metaText && !hasOwn() ? metaId : undefined,
          $attrs['aria-describedby'],
        )
      "
      :aria-label="
        field.fieldLabelled.value
          ? undefined
          : (ariaLabel ?? (hasOwn() ? undefined : restText))
      "
      @click="refuseInReadonly"
      @change="onChange"
    />

    <!-- The zone's own text is hidden from the name: the wrapping <label>
         would add all of it to the field's label, and the meta line
         describes the input anyway. Slot content names the zone. -->
    <span
      class="c-upload-drop__content"
      :aria-hidden="hasOwn() ? undefined : 'true'"
    >
      <slot v-if="hasOwn()"></slot>
      <template v-else>
        <CIcon
          class="c-upload-drop__icon"
          :name="dragging ? 'minimize' : 'upload'"
          size="inherit"
        />
        <span class="c-upload-drop__text">{{
          dragging ? dropLine : restText
        }}</span>
        <span
          v-if="metaText"
          :id="metaId"
          class="c-upload-drop__meta"
          >{{ metaText }}</span
        >
      </template>
    </span>
  </label>
</template>

<style scoped>
  .c-upload-drop {
    --_border: var(--upload-drop-border-color);
    --_icon: var(--upload-drop-icon-fg);

    position: relative;
    display: block;
    width: 100%;
    cursor: pointer;
    background: transparent;
    border: var(--upload-drop-border-w) var(--upload-drop-border-style)
      var(--_border);
    border-radius: var(--upload-drop-radius);
    transition:
      background-color var(--dur-base) var(--ease-precise),
      border-color var(--dur-base) var(--ease-precise);
  }

  /* Over the whole zone, so a click anywhere opens the chooser and the
     keyboard reaches it as one control. */
  .c-upload-drop__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
    opacity: 0;
  }

  .c-upload-drop__input::file-selector-button {
    cursor: pointer;
  }

  .c-upload-drop__content {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    min-height: var(--upload-drop-min-h);
    padding: var(--upload-drop-pad);
    text-align: center;
    pointer-events: none;
  }

  .c-upload-drop__icon {
    font-size: var(--upload-drop-icon);
    color: var(--_icon);
    transition: color var(--dur-base) var(--ease-precise);
  }

  .c-upload-drop__text {
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--upload-drop-text-fg);
  }

  .c-upload-drop__meta {
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    color: var(--upload-drop-meta-fg);
  }

  .c-upload-drop:hover,
  .c-upload-drop:active,
  .c-upload-drop--dragover {
    --_border: var(--upload-drop-hover-border);
    --_icon: var(--upload-drop-hover-icon);

    background: var(--upload-drop-hover-bg);
  }

  .c-upload-drop:has(.c-upload-drop__input:focus-visible) {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-upload-drop--invalid,
  .c-upload-drop--invalid:hover {
    --_border: var(--upload-drop-error-border);
    --_icon: var(--upload-drop-error-border);

    border-width: var(--upload-drop-error-border-w);
    border-style: var(--upload-drop-error-border-style);
  }

  .c-upload-drop--invalid:has(.c-upload-drop__input:focus-visible) {
    box-shadow: var(--ring-out-error);
  }

  /* Disabled drops the hover look entirely rather than dimming it. */
  .c-upload-drop--disabled,
  .c-upload-drop--disabled:hover,
  .c-upload-drop--disabled:active {
    --_border: var(--upload-drop-border-color);
    --_icon: var(--upload-drop-disabled-fg, var(--upload-drop-icon-fg));

    cursor: not-allowed;
    background: transparent;
    border-style: var(--upload-drop-disabled-border-style);
    opacity: var(--upload-drop-disabled-opacity);
  }

  .c-upload-drop--disabled .c-upload-drop__input {
    cursor: not-allowed;
  }

  .c-upload-drop--disabled .c-upload-drop__text {
    color: var(--upload-drop-disabled-fg, var(--upload-drop-text-fg));
  }

  .c-upload-drop--disabled .c-upload-drop__meta {
    color: var(--upload-drop-disabled-fg, var(--upload-drop-meta-fg));
  }

  @media (prefers-reduced-motion: reduce) {
    .c-upload-drop,
    .c-upload-drop__icon {
      transition: none;
    }
  }
</style>
