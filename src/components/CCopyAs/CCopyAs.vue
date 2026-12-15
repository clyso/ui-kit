<script setup lang="ts">
  import { computed, ref } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type { Key } from '../../types/key';
  import type { CopyFormat } from '../../types/copy-as';
  import type { DropdownOption } from '../../types/dropdown';
  import CButton from '../CButton/CButton.vue';
  import CopyGlyph from '../CCopyButton/CopyGlyph.vue';
  import { useCopyState } from '../CCopyButton/useCopyState';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onCopy'> {
    /**
     * The formats to offer: the same operation written for other tools, such
     * as chorusctl, curl, kubectl or Terraform, already filled in with the
     * form's values. When the list is empty, the button is disabled.
     */
    formats: CopyFormat[];

    /** The text of the button. When left out, the locale's text is used ("Copy as" in English). */
    label?: string;

    /**
     * The tooltip shown for a moment after the code is copied. When left
     * out, the locale's text is used ("Copied" in English).
     */
    copiedText?: string;

    /**
     * The tooltip shown for a moment when the browser did not allow access
     * to the clipboard (no permission, or the page is not secure). When
     * left out, the locale's text is used ("Couldn’t copy" in English).
     */
    failedText?: string;

    /** The size, as in `CButton`. Match it to the buttons next to it. */
    size?: 'sm' | 'md';

    /** The button is shown but cannot be clicked, for example while the form is not valid yet. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    copiedText: undefined,
    failedText: undefined,
    size: 'md',
    disabled: false,
  });

  const emit = defineEmits<{
    /** A format's code was copied to the clipboard. Receives the format. */
    copy: [format: CopyFormat];
  }>();

  const options = computed<DropdownOption[]>(() =>
    props.formats.map((each) => ({
      key: each.key,
      label: each.label,
      description: each.description,
    })),
  );

  const root = ref<HTMLElement | null>(null);
  // The outcome in a tooltip for a moment, as `CCopyButton` says it.
  const { state, copy: copyNow } = useCopyState();
  const open = ref(false);

  const locale = useLocale();
  const buttonText = computed(() => props.label ?? locale.value.copyAs.label);
  const tip = computed(() =>
    state.value === 'failed'
      ? (props.failedText ?? locale.value.common.copyFailed)
      : (props.copiedText ?? locale.value.common.copied),
  );

  async function copy(chosen: CopyFormat | undefined): Promise<void> {
    if (!chosen || props.disabled) {
      return;
    }

    if (await copyNow(chosen.code, root.value)) {
      emit('copy', chosen);
    }
  }

  // Picking a format copies it at once; nothing stays chosen.
  function pick(key: Key): void {
    void copy(props.formats.find((each) => each.key === key));
  }
</script>

<template>
  <span
    ref="root"
    class="c-copy-as"
  >
    <!-- One button and a menu of the formats: picking one copies it; the
         icon and a tooltip say so, as on `CCopyButton`. -->
    <CTooltip
      :content="tip"
      :show="state !== 'idle'"
      :disabled="state === 'idle'"
    >
      <CDropdown
        v-model:show="open"
        :options="options"
        placement="bottom-start"
        @select="pick"
      >
        <CButton
          class="c-copy-as__button"
          :size="size"
          :disabled="disabled || formats.length === 0"
        >
          <template #icon>
            <CopyGlyph :state="state" />
          </template>
          {{ buttonText }}
        </CButton>
      </CDropdown>
    </CTooltip>
    <span
      class="c-visually-hidden"
      role="status"
      >{{ state === 'idle' ? '' : tip }}</span
    >
  </span>
</template>

<style scoped>
  .c-copy-as {
    position: relative;
    display: inline-flex;
    max-width: 100%;
  }

  /* The button fills the box, which hugs it unless its place stretches it
     as it would a lone `CButton`: in a drawer's footer it is as wide as
     the actions above and below it. */
  .c-copy-as > .c-copy-as__button {
    flex: 1 1 auto;
  }
</style>
