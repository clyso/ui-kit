import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import CField from '../../CField/CField.vue';
import CSegmented from '../CSegmented.vue';

const RANGES = [
  { value: '1h', label: '1 h' },
  { value: '24h', label: '24 h' },
  { value: '7d', label: '7 d', disabled: true },
];

function mountBar(props: Record<string, unknown> = {}) {
  return mount(CSegmented, {
    props: { options: RANGES, modelValue: '24h', ariaLabel: 'Range', ...props },
  });
}

describe('CSegmented', () => {
  it('is a radio group named by its label', () => {
    const wrapper = mountBar();

    expect(wrapper.attributes('role')).toBe('radiogroup');
    expect(wrapper.attributes('aria-label')).toBe('Range');
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(3);
  });

  it('checks the chosen option', () => {
    const wrapper = mountBar();
    const checked = wrapper
      .findAll<HTMLInputElement>('input')
      .filter((input) => input.element.checked)
      .map((input) => input.element.value);

    expect(checked).toEqual(['24h']);
  });

  it('chooses on change', async () => {
    const wrapper = mountBar();

    await wrapper.findAll('input')[0]!.trigger('change');
    expect(wrapper.emitted('update:modelValue')).toEqual([['1h']]);
  });

  it('shares one name, so the group is one Tab stop', () => {
    const wrapper = mountBar({ name: 'range' });
    const names = wrapper
      .findAll('input')
      .map((input) => input.attributes('name'));

    expect(new Set(names)).toEqual(new Set(['range']));
  });

  it('turns off one option or all of them', async () => {
    const wrapper = mountBar();
    const inputs = () => wrapper.findAll<HTMLInputElement>('input');

    expect(inputs().map((input) => input.element.disabled)).toEqual([
      false,
      false,
      true,
    ]);

    await wrapper.setProps({ disabled: true });
    expect(inputs().every((input) => input.element.disabled)).toBe(true);
  });

  it('keeps the label of an icon-only option for screen readers', () => {
    const wrapper = mount(CSegmented, {
      props: {
        modelValue: 'chart',
        ariaLabel: 'View',
        options: [
          { value: 'chart', label: 'Chart', icon: 'activity', iconOnly: true },
          { value: 'table', label: 'Table', icon: 'grid', iconOnly: true },
        ],
      },
    });
    const item = wrapper.get('label');

    expect(item.attributes('title')).toBe('Chart');
    expect(item.text()).toBe('Chart');
  });

  it('is named by the field label', async () => {
    const wrapper = mount({
      render: () =>
        h(CField, { label: 'Notifications' }, () =>
          h(CSegmented, {
            options: RANGES,
            modelValue: '1h',
          }),
        ),
    });

    await nextTick();

    const group = wrapper.get('[role="radiogroup"]');
    const labelId = group.attributes('aria-labelledby');

    expect(wrapper.find(`#${labelId}`).text()).toContain('Notifications');
  });
  it('stays on the model when the parent refuses the change', async () => {
    const wrapper = mountBar({ 'onUpdate:modelValue': () => undefined });
    const inputs = wrapper.findAll('input');

    inputs[0].element.checked = true;
    await inputs[0].trigger('change');
    await nextTick();

    expect(wrapper.emitted('update:modelValue')).toEqual([['1h']]);
    expect(inputs[0].element.checked).toBe(false);
    expect(inputs[1].element.checked).toBe(true);
    expect(
      wrapper.findAll('.c-segmented__face--on').map((face) => face.text()),
    ).toEqual(['24 h']);
  });

  it('keeps its own name in a field with no label', () => {
    const group = mount(CField, {
      props: { hint: 'How far back' },
      slots: {
        default: () =>
          h(CSegmented, {
            options: RANGES,
            modelValue: '1h',
            ariaLabel: 'Range',
          }),
      },
    }).find('[role="radiogroup"]');

    expect(group.attributes('aria-label')).toBe('Range');
    expect(group.attributes('aria-labelledby')).toBeUndefined();
  });
});

describe('CSegmented readonly', () => {
  it('keeps its choice when readonly', async () => {
    const wrapper = mountBar({ readonly: true });
    const inputs = wrapper.findAll<HTMLInputElement>('input');

    inputs[2]!.element.click();
    await nextTick();

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-readonly')).toBe(
      'true',
    );
  });
});
