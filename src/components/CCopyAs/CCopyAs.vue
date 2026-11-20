<script setup lang="ts">
  import { computed, onBeforeUnmount, ref } from 'vue';
  import { copyText } from '../../helpers/clipboard';
  import type { CopyFormat } from '../../types/copy-as';
  import type { DropdownOption } from '../../types/dropdown';
  import CButton from '../CButton/CButton.vue';
  import CopyGlyph from '../CCopyButton/CopyGlyph.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';

  interface Props {
    /**
     * The same action written for other tools, already filled in with the
     * form's values: chorusctl, curl, kubectl, Terraform.
     */
    formats: CopyFormat[];

    /** Before the format's name on the button: "Copy as chorusctl". */
    label?: string;

    /** The tooltip for a moment once the code is on the clipboard. */
    copiedLabel?: string;

    /** Accessible name of the arrow that opens the formats. */
    menuLabel?: string;

    /** The size of the buttons it sits beside, as `CButton`'s. */
    size?: 'sm' | 'md';

    /** Shown, not usable: the form is not valid yet. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: 'Copy as',
    copiedLabel: 'Copied',
    menuLabel: 'Choose a format',
    size: 'md',
    disabled: false,
  });

  const emit = defineEmits<{
    /** The format's code was put on the clipboard. */
    copy: [format: CopyFormat];
  }>();

  /** The format the button copies: the last one chosen. Left out, the first. */
  const format = defineModel<string>('format');

  const current = computed(
    () =>
      props.formats.find((each) => each.key === format.value) ??
      props.formats[0],
  );

  const options = computed<DropdownOption[]>(() =>
    props.formats.map((each) => ({
      key: each.key,
      label: each.label,
      description: each.description,
    })),
  );

  const name = computed(() => `${props.label} ${current.value?.label ?? ''}`);

  const root = ref<HTMLElement | null>(null);
  const state = ref<'idle' | 'copied'>('idle');
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy(chosen: CopyFormat | undefined): Promise<void> {
    if (!chosen || props.disabled) {
      return;
    }

    if (!(await copyText(chosen.code, root.value))) {
      return;
    }

    state.value = 'copied';
    emit('copy', chosen);
    clearTimeout(timer);
    timer = setTimeout(() => (state.value = 'idle'), 1500);
  }

  // Picking from the menu copies at once and becomes the button's format.
  function pick(key: string): void {
    format.value = key;
    void copy(props.formats.find((each) => each.key === key));
  }

  onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <span
    ref="root"
    class="c-copy-as"
    role="group"
    :aria-label="label"
  >
    <!-- The label never changes, so the arrow beside it stays put: the
         result is a tick and a tooltip. -->
    <CTooltip
      :content="copiedLabel"
      :open="state === 'copied'"
      :disabled="state === 'idle'"
    >
      <CButton
        class="c-copy-as__main"
        :size="size"
        :disabled="disabled || !current"
        @click="copy(current)"
      >
        <template #icon>
          <CopyGlyph :state="state" />
        </template>
        {{ name }}
      </CButton>
    </CTooltip>
    <span
      class="c-copy-as__status"
      role="status"
      >{{ state === 'copied' ? copiedLabel : '' }}</span
    >
    <CDropdown
      :options="options"
      :value="current?.key ?? null"
      placement="bottom-end"
      @select="pick"
    >
      <CButton
        class="c-copy-as__more"
        :size="size"
        icon="chevron-down"
        :label="menuLabel"
        :disabled="disabled || formats.length < 2"
      />
    </CDropdown>
  </span>
</template>

<style scoped>
  /* One control in two parts: the copy, and the arrow to choose a format. */
  .c-copy-as {
    position: relative;
    display: inline-flex;
    max-width: 100%;
  }

  .c-copy-as__main {
    min-width: 0;
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .c-copy-as__status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .c-copy-as__more {
    margin-inline-start: calc(-1 * var(--bw-hair));
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  /* The focused part's ring is drawn over its neighbour's edge. */
  .c-copy-as__main:focus-visible,
  .c-copy-as__more:focus-visible {
    position: relative;
    z-index: 1;
  }
</style>
