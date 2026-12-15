import {
  onBeforeUnmount,
  onMounted,
  watch,
  type Ref,
  type WatchSource,
} from 'vue';

/**
 * Keeps `height` at what a chart's plot gets when the chart fills its
 * container (a card in a dashboard's block): the container's inner
 * height, less what else stands in it and the chart's own title and
 * legend. `null` until measured, or when `on` is off. `current` is the
 * plot's height as drawn. The container's height must come from outside
 * it, not from the chart, as a block's card gives it.
 */
export function useFillHeight(
  element: Ref<HTMLElement | null>,
  on: WatchSource<boolean>,
  current: Readonly<Ref<number>>,
  height: Ref<number | null>,
): void {
  let observer: ResizeObserver | undefined;
  // A length in px, 0 for what is not one.
  const px = (value: string) => parseFloat(value) || 0;

  function measure(): void {
    const el = element.value;
    const parent = el?.parentElement;

    if (!el || !parent) {
      return;
    }

    const style = getComputedStyle(parent);
    const inner =
      parent.clientHeight - px(style.paddingTop) - px(style.paddingBottom);
    let others = 0;

    for (const sibling of parent.children) {
      if (sibling === el || !(sibling instanceof HTMLElement)) {
        continue;
      }

      const own = getComputedStyle(sibling);

      if (own.position === 'absolute' || own.position === 'fixed') {
        continue;
      }

      others += sibling.offsetHeight + px(own.marginTop) + px(own.marginBottom);
    }

    // The chart's title and legend: all of it but the plot.
    const head = el.offsetHeight - current.value;
    const next = Math.floor(inner - others - head);

    if (Number.isFinite(next) && next !== height.value) {
      height.value = next;
    }
  }

  function stop(): void {
    observer?.disconnect();
    observer = undefined;
    height.value = null;
  }

  function start(): void {
    const el = element.value;

    if (!el?.parentElement || typeof ResizeObserver === 'undefined') {
      return;
    }

    observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(el.parentElement);
    measure();
  }

  onMounted(() => {
    watch(
      on,
      (value) => {
        stop();

        if (value) {
          start();
        }
      },
      { immediate: true },
    );
  });

  onBeforeUnmount(stop);
}
