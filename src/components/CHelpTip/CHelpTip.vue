<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  import type { PopoverPlacement } from '../../types/popover';
  import CButton from '../CButton/CButton.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CText from '../CText/CText.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** The help: a sentence or three. The default slot takes its place for text with a link. */
    content?: string;

    /**
     * The button's and the panel's accessible name. Name what it helps with
     * where there are several: "Help: quota".
     */
    ariaLabel?: string;

    /** Where the panel opens, from the button. */
    placement?: PopoverPlacement;

    /** The panel's width, so the text does not run on one long line. */
    width?: number | string;
  }

  withDefaults(defineProps<Props>(), {
    content: undefined,
    ariaLabel: 'Help',
    placement: 'top',
    width: 280,
  });

  defineSlots<{
    /** The help with markup, in place of `content`: a link, a key. */
    content?: () => unknown;
  }>();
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
      :aria-label="ariaLabel"
    >
      <!-- Named by `aria-label`, not `label`: an icon-only button's
           `label` is also its `title`, a second, browser tooltip. -->
      <CButton
        class="c-help-tip__button"
        variant="ghost"
        size="xs"
        icon="help-circle"
        :aria-label="ariaLabel"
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
