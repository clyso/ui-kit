<script setup lang="ts">
  import { computed } from 'vue';
  import type { ButtonSize } from '../../types/button';
  import type { CopyButtonVariant } from '../../types/copy-button';
  import CButton from '../CButton/CButton.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';
  import CopyGlyph from './CopyGlyph.vue';
  import { useCopyState } from './useCopyState';

  interface Props {
    /** What goes on the clipboard: a command, a key, an id. */
    value: string;

    /**
     * What the button says, never changed by a click. With `iconOnly`, its
     * accessible name and its tooltip.
     */
    label?: string;

    /** The tooltip for a moment once the value is on the clipboard. */
    copiedLabel?: string;

    /**
     * The tooltip for a moment when the browser refused the clipboard (no
     * permission, the page not focused): copy it by hand.
     */
    failedLabel?: string;

    /**
     * The icon alone, `label` its accessible name and its tooltip: beside a
     * value in a dense row, a field's end.
     */
    iconOnly?: boolean;

    /** As `CButton`'s: `xs` in table rows, `sm` beside a value, `md` follows the density. */
    size?: ButtonSize;

    /**
     * `tertiary`, a soft fill (the default); `secondary`, framed; `ghost`,
     * nothing until the pointer is on it, in a strip or a row.
     */
    variant?: CopyButtonVariant;

    /** Shown, not usable: nothing to copy yet. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: 'Copy',
    copiedLabel: 'Copied',
    failedLabel: 'Couldn’t copy',
    iconOnly: false,
    size: 'sm',
    variant: 'tertiary',
    disabled: false,
  });

  const emit = defineEmits<{
    /** The value was put on the clipboard. Not emitted when the browser refused. */
    copy: [value: string];
  }>();

  const { state, copy: copyNow } = useCopyState();

  // The tooltip: the label on hover of an icon alone, the result after a
  // click. A button with words says nothing on hover: the words are there.
  const tip = computed(() =>
    state.value === 'copied'
      ? props.copiedLabel
      : state.value === 'failed'
        ? props.failedLabel
        : props.iconOnly
          ? props.label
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
      :open="state !== 'idle'"
    >
      <CButton
        :variant="variant"
        :size="size"
        :disabled="disabled"
        :label="iconOnly ? label : undefined"
        @click="copy"
      >
        <template #icon>
          <CopyGlyph :state="state" />
        </template>
        <template v-if="!iconOnly">{{ label }}</template>
      </CButton>
    </CTooltip>
    <!-- The result, said once to a screen reader: the tooltip only shows. -->
    <span
      class="c-copy-button__status"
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

  .c-copy-button__status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
