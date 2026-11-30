import type { ComponentInternalInstance } from 'vue';

/**
 * An error of the app's own handler (a confirm whose promise rejected): to
 * the app's `errorHandler`, as Vue sends a handler's error, or else to the
 * console, so it is never lost. The component stays as it was: a dialog
 * open for another try.
 */
export function reportError(
  error: unknown,
  instance: ComponentInternalInstance | null,
  where: string,
): void {
  const handler = instance?.appContext.config.errorHandler;

  if (handler) {
    handler(error, instance?.proxy ?? null, where);
  } else {
    // As Vue does with a handler's error when the app has no errorHandler.
    // eslint-disable-next-line no-console
    console.error(error);
  }
}
