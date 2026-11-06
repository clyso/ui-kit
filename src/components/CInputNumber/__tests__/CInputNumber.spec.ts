import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import CInputNumber from '../CInputNumber.vue';

function number(props: Record<string, unknown> = {}) {
  const wrapper = mount(CInputNumber, {
    props: {
      modelValue: null,
      'onUpdate:modelValue': (value: number | null) =>
        wrapper.setProps({ modelValue: value }),
      ...props,
    },
  });

  return wrapper;
}

const emitted = (wrapper: ReturnType<typeof number>) =>
  wrapper.emitted('update:modelValue')?.map(([value]) => value) ?? [];

describe('CInputNumber', () => {
  it('is a spin button with its value and bounds', () => {
    const input = number({ modelValue: 8, min: 1, max: 64 }).find('input');

    expect(input.attributes('role')).toBe('spinbutton');
    expect(input.attributes('aria-valuenow')).toBe('8');
    expect(input.attributes('aria-valuemin')).toBe('1');
    expect(input.attributes('aria-valuemax')).toBe('64');
    expect(input.element.value).toBe('8');
  });

  it('sends a typed value that is whole and allowed', async () => {
    const wrapper = number({ max: 100 });

    await wrapper.find('input').setValue('42');
    expect(emitted(wrapper)).toEqual([42]);
  });

  it('waits on a value still being typed, then settles it on leaving', async () => {
    const wrapper = number({ min: 10, max: 100 });
    const input = wrapper.find('input');

    await input.setValue('7');
    expect(emitted(wrapper)).toEqual([]);

    await input.trigger('blur');
    expect(emitted(wrapper)).toEqual([10]);
    expect(input.element.value).toBe('10');
  });

  it('clamps a value above the maximum when the field is left', async () => {
    const wrapper = number({ max: 100 });
    const input = wrapper.find('input');

    await input.setValue('250');
    await input.trigger('blur');
    expect(input.element.value).toBe('100');
  });

  it('puts the last value back when the text is no number', async () => {
    const wrapper = number({ modelValue: 3 });
    const input = wrapper.find('input');

    await input.setValue('three');
    await input.trigger('blur');
    expect(input.element.value).toBe('3');
    expect(wrapper.props('modelValue')).toBe(3);
  });

  it('takes a comma as the decimal point', async () => {
    const wrapper = number({ step: 0.5 });

    await wrapper.find('input').setValue('2,5');
    expect(emitted(wrapper)).toEqual([2.5]);
  });

  it('steps with the arrow keys, and ten steps with Page Up and Down', async () => {
    const wrapper = number({ modelValue: 5 });
    const input = wrapper.find('input');

    await input.trigger('keydown', { key: 'ArrowUp' });
    await input.trigger('keydown', { key: 'PageUp' });
    await input.trigger('keydown', { key: 'ArrowDown' });
    expect(emitted(wrapper)).toEqual([6, 16, 15]);
  });

  it('goes to the bounds with Home and End', async () => {
    const wrapper = number({ modelValue: 5, min: 1, max: 9 });
    const input = wrapper.find('input');

    await input.trigger('keydown', { key: 'End' });
    await input.trigger('keydown', { key: 'Home' });
    expect(emitted(wrapper)).toEqual([9, 1]);
  });

  it('adds decimal steps without floating-point noise', async () => {
    const wrapper = number({ modelValue: 0.2, step: 0.1 });

    await wrapper.find('input').trigger('keydown', { key: 'ArrowUp' });
    expect(emitted(wrapper)).toEqual([0.3]);
  });

  it('shows the value with its precision', () => {
    expect(
      number({ modelValue: 1.5, precision: 2 }).find('input').element.value,
    ).toBe('1.50');
  });

  it('turns the minus button off at the minimum', () => {
    const [minus, plus] = number({ modelValue: 3, min: 3 }).findAll(
      '.c-input-number__step',
    );

    expect(minus.attributes('disabled')).toBeDefined();
    expect(plus.attributes('disabled')).toBeUndefined();
  });

  it('starts an empty field at the allowed value nearest zero', async () => {
    const wrapper = number({ min: 3 });

    await wrapper.findAll('.c-input-number__step')[1].trigger('click');
    expect(emitted(wrapper)).toEqual([3]);
  });

  it('has no buttons while readonly', () => {
    expect(
      number({ modelValue: 6789, readonly: true })
        .find('.c-input-number__step')
        .exists(),
    ).toBe(false);
  });

  it('keeps its buttons out of the Tab order', () => {
    for (const button of number().findAll('.c-input-number__step')) {
      expect(button.attributes('tabindex')).toBe('-1');
    }
  });

  it('empties to null with the clear button', async () => {
    const wrapper = number({ modelValue: 8, clearable: true });

    await wrapper.find('button[aria-label="Clear"]').trigger('click');
    expect(emitted(wrapper)).toEqual([null]);
    expect(wrapper.emitted('clear')).toHaveLength(1);
  });

  it('shows the unit before its buttons', () => {
    const wrapper = mount(CInputNumber, {
      props: { modelValue: 512, clearable: true },
      slots: { suffix: 'MB' },
    });
    const ends = wrapper
      .findAll('.c-input__affix--end')
      .map(
        (affix) => affix.text() || affix.attributes('aria-label') || 'steps',
      );

    expect(ends[0]).toBe('MB');
  });

  it('brings up the digits pad for whole numbers from zero up', () => {
    expect(number({ min: 0 }).find('input').attributes('inputmode')).toBe(
      'numeric',
    );
    expect(number({ step: 0.5 }).find('input').attributes('inputmode')).toBe(
      'decimal',
    );
  });
  it('leaves Home and End to the caret without bounds', () => {
    const input = number({ modelValue: 5 }).find('input').element;
    const home = new KeyboardEvent('keydown', {
      key: 'Home',
      cancelable: true,
    });
    const end = new KeyboardEvent('keydown', { key: 'End', cancelable: true });

    input.dispatchEvent(home);
    input.dispatchEvent(end);

    expect(home.defaultPrevented).toBe(false);
    expect(end.defaultPrevented).toBe(false);
  });

  it('does not swallow the next click after a press dragged off', async () => {
    const wrapper = number({ modelValue: 5 });
    const plus = wrapper.findAll('.c-input-number__step')[1];

    plus.element.dispatchEvent(
      new MouseEvent('pointerdown', { button: 0, buttons: 1 }),
    );
    await nextTick();
    plus.element.dispatchEvent(new MouseEvent('pointerleave', { buttons: 1 }));
    await plus.trigger('click');

    expect(emitted(wrapper)).toEqual([6, 7]);
    wrapper.unmount();
  });

  it('takes plain decimals only', async () => {
    const wrapper = number();
    const input = wrapper.find('input');

    await input.setValue('0x10');
    await input.setValue('1e3');
    await input.setValue('1.2.3');
    expect(emitted(wrapper)).toEqual([]);

    await input.setValue('1,5');
    expect(emitted(wrapper)).toEqual([1.5]);
  });

  it('lets its own autocomplete win', () => {
    expect(number().find('input').attributes('autocomplete')).toBe('off');
    expect(
      mount(CInputNumber, { attrs: { autocomplete: 'one-time-code' } })
        .find('input')
        .attributes('autocomplete'),
    ).toBe('one-time-code');
  });
});
