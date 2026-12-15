import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, expectTypeOf, it } from 'vitest';
import type { SliderValue } from '../../../types/slider';
import CField from '../../CField/CField.vue';
import CSlider from '../CSlider.vue';

type SliderProps<T extends SliderValue> = Parameters<typeof CSlider<T>>[0];

/** What `change` hands a slider whose `v-model` is a `T`. */
type Changed<T extends SliderValue> = Parameters<
  NonNullable<SliderProps<T>['onChange']>
>[0];

/** What `update:modelValue` hands it. */
type Moved<T extends SliderValue> = Parameters<
  NonNullable<SliderProps<T>['onUpdate:modelValue']>
>[0];

function thumbs(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll('[role="slider"]');
}

describe('CSlider', () => {
  it('is one thumb announced as a slider', () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 8, min: 1, max: 15, ariaLabel: 'Workers' },
    });
    const [thumb] = thumbs(wrapper);

    expect(thumbs(wrapper)).toHaveLength(1);
    expect(thumb!.attributes('aria-valuenow')).toBe('8');
    expect(thumb!.attributes('aria-valuemin')).toBe('1');
    expect(thumb!.attributes('aria-valuemax')).toBe('15');
    expect(thumb!.attributes('aria-label')).toBe('Workers');
    expect(wrapper.attributes('style')).toContain('--slider-to: 50%');
  });

  it('steps with the arrows, ten with Shift, to the ends with Home and End', async () => {
    const wrapper = mount(CSlider, { props: { modelValue: 20 } });
    const thumb = thumbs(wrapper)[0]!;

    await thumb.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([21]);
    await wrapper.setProps({ modelValue: 21 });

    await thumb.trigger('keydown', { key: 'ArrowLeft', shiftKey: true });
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([11]);

    await thumb.trigger('keydown', { key: 'End' });
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([100]);
    expect(wrapper.emitted('change')!.at(-1)).toEqual([100]);
  });

  it('snaps to the step without float noise and stays in bounds', async () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 0.2, min: 0, max: 1, step: 0.1 },
    });
    const thumb = thumbs(wrapper)[0]!;

    await thumb.trigger('keydown', { key: 'ArrowUp' });
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([0.3]);

    await wrapper.setProps({ modelValue: 1 });
    await thumb.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('change')).toHaveLength(1);
  });

  it('keeps a range in order: a thumb stops at the other', async () => {
    const wrapper = mount(CSlider, {
      props: { range: true, modelValue: [2, 7], min: 0, max: 10 },
    });
    const [from, to] = thumbs(wrapper);

    expect(from!.attributes('aria-valuemax')).toBe('7');
    expect(to!.attributes('aria-valuemin')).toBe('2');

    await from!.trigger('keydown', { key: 'End' });
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([[7, 7]]);

    await wrapper.setProps({ modelValue: [7, 7] });
    await to!.trigger('keydown', { key: 'Home' });
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([[7, 7]]);
  });

  it('names a range thumb by the field label and its part', () => {
    const wrapper = mount(CField, {
      props: { label: 'Object size' },
      slots: {
        default: () => h(CSlider, { range: true, modelValue: [2, 7] }),
      },
    });
    const [from, to] = thumbs(wrapper);
    const labelId = wrapper.find('.c-field__label').attributes('id');
    const fromIds = from!.attributes('aria-labelledby')!.split(' ');

    expect(fromIds[0]).toBe(labelId);
    expect(wrapper.find(`#${CSS.escape(fromIds[1]!)}`).text()).toBe('minimum');
    expect(to!.attributes('aria-labelledby')).toContain(labelId);
  });

  it('is named by a field label around a single thumb', () => {
    const wrapper = mount(CField, {
      props: { label: 'Workers', error: 'Too many' },
      slots: { default: () => h(CSlider, { modelValue: 8 }) },
    });
    const thumb = thumbs(wrapper)[0]!;

    expect(wrapper.find('label.c-field__label').attributes('for')).toBe(
      thumb.attributes('id'),
    );
    expect(thumb.attributes('aria-invalid')).toBe('true');
    expect(thumb.attributes('aria-describedby')).toBeTruthy();
    expect(wrapper.find('.c-slider--invalid').exists()).toBe(true);
  });

  it('reads values with format, and shows the ends or the marks', () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 4, max: 8, format: (v: number) => `${v} GB` },
    });

    expect(thumbs(wrapper)[0]!.attributes('aria-valuetext')).toBe('4 GB');
    expect(wrapper.findAll('.c-slider__mark').map((m) => m.text())).toEqual([
      '0 GB',
      '8 GB',
    ]);

    const marked = mount(CSlider, {
      props: {
        modelValue: 4,
        max: 8,
        marks: { 0: 'none', 4: 'half', 8: 'all' },
      },
    });

    expect(marked.findAll('.c-slider__mark')).toHaveLength(3);
  });

  it('draws a tick per step when asked', () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 3, max: 10, ticks: true },
    });

    expect(wrapper.findAll('.c-slider__tick')).toHaveLength(11);
  });

  it('does nothing while disabled', async () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 5, disabled: true },
    });

    expect(thumbs(wrapper)[0]!.attributes('disabled')).toBeDefined();
    await wrapper.find('.c-slider__track').trigger('pointerdown');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('moves the nearer thumb to a press on the track', async () => {
    const wrapper = mount(CSlider, {
      props: { range: true, modelValue: [20, 40] },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;

    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 14 }) as DOMRect;
    // jsdom has no PointerEvent; a MouseEvent of the same name carries clientX.
    track.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 160, bubbles: true }),
    );
    track.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([[20, 80]]);
    expect(wrapper.emitted('change')!.at(-1)).toEqual([[20, 80]]);
    expect(document.activeElement).toBe(thumbs(wrapper)[1]!.element);
    wrapper.unmount();
  });

  it('parts stacked thumbs towards where the pointer goes', async () => {
    const wrapper = mount(CSlider, {
      props: { range: true, modelValue: [0, 0] },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;

    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 14 }) as DOMRect;
    // The first thumb is on top, but it cannot go right of the second.
    thumbs(wrapper)[0]!.element.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 0, bubbles: true }),
    );
    track.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 100, bubbles: true }),
    );
    track.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));

    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([[0, 50]]);
    wrapper.unmount();
  });

  it('stays quiet after a click on a thumb that did not move it', () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 30 },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;

    thumbs(wrapper)[0]!.element.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    track.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('shows a value off the step as it is, kept in bounds', () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 1201, max: 3600, step: 60 },
    });

    expect(thumbs(wrapper)[0]!.attributes('aria-valuenow')).toBe('1201');
    expect(
      mount(CSlider, { props: { modelValue: 900, max: 100 } })
        .find('[role="slider"]')
        .attributes('aria-valuenow'),
    ).toBe('100');
  });

  it('types change and update:modelValue as its model', () => {
    // `yarn lint:types` checks these; at run time they do nothing.
    expectTypeOf<Changed<number>>().toEqualTypeOf<number>();
    expectTypeOf<Changed<[number, number]>>().toEqualTypeOf<[number, number]>();
    expectTypeOf<Moved<number>>().toEqualTypeOf<number>();
    expectTypeOf<Moved<[number, number]>>().toEqualTypeOf<[number, number]>();
  });

  it('tells change on a key when a parent holds the value', async () => {
    const wrapper = mount(CSlider, {
      props: {
        modelValue: 50,
        'onUpdate:modelValue': (value: unknown) =>
          wrapper.setProps({ modelValue: value as number }),
      },
    });
    const thumb = thumbs(wrapper)[0]!;

    await thumb.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('change')).toEqual([[51]]);

    await thumb.trigger('keydown', { key: 'End' });
    await thumb.trigger('keydown', { key: 'End' });
    expect(wrapper.emitted('change')).toEqual([[51], [100]]);
  });

  it('parts stacked thumbs by the way the pointer moves, not where it is', () => {
    const wrapper = mount(CSlider, {
      props: { range: true, modelValue: [50, 50] },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;

    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 14 }) as DOMRect;
    // Pressed left of the thumbs' centre (100), then dragged right.
    thumbs(wrapper)[0]!.element.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 94, bubbles: true }),
    );
    track.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 134, bubbles: true }),
    );

    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([[50, 70]]);
    wrapper.unmount();
  });

  it('keeps the last tick of a float step', () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 0.1, max: 0.3, step: 0.1, ticks: true },
    });

    expect(wrapper.findAll('.c-slider__tick')).toHaveLength(4);
  });
});

