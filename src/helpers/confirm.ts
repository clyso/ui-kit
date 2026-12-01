import type { ComponentInternalInstance, Ref } from 'vue';
import { reportError } from './reportError';

/**
 * Whether a confirm handler declined: it returned `false`, or a promise
 * that resolved to `false`. The question stays open and nothing is
 * reported or logged: the app said no on purpose.
 */
export function declined(result: unknown): result is false {
  return result === false;
}

/**
 * Runs a confirm handler (`@confirm` of `CDialog` and `CPopconfirm`) and
 * calls `close` when it went through: at once, or when the promise it
 * returned resolves; `busy` is on while that promise runs. A rejected
 * promise keeps the question open for another try and its error is
 * reported; `false` keeps it open with nothing reported.
 */
export async function runConfirm(
  handler: (() => unknown) | undefined,
  busy: Ref<boolean>,
  close: () => void,
  instance: ComponentInternalInstance | null,
  where: string,
): Promise<void> {
  const result = handler?.();

  if (result instanceof Promise) {
    busy.value = true;

    try {
      if (declined(await result)) {
        return;
      }
    } catch (error) {
      reportError(error, instance, where);

      return;
    } finally {
      busy.value = false;
    }
  } else if (declined(result)) {
    return;
  }

  close();
}
