import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import CSelect from '../../CSelect/CSelect.vue';
import CField from '../CField.vue';

const OPTIONS = [
  { value: 'fra', label: 'Frankfurt' },
  { value: 'osl', label: 'Oslo' },
];

describe('CField label click', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  // `<label for>` only focuses a native control; a select drawn as a
  // combobox element is focused by the field, as an input would be.
  it('focuses a select, its button', async () => {
    const wrapper = mount(CField, {
      attachTo: document.body,
      props: { label: 'Region' },
      slots: { default: () => h(CSelect, { options: OPTIONS }) },
    });
    const control = wrapper.find('[role="combobox"]');

    // A button is labelable: the browser itself focuses it on a press on
    // the label (jsdom does not forward that press to a button).
    expect(control.element.tagName).toBe('BUTTON');
    expect(wrapper.get<HTMLLabelElement>('label').element.control).toBe(
      control.element,
    );
    wrapper.unmount();
  });

  it('leaves a disabled select alone', async () => {
    const wrapper = mount(CField, {
      attachTo: document.body,
      props: { label: 'Region' },
      slots: {
        default: () => h(CSelect, { options: OPTIONS, disabled: true }),
      },
    });

    await wrapper.find('label').trigger('click');

    expect(document.activeElement).toBe(document.body);
    wrapper.unmount();
  });
});
