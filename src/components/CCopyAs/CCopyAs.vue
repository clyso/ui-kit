<script setup lang="ts">
  import { computed, ref } from 'vue';
  import type { HTMLAttributes } from 'vue';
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
     * The same action written for other tools, already filled in with the
     * form's values: chorusctl, curl, kubectl, Terraform.
     */
    formats: CopyFormat[];

    /** The button's text: "Copy as". */
    label?: string;

    /** The tooltip for a moment once the code is on the clipboard. */
    copiedText?: string;

    /**
     * The tooltip for a moment when the browser refused the clipboard (no
     * permission, not a secure page).
     */
    failedText?: string;

    /** The size of the buttons it sits beside, as `CButton`'s. */
    size?: 'sm' | 'md';

    /** Shown, not usable: the form is not valid yet. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: 'Copy as',
    copiedText: 'Copied',
    failedText: 'Couldn’t copy',
    size: 'md',
    disabled: false,
  });

  const emit = defineEmits<{
    /** The format's code was put on the clipboard. */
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

  const tip = computed(() =>
    state.value === 'failed' ? props.failedText : props.copiedText,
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
          {{ label }}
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
