import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, reactive, ref } from 'vue';
import CField from '../../CField/CField.vue';
import CInput from '../../CInput/CInput.vue';
import CForm from '../CForm.vue';

enableAutoUnmount(afterEach);

function setup(validator?: () => undefined) {
  const model = reactive({ bucket: 'logs' });
  const disabled = ref(false);

  const Host = defineComponent({
    setup() {
      return () =>
        h(
          CForm,
          {
            model,
            disabled: disabled.value,
            rules: validator ? { bucket: { validator } } : undefined,
          },
          {
            default: () => [
              h(CField, { name: 'bucket', label: 'Bucket name' }, () =>
                h(CInput, {
                  modelValue: model.bucket,
                  'onUpdate:modelValue': (value: string) => {
                    model.bucket = value;
                  },
                }),
              ),
            ],
          },
        );
    },
  });

  const wrapper = mount(Host, { attachTo: document.body });

  return { wrapper, disabled };
}

describe('CForm focus while disabled', () => {
  // Enter in a field saves; the form is disabled while it saves, and the
  // disabled fieldset would take the focus from the field (the browser
  // blurs it) and drop it to the page.
  it('holds the focus while disabled and puts it back once enabled again', async () => {
    const { wrapper, disabled } = setup();
    const form = wrapper.find('form').element;
    const input = wrapper.find('input').element as HTMLInputElement;

    input.focus();
    disabled.value = true;
    await nextTick();

    expect(document.activeElement).toBe(form);

    disabled.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(input);
  });

  it('leaves the focus alone when the user moved it meanwhile', async () => {
    const { wrapper, disabled } = setup();
    const input = wrapper.find('input').element as HTMLInputElement;
    const outside = document.createElement('button');

    document.body.append(outside);
    input.focus();
    disabled.value = true;
    await nextTick();
    outside.focus();

    disabled.value = false;
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it('does not check a field again when disabling the form takes its focus', async () => {
    const validator = vi.fn(() => undefined);
    const { wrapper, disabled } = setup(validator);
    const input = wrapper.find('input');

    input.element.focus();
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(validator).toHaveBeenCalledTimes(1);

    disabled.value = true;
    await nextTick();
    input.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await flushPromises();

    expect(validator).toHaveBeenCalledTimes(1);
  });
});
