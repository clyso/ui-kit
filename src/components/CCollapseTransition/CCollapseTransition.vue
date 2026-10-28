<script setup lang="ts">
  // Attributes (a class, a margin) go to the block that opens, so its own
  // spacing folds with it.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /**
     * Whether the content is there. It slides open from the top and closes
     * the same way; while closed it is not rendered.
     */
    show?: boolean;
  }

  withDefaults(defineProps<Props>(), {
    show: true,
  });

  defineSlots<{
    /** What opens and closes. */
    default?: () => unknown;
  }>();

  // CSS cannot transition from `auto`, so the block's own height is measured
  // and used as a `max-height` for the length of the transition. A cap, not
  // a height: content that changes meanwhile is not cut to a stale number.
  function onEnter(element: Element): void {
    const box = element as HTMLElement;

    // Measured with the transition off and the folded padding let out, or
    // the height comes out short and the block jumps at the end.
    box.style.transition = 'none';
    box.classList.remove('c-collapse-enter-from');

    const height = box.offsetHeight;

    box.classList.add('c-collapse-enter-from');

    box.style.maxHeight = '0';
    void box.offsetHeight;
    box.style.transition = '';
    box.style.maxHeight = `${height}px`;
  }

  function onBeforeLeave(element: Element): void {
    const box = element as HTMLElement;

    box.style.maxHeight = `${box.offsetHeight}px`;
    void box.offsetHeight;
  }

  function onLeave(element: Element): void {
    (element as HTMLElement).style.maxHeight = '0';
  }

  function release(element: Element): void {
    (element as HTMLElement).style.maxHeight = '';
  }
</script>

<template>
  <Transition
    name="c-collapse"
    @enter="onEnter"
    @after-enter="release"
    @enter-cancelled="release"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="release"
    @leave-cancelled="release"
  >
    <div
      v-if="show"
      v-bind="$attrs"
      class="c-collapse-transition"
    >
      <slot></slot>
    </div>
  </Transition>
</template>

<style scoped>
  /* Border-box, so padding put on the block stays inside its width. */
  .c-collapse-transition {
    box-sizing: border-box;
    width: 100%;
  }

  /* The block's margins and padding fold with its height, so nothing around
     it jumps and a padded block closes to nothing. */
  .c-collapse-enter-active,
  .c-collapse-leave-active {
    overflow: hidden;
  }

  .c-collapse-enter-active {
    transition:
      max-height var(--dur-slow) var(--ease-precise),
      margin var(--dur-slow) var(--ease-precise),
      padding var(--dur-slow) var(--ease-precise),
      opacity var(--dur-slow) var(--ease-precise);
  }

  .c-collapse-leave-active {
    transition:
      max-height var(--dur-slow) var(--ease-precise),
      margin var(--dur-slow) var(--ease-precise),
      padding var(--dur-slow) var(--ease-precise),
      opacity var(--dur-slow) var(--ease-precise);
  }

  /* !important beats the margin the user puts on the block, which is as
     specific as this rule and loaded after it. */
  .c-collapse-enter-from,
  .c-collapse-leave-to {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    opacity: 0;
  }
</style>
