<script setup lang="ts">
  import { computed, ref } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { ButtonSize } from '../../types/button';
  import type { CopyButtonVariant } from '../../types/copy-button';
  import CButton from '../CButton/CButton.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';
  import CopyGlyph from './CopyGlyph.vue';
  import { useCopyState } from './useCopyState';
  import { useLocale } from '../../i18n/useLocale';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onCopy'> {
    /** The text to copy to the clipboard, such as a command, a key or an id. */
    value: string;

    /**
     * The text of the button. It does not change after a click. With
     * `iconOnly`, it is the button's accessible name and its tooltip. When
     * left out, the locale's text is used ("Copy" in English).
     */
    label?: string;

    /**
     * The tooltip shown for a moment after the value is copied. When left
     * out, the locale's text is used ("Copied" in English).
     */
    copiedText?: string;

    /**
     * The tooltip shown for a moment when the browser did not allow access
     * to the clipboard (no permission, or the page is not focused), so the
     * user has to copy by hand. When left out, the locale's text is used
     * ("Couldn’t copy" in English).
     */
    failedText?: string;

    /**
     * Shows only the icon, without text. `label` becomes the accessible name
     * and the tooltip. Use it next to a value in a dense row, or at the end
     * of a field.
     */
    iconOnly?: boolean;

    /** The size, as in `CButton`: `xs` in table rows, `sm` next to a value, `md` follows the density. */
    size?: ButtonSize;

    /**
     * The look of the button. `soft` (the default): a light fill. `outline`:
     * a border. `ghost`: no fill or border until hovered, for a toolbar or a
     * row.
     */
    variant?: CopyButtonVariant;

    /** The button is shown but cannot be clicked, for example when there is nothing to copy yet. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    copiedText: undefined,
    failedText: undefined,
    iconOnly: false,
    size: 'sm',
    variant: 'soft',
    disabled: false,
  });

  const emit = defineEmits<{
    /** The value was copied to the clipboard. Receives the value. It is not emitted when the browser denied access to the clipboard. */
    copy: [value: string];
  }>();

  const { state, copy: copyNow } = useCopyState();

  const locale = useLocale();

  const words = computed(() => ({
    label: props.label ?? locale.value.copyButton.label,
    copied: props.copiedText ?? locale.value.common.copied,
    failed: props.failedText ?? locale.value.common.copyFailed,
  }));

  // The tooltip is open while the pointer or the focus is on the button, and
  // while the result of a copy is said: when that ends under the pointer,
  // the usual tip comes back.
  const pointed = ref(false);

  // The tooltip: the label on hover of an icon alone, the result after a
  // click. A button with words says nothing on hover: the words are there.
  const tip = computed(() =>
    state.value === 'copied'
      ? words.value.copied
      : state.value === 'failed'
        ? words.value.failed
        : props.iconOnly
          ? words.value.label
          : '',
  );

  async function copy(event: MouseEvent): Promise<void> {
    // The fallback's hidden field goes next to the button, not into the
    // body: under an open modal the body is inert.
    const host = (event.currentTarget as HTMLElement | null)?.parentElement;

    if (await copyNow(props.value, host)) {
      emit('copy', props.value);
    }
  }
</script>

<template>
  <span
    class="c-copy-button"
    :class="[`c-copy-button--${state}`, { 'c-copy-button--icon': iconOnly }]"
  >
    <CTooltip
      :content="tip"
      :show="state !== 'idle' || pointed"
      @update:show="pointed = $event"
    >
      <CButton
        :variant="variant"
        :size="size"
        :disabled="disabled"
        :label="iconOnly ? words.label : undefined"
        @click="copy"
      >
        <template #icon>
          <CopyGlyph :state="state" />
        </template>
        <template v-if="!iconOnly">{{ words.label }}</template>
      </CButton>
    </CTooltip>
    <!-- The result, said once to a screen reader: the tooltip only shows. -->
    <span
      class="c-visually-hidden"
      role="status"
      >{{ state === 'idle' ? '' : tip }}</span
    >
  </span>
</template>

<style scoped>
  .c-copy-button {
    position: relative;
    display: inline-flex;
    flex: none;
  }
</style>
