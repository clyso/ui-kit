import { ErrorCodes, handleError, type ComponentInternalInstance } from 'vue';

/**
 * An error of the app's own handler (a confirm whose promise rejected),
 * sent on as Vue sends the error of a component's event handler: to the
 * `errorCaptured` hooks of the components above, then to the app's
 * `errorHandler`, or else to the console, so it is never lost. It never
 * throws: the component stays as it was, a dialog open for another try.
 * `where` names the handler when reporting itself fails.
 */
export function reportError(
  error: unknown,
  instance: ComponentInternalInstance | null,
  where: string,
): void {
  try {
    // `false`: with nothing above to take it, logged, not thrown (Vue's
    // development build throws an unhandled error by default).
    handleError(error, instance, ErrorCodes.COMPONENT_EVENT_HANDLER, false);
  } catch (thrown) {
    // A hook or the app's `errorHandler` threw, or the app asked Vue to
    // throw what is unhandled in production: logged, never thrown into
    // the component.
    // eslint-disable-next-line no-console
    console.error(`${where}:`, thrown);
  }
}
