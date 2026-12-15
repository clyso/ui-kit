<script setup lang="ts">
  import { onBeforeUnmount, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';

  // Attributes (a class, a margin) go to the block that opens, so its own
  // spacing folds with it.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its `<div>`, drawn while `show`
  // is on.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * Whether the content is shown. It slides open from the top and closes
     * the same way. While closed, it is not rendered.
     */
    show?: boolean;

    /**
     * Turns off the animation: the content appears and disappears at once.
     * Use it for a change the user did not make, such as a block that opens
     * when the page first loads.
     */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    show: true,
    disabled: false,
  });

  defineSlots<{
    /** The content that opens and closes. */
    default?: () => unknown;
  }>();

  // CSS cannot transition from `auto`, so the block's own height is measured
  // and used as a `max-height` for the length of the transition. While it
  // opens, content that grows raises the cap, so nothing is cut off.
  let entering: HTMLElement | null = null;
  let leaving: HTMLElement | null = null;
  let growth: ResizeObserver | null = null;
  let heightAtCancel: number | undefined;

  const IN_FLIGHT = [
    'paddingTop',
    'paddingBottom',
    'marginTop',
    'marginBottom',
    'opacity',
  ] as const;

  type InFlight = Record<(typeof IN_FLIGHT)[number] | 'maxHeight', string>;

  let leftAt: InFlight | undefined;

  function verticalPadding(box: HTMLElement): number {
    const style = getComputedStyle(box);

    return parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) || 0;
  }

  // The padding is in flight while the block opens: the content's height is
  // what is left of the box's once the padding of the moment is taken off.
  function followGrowth(box: HTMLElement, openPadding: number): void {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    growth = new ResizeObserver(() => {
      const grown = box.scrollHeight - verticalPadding(box) + openPadding;

      if (grown > parseFloat(box.style.maxHeight)) {
        box.style.maxHeight = `${grown}px`;
      }
    });

    for (const child of box.children) {
      growth.observe(child);
    }
  }

  function stopFollowing(): void {
    growth?.disconnect();
    growth = null;
    entering = null;
  }

  // Vue drops the enter classes before it reports the cancel, which ends the
  // transition at its target; the height on screen is read before that.
  // Reopened while it closes, Vue removes the closing block and opens a
  // new one from nothing: where the closing one got to is read first, so
  // the new one opens from there.
  watch(
    () => props.show,
    (show) => {
      heightAtCancel = !show && entering ? entering.offsetHeight : undefined;
      leftAt = show && leaving ? whereItIs(leaving) : undefined;
    },
  );

  function whereItIs(box: HTMLElement): InFlight {
    const style = getComputedStyle(box);

    return {
      maxHeight: `${box.offsetHeight}px`,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      marginTop: style.marginTop,
      marginBottom: style.marginBottom,
      opacity: style.opacity,
    };
  }

  function onEnter(element: Element): void {
    const box = element as HTMLElement;

    // Measured with the transition off and the folded padding let out, or
    // the height comes out short and the block jumps at the end.
    box.style.transition = 'none';
    box.classList.remove('c-collapse-enter-from');

    const height = box.offsetHeight;
    const openPadding = verticalPadding(box);
    const from = leftAt;

    leftAt = undefined;

    const own = IN_FLIGHT.map((name) => box.style[name]);

    if (from) {
      Object.assign(box.style, from);
    } else {
      box.classList.add('c-collapse-enter-from');
      box.style.maxHeight = '0';
    }

    void box.offsetHeight;
    box.style.transition = '';
    box.style.maxHeight = `${height}px`;

    IN_FLIGHT.forEach((name, index) => {
      box.style[name] = own[index] ?? '';
    });

    entering = box;
    followGrowth(box, openPadding);
  }

  function onAfterEnter(element: Element): void {
    stopFollowing();
    release(element);
  }

  // Closing from where the opening got to, not from the full height.
  function onEnterCancelled(element: Element): void {
    const box = element as HTMLElement;

    stopFollowing();
    box.style.maxHeight = `${heightAtCancel ?? box.offsetHeight}px`;
    heightAtCancel = undefined;
  }

  function onBeforeLeave(element: Element): void {
    const box = element as HTMLElement;

    if (!box.style.maxHeight) {
      box.style.maxHeight = `${box.offsetHeight}px`;
    }

    void box.offsetHeight;
  }

  function onLeave(element: Element): void {
    leaving = element as HTMLElement;
    leaving.style.maxHeight = '0';
  }

  function release(element: Element): void {
    if (leaving === element) {
      leaving = null;
    }

    (element as HTMLElement).style.maxHeight = '';
  }

  onBeforeUnmount(stopFollowing);

  // Left out while disabled, with the CSS classes: the block is there or
  // gone in the same render.
  const motion = {
    onEnter,
    onAfterEnter,
    onEnterCancelled,
    onBeforeLeave,
    onLeave,
    onAfterLeave: release,
    onLeaveCancelled: release,
  };
</script>

<template>
  <Transition
    name="c-collapse"
    :css="!disabled"
    v-bind="disabled ? {} : motion"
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
