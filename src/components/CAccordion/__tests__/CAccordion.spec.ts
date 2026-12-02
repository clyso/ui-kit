import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import CAccordionItem from '../../CAccordionItem/CAccordionItem.vue';
import CAccordion from '../CAccordion.vue';

function accordion(props: Record<string, unknown> = {}): VueWrapper {
  const wrapper: VueWrapper = mount(CAccordion, {
    props: {
      modelValue: [],
      'onUpdate:modelValue': (modelValue: unknown) =>
        void wrapper.setProps({ modelValue } as never),
      ...props,
    },
    slots: {
      default: () => [
        h(
          CAccordionItem,
          { name: 'a', title: 'Replication', extra: '3 fields' },
          () => 'Body A',
        ),
        h(CAccordionItem, { name: 'b', title: 'Policies' }, () => 'Body B'),
        h(
          CAccordionItem,
          { name: 'c', title: 'Archive', disabled: true },
          () => 'Body C',
        ),
      ],
    },
  });

  return wrapper;
}

const headers = (w: VueWrapper) => w.findAll('.c-accordion-item__header');
const open = (w: VueWrapper) =>
  (w.props() as { modelValue: (string | number)[] }).modelValue;

describe('CAccordion', () => {
  it('opens and closes sections on their own, the header a button', async () => {
    const w = accordion();

    await headers(w)[0]?.trigger('click');
    await headers(w)[1]?.trigger('click');
    await nextTick();
    expect(open(w)).toEqual(['a', 'b']);
    expect(headers(w)[0]?.attributes('aria-expanded')).toBe('true');
    expect(w.text()).toContain('Body A');

    await headers(w)[0]?.trigger('click');
    await nextTick();
    expect(open(w)).toEqual(['b']);
  });

  it('keeps one open with single', async () => {
    const w = accordion({ single: true });

    await headers(w)[0]?.trigger('click');
    await headers(w)[1]?.trigger('click');
    await nextTick();
    expect(open(w)).toEqual(['b']);
  });

  it('does not open a disabled section', async () => {
    const w = accordion();

    expect(headers(w)[2]?.attributes('disabled')).toBeDefined();
    await headers(w)[2]?.trigger('click');
    expect(open(w)).toEqual([]);
  });

  it('ties the header and its region together, and shows the extra', () => {
    const w = accordion({ modelValue: ['a'] });
    const header = headers(w)[0];
    const region = w.find('[role="region"]');

    expect(header?.attributes('aria-controls')).toBe(region.attributes('id'));
    expect(region.attributes('aria-labelledby')).toBe(header?.attributes('id'));
    expect(w.find('.c-accordion-item__extra').text()).toBe('3 fields');
    expect(headers(w)[1]?.attributes('aria-controls')).toBeUndefined();
  });
});
