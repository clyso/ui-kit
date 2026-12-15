import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CAnchor from '../CAnchor.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const ITEMS = [
  { id: 'a-summary', title: 'Summary' },
  {
    id: 'a-health',
    title: 'Health',
    children: [{ id: 'a-drives', title: 'Drives' }],
  },
  { id: 'a-next', title: 'Next' },
];

let box: HTMLElement;
let wrapper: VueWrapper | undefined;
const tops: Record<string, number> = {};

beforeEach(() => {
  box = document.createElement('div');
  box.scrollBy = vi.fn();
  Object.defineProperties(box, {
    scrollTop: { value: 0, writable: true },
    clientHeight: { value: 300 },
    scrollHeight: { value: 2000, writable: true },
  });
  box.getBoundingClientRect = () => ({ top: 100 }) as DOMRect;

  for (const id of ['a-summary', 'a-health', 'a-drives', 'a-next']) {
    const heading = document.createElement('h2');

    heading.id = id;
    heading.tabIndex = -1;
    heading.getBoundingClientRect = () => ({ top: tops[id] ?? 0 }) as DOMRect;
    box.append(heading);
  }
  document.body.append(box);
  Object.assign(tops, {
    'a-summary': 100,
    'a-health': 500,
    'a-drives': 800,
    'a-next': 1200,
  });
  // Run at once, and hand back no frame: the component then counts no
  // frame as pending, as after a real one has run.
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
    run(0);

    return undefined as unknown as number;
  });
});

afterEach(() => {
  wrapper?.unmount();
  box.remove();
  vi.unstubAllGlobals();
});

function mountAnchor(props: Record<string, unknown> = {}): VueWrapper {
  // The first reading comes during the mount, before `mounted` is set.
  const mounted: VueWrapper = mount(CAnchor, {
    attachTo: document.body,
    props: {
      items: ITEMS,
      container: box,
      'onUpdate:modelValue': (modelValue?: string) =>
        void wrapper?.setProps({ modelValue }),
      ...props,
    },
  });

  wrapper = mounted;

  return mounted;
}

const active = (w: VueWrapper) => w.find('[aria-current="location"]').text();

describe('CAnchor', () => {
  it('lists the sections, the children one level deeper', () => {
    const w = mountAnchor();

    expect(w.findAll('a').map((link) => link.text())).toEqual([
      'Summary',
      'Health',
      'Drives',
      'Next',
    ]);
    expect(w.find('.c-anchor__list--nested').text()).toBe('Drives');
  });

  it('lights the section whose heading has passed the top', async () => {
    const w = mountAnchor();

    await nextTick();
    expect(active(w)).toBe('Summary');

    Object.assign(tops, {
      'a-summary': -500,
      'a-health': -100,
      'a-drives': 150,
    });
    box.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(active(w)).toBe('Health');
  });

  it('lights the last section at the very bottom', async () => {
    const w = mountAnchor();

    box.scrollTop = 1700;
    box.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(active(w)).toBe('Next');
  });

  it('does not light the last section when nothing scrolls', async () => {
    (box as { scrollHeight: number }).scrollHeight = 300;
    const w = mountAnchor();

    box.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(active(w)).toBe('Summary');
  });

  it('keeps a clicked section lit while the page scrolls to it', async () => {
    const w = mountAnchor();

    await w.findAll('a')[3]!.trigger('click');
    Object.assign(tops, { 'a-summary': -200, 'a-health': 150 });
    box.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(active(w)).toBe('Next');

    box.dispatchEvent(new Event('scrollend'));
    box.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(active(w)).toBe('Summary');
  });

  it('scrolls to a section on a click, minus the offset, and leaves the hash alone when asked', async () => {
    const replace = vi.spyOn(history, 'replaceState');
    const w = mountAnchor({ offset: 56, hash: false });

    await w.findAll('a')[2]!.trigger('click');
    expect(box.scrollBy).toHaveBeenCalledWith(
      expect.objectContaining({ top: 800 - 100 - 56 }),
    );
    expect(active(w)).toBe('Drives');
    expect(replace).not.toHaveBeenCalled();
    expect(document.activeElement?.id).toBe('a-drives');
  });

  it('makes a heading focusable to move the focus there', async () => {
    document.getElementById('a-next')!.removeAttribute('tabindex');
    const w = mountAnchor();

    await w.findAll('a')[3]!.trigger('click');
    expect(document.activeElement?.id).toBe('a-next');
  });

  it('puts the section in the address with hash', async () => {
    const replace = vi.spyOn(history, 'replaceState');
    const w = mountAnchor();

    await w.findAll('a')[1]!.trigger('click');
    expect(replace.mock.calls.at(-1)?.[2]).toBe('#a-health');
  });

  it('takes its words from a provided locale', () => {
    wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { anchor: { label: 'Sections' } }),
      },
      slots: { default: () => h(CAnchor, { items: ITEMS, container: box }) },
      attachTo: document.body,
    });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Sections');
  });
});
