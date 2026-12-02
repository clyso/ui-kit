import { onBeforeUnmount, ref, type Ref } from 'vue';
import { copyText } from '../../helpers/clipboard';

/** How long the tick (or the cross) and its tooltip stay after a copy. */
const SHOWN_MS = 1500;

export type CopyState = 'idle' | 'copied' | 'failed';

/**
 * One copy's outcome, shared by the copy button and the copy-as split
 * button: `copied` or `failed` for a moment, then `idle` again.
 */
export function useCopyState(): {
  state: Ref<CopyState>;
  copy: (text: string, host?: HTMLElement | null) => Promise<boolean>;
} {
  const state = ref<CopyState>('idle');
  let timer: ReturnType<typeof setTimeout> | undefined;

  // The fallback's hidden field goes next to the button, not into the
  // body: under an open modal the body is inert.
  async function copy(
    text: string,
    host?: HTMLElement | null,
  ): Promise<boolean> {
    const done = await copyText(text, host);

    state.value = done ? 'copied' : 'failed';
    clearTimeout(timer);
    timer = setTimeout(() => (state.value = 'idle'), SHOWN_MS);

    return done;
  }

  onBeforeUnmount(() => clearTimeout(timer));

  return { state, copy };
}