describe('CSlider readonly', () => {
  it('keeps its value when readonly, the thumb focusable', async () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 5, ariaLabel: 'Size', readonly: true },
    });
    const thumb = thumbs(wrapper)[0]!;

    await thumb.trigger('keydown', { key: 'ArrowRight' });

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(thumb.attributes('aria-readonly')).toBe('true');
    expect(thumb.attributes('disabled')).toBeUndefined();
  });

  it('shows the value under a resting pointer, and the dragged one, in a tooltip', async () => {
    const wrapper = mount(CSlider, {
      props: {
        modelValue: 10,
        showTooltip: true,
        formatTooltip: (value: number) => `${value} s`,
      },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;
    const tooltip = () => document.querySelector('[role="tooltip"]');

    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 14 }) as DOMRect;
    expect(tooltip()).toBeNull();

    track.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 150, bubbles: true }),
    );
    await wrapper.vm.$nextTick();
    expect(tooltip()?.textContent).toBe('75 s');

    track.dispatchEvent(new MouseEvent('pointerleave'));
    await wrapper.vm.$nextTick();
    expect(tooltip()).toBeNull();

    track.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 60, bubbles: true }),
    );
    await wrapper.setProps({ modelValue: 30 });
    expect(tooltip()?.textContent).toBe('30 s');

    track.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    await wrapper.vm.$nextTick();
    expect(tooltip()).toBeNull();
    wrapper.unmount();
  });

  it('draws a band from the start to the value under a resting pointer', async () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 10, showTooltip: true },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;

    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 14 }) as DOMRect;
    expect(wrapper.find('.c-slider__hover').exists()).toBe(false);

    track.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 150, bubbles: true }),
    );
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.c-slider__hover').attributes('style')).toContain(
      '--_hover-to: 75%',
    );

    track.dispatchEvent(new MouseEvent('pointerleave'));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.c-slider__hover').exists()).toBe(false);
    wrapper.unmount();
  });

  it('shows no tooltip unless asked', async () => {
    const wrapper = mount(CSlider, {
      props: { modelValue: 10 },
      attachTo: document.body,
    });
    const track = wrapper.find('.c-slider__track').element as HTMLElement;

    track.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 50, bubbles: true }),
    );
    await wrapper.vm.$nextTick();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    wrapper.unmount();
  });
});
