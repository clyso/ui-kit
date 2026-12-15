<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type { PopoverPlacement } from '../../types/popover';
  import CButton from '../CButton/CButton.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CText from '../CText/CText.vue';

  // Native attributes (`HTMLAttributes`) go to the root `<span>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The help text: one to three sentences. For text with a link, use the
     * `#content` slot instead.
     */
    content?: string;

    /**
     * The accessible name of the button and the panel. Where there are several
     * help tips, name what each one explains: "Help: quota". When left out, the
     * locale's text is used ("Help" in English).
     */
    ariaLabel?: string;

    /** Where the panel opens next to the button. */
    placement?: PopoverPlacement;

    /** The width of the panel, so the text does not run on one long line. */
    width?: number | string;
  }

  const props = withDefaults(defineProps<Props>(), {
    content: undefined,
    ariaLabel: undefined,
    placement: 'top',
    width: 280,
  });

  defineSlots<{
    /**
     * The help with markup, such as a link or a key. Use it instead of
     * `content`.
     */
    content?: () => unknown;
  }>();

  const locale = useLocale();
  const label = computed(() => props.ariaLabel ?? locale.value.helpTip.label);
</script>

<template>
  <!-- A click stays here: in a sortable column's heading or a field's label
       it opens the help, nothing else. -->
  <span
    class="c-help-tip"
    @click.stop
  >
    <CPopover
      trigger="hover"
      :show-delay="400"
      :placement="placement"
      :width="width"
      :aria-label="label"
    >
      <!-- Named by `aria-label`, not `label`: an icon-only button's
           `label` is also its `title`, a second, browser tooltip. -->
      <CButton
        class="c-help-tip__button"
        variant="ghost"
        size="xs"
        icon="help-circle"
        :aria-label="label"
      />
      <template #content>
        <CText
          tag="div"
          size="sm"
        >
          <slot name="content">{{ content }}</slot>
        </CText>
      </template>
    </CPopover>
  </span>
</template>

<style scoped>
  /* Beside a line of text, without making the line taller: the 26 px button
     overhangs it. */
  .c-help-tip {
    display: inline-flex;
    margin: var(--help-tip-overhang) 0;
    margin-inline-start: var(--help-tip-gap);
    vertical-align: middle;
  }

  /* Grey at rest, as quiet as a hint; the ghost button's own hover. */
  .c-help-tip__button {
    --btn-ghost-fg: var(--help-tip-fg);
  }
</style>
