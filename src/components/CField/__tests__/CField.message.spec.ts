import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CInput from '../../CInput/CInput.vue';
import CField from '../CField.vue';

// An error in place of the hint, or the hint back, slides the message to
// its new height, held until the slide ends. jsdom lays nothing out and
// runs no transition: the message is as tall as the height set on it, else
// as its text is long; the slide's time comes from a style of the test, and
// each slide the browser would run is one the test ends or stops.
describe('CField: a message replaced by one of another height', () => {
  let style: HTMLStyleElement;
  // The message's height each time it was measured: a slide starts from a
  // height drawn, not one only set.
  let drawn: string[];
  let slides: { end: () => void; stop: () => void }[];

  beforeEach(() => {
    drawn = [];
    slides = [];
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        if (!this.classList.contains('c-field__message')) {
          return 0;
        }

        drawn.push(this.style.height);

        return this.style.height
          ? parseFloat(this.style.height)
          : (this.textContent ?? '').trim().length;
      },
    );
    Object.defineProperty(Element.prototype, 'getAnimations', {
      configurable: true,
      value(this: HTMLElement) {
        if (!this.style.height || this.style.transition) {
          return [];
        }

        let end = () => {};
        let stop = () => {};
        const finished = new Promise<void>((resolve, reject) => {
          end = resolve;
          stop = () => reject(new DOMException('', 'AbortError'));
        });

        finished.catch(() => undefined);
        slides.push({ end, stop });

        return [{ transitionProperty: 'height', finished }];
      },
    });
    vi.stubGlobal('requestAnimationFrame', (step: FrameRequestCallback) => {
      step(0);

      return 0;
    });
    style = document.createElement('style');
    style.textContent = '.c-field__message { transition-duration: 0.2s; }';
    document.head.append(style);
  });

  afterEach(() => {
    style.remove();
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function field() {
    const wrapper = mount(CField, {
      props: { label: 'Name', hint: 'Short' },
      slots: { default: () => h(CInput) },
      attachTo: document.body,
    });

    await nextTick();
    drawn = [];

    return wrapper;
  }

  const height = (wrapper: Awaited<ReturnType<typeof field>>) =>
    (wrapper.find('.c-field__message').element as HTMLElement).style.height;

  // The hint is out of flow under the error, still in the text here: the
  // message goes from 5 to 24.
  it('draws the start, holds the end while it slides, lets it go', async () => {
    const wrapper = await field();

    await wrapper.setProps({ error: 'A much longer error' });
    await flushPromises();

    expect(drawn).toContain('5px');
    expect(height(wrapper)).toBe('24px');

    slides.at(-1)?.end();
    await flushPromises();

    // Let go: a message that wraps later, in a narrower field, is not cut.
    expect(height(wrapper)).toBe('');
    wrapper.unmount();
  });

  it('slides back when the hint returns, and lets go', async () => {
    const wrapper = await field();

    await wrapper.setProps({ error: 'A much longer error' });
    await flushPromises();
    slides.at(-1)?.end();
    await flushPromises();
    drawn = [];

    await wrapper.setProps({ error: undefined });
    await flushPromises();

    expect(drawn).toContain('24px');
    expect(height(wrapper)).toBe('5px');

    slides.at(-1)?.end();
    await flushPromises();

    expect(height(wrapper)).toBe('');
    wrapper.unmount();
  });

  // Stopped part-way: the field hidden, or the message gone with it.
  it('lets go of a slide stopped part-way', async () => {
    const wrapper = await field();

    await wrapper.setProps({ error: 'A much longer error' });
    await flushPromises();
    slides.at(-1)?.stop();
    await flushPromises();

    expect(height(wrapper)).toBe('');
    wrapper.unmount();
  });

  it('a slide replaced part-way does not let go of the next', async () => {
    const wrapper = await field();

    await wrapper.setProps({ error: 'A much longer error' });
    await flushPromises();

    const first = slides.at(-1);

    await wrapper.setProps({ error: 'An even longer error, of two lines' });
    await flushPromises();
    first?.stop();
    await flushPromises();

    expect(slides).toHaveLength(2);
    expect(height(wrapper)).toBe('39px');

    slides.at(-1)?.end();
    await flushPromises();

    expect(height(wrapper)).toBe('');
    wrapper.unmount();
  });

  // Under reduced motion no transition runs and no `transitionend` comes:
  // a height held for one would stay.
  it('holds no height where nothing slides', async () => {
    style.textContent = '.c-field__message { transition-duration: 0s; }';

    const wrapper = await field();

    await wrapper.setProps({ error: 'A much longer error' });
    await flushPromises();

    expect(height(wrapper)).toBe('');
    expect(slides).toHaveLength(0);
    wrapper.unmount();
  });
});
