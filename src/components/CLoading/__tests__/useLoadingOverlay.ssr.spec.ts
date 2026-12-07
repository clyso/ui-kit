// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createSSRApp, defineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { useDelayedShow } from '../useLoadingOverlay';

describe('useDelayedShow, rendered on a server', () => {
  it('draws the block as it stands and leaves no timer behind', async () => {
    const timer = vi.spyOn(globalThis, 'setTimeout');
    const app = createSSRApp(
      defineComponent({
        setup() {
          const shown = useDelayedShow(
            () => true,
            () => 300,
          );

          return () => h('p', shown.value ? 'busy' : 'idle');
        },
      }),
    );

    expect(await renderToString(app)).toBe('<p>idle</p>');
    // Nothing would clear it: a server never unmounts.
    expect(timer.mock.calls.filter(([, ms]) => ms === 300)).toEqual([]);
    timer.mockRestore();
  });
});
