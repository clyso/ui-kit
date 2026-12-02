import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/**
 * The element's width, kept up to date: a chart is drawn at the size it is
 * shown, so its text never scales.
 */
export function useWidth(element: Ref<HTMLElement | null>, fallback: number) {
  const width = ref(fallback);
  let observer: ResizeObserver | undefined;

  onMounted(() => {
    const el = element.value;

    if (!el) {
      return;
    }

    width.value = el.clientWidth || fallback;

    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        width.value = el.clientWidth || fallback;
      });
      observer.observe(el);
    }
  });

  onBeforeUnmount(() => observer?.disconnect());

  return width;
}
