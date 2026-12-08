import { onActivated, onBeforeUnmount, onDeactivated, onMounted } from 'vue';

/**
 * A key the whole page answers while the component is in it (⌘K, ?): a
 * `keydown` listener on the window from mount to unmount. A page kept by
 * `<KeepAlive>` and left is deactivated, not unmounted: its keys stop until
 * the page is shown again.
 */
export function usePageKeydown(onKeydown: (event: KeyboardEvent) => void) {
  const listen = () => window.addEventListener('keydown', onKeydown);
  const stop = () => window.removeEventListener('keydown', onKeydown);

  onMounted(listen);
  onActivated(() => {
    stop();
    listen();
  });
  onDeactivated(stop);
  onBeforeUnmount(stop);
}
