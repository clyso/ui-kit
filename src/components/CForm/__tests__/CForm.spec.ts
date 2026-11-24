import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, reactive, ref } from 'vue';
import type {
  FormExpose,
  FormRules,
  FormValidateOn,
} from '../../../types/form';
import CButton from '../../CButton/CButton.vue';
import CField from '../../CField/CField.vue';
import CInput from '../../CInput/CInput.vue';
import CForm from '../CForm.vue';

enableAutoUnmount(afterEach);

interface Setup {
  rules?: FormRules;
  validateOn?: FormValidateOn;
  disabled?: boolean;
  readonly?: boolean;
  model?: Record<string, unknown>;
  onSubmit?: (model: object) => void;
}

function setup(options: Setup = {}) {
  const model = reactive(
    options.model ?? { bucket: '', region: 'eu', quota: 10 },
  );
  const form = ref<FormExpose | null>(null);

  const Host = defineComponent({
    setup() {
      return () =>
        h(
          CForm,
          {
            ref: form,
            model,
            rules: options.rules ?? {
              bucket: [
                { required: true },
                { pattern: /^[a-z0-9-]+$/, message: 'Lowercase only.' },
              ],
              quota: { min: 1, max: 100 },
            },
            validateOn: options.validateOn,
            disabled: options.disabled,
            readonly: options.readonly,
            onSubmit: options.onSubmit,
          },
          {
            default: () => [
              h(CField, { name: 'bucket', label: 'Bucket name' }, () =>
                h(CInput, {
                  modelValue: model.bucket as string,
                  'onUpdate:modelValue': (value: string) => {
                    model.bucket = value;
                  },
                }),
              ),
              h(CField, { name: 'quota', label: 'Quota' }, () =>
                h(CInput, {
                  modelValue: String(model.quota),
                  'onUpdate:modelValue': (value: string) => {
                    model.quota = Number(value);
                  },
                }),
              ),
            ],
            actions: () => [
              h(CButton, { type: 'reset' }, () => 'Reset'),
              h(CButton, { type: 'submit', variant: 'primary' }, () => 'Save'),
            ],
          },
        );
    },
  });

  const wrapper = mount(Host, { attachTo: document.body });

  return { wrapper, model, form };
}

const inputs = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('input').map((input) => input.element as HTMLInputElement);

describe('CForm', () => {
  it('is a native form that the browser does not validate on its own', () => {
    const { wrapper } = setup();
    const form = wrapper.find('form');

    expect(form.exists()).toBe(true);
    expect(form.attributes('novalidate')).toBeDefined();
  });

  it('shows nothing before the first submit, then the messages, through the field', async () => {
    const { wrapper } = setup();

    await wrapper.find('input').setValue('Bad Name');
    await flushPromises();
    expect(wrapper.text()).not.toContain('Lowercase only.');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Lowercase only.');
    const [bucket] = inputs(wrapper);

    expect(bucket?.getAttribute('aria-invalid')).toBe('true');
    expect(
      document.getElementById(bucket?.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toContain('Lowercase only.');
  });

  it('says a required field is required, naming it, and marks it with an asterisk', async () => {
    const { wrapper } = setup();

    expect(wrapper.find('.c-field__required').exists()).toBe(true);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Bucket name is required.');
  });

  it('emits submit with the model only when every check passes', async () => {
    const onSubmit = vi.fn();
    const { wrapper, model } = setup({ onSubmit });

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      wrapper.findComponent({ name: 'CForm' }).emitted('invalid')?.[0]?.[0],
    ).toEqual({
      bucket: 'Bucket name is required.',
    });

    await wrapper.find('input').setValue('logs-2026');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(onSubmit).toHaveBeenCalledWith(model);
  });

  it('puts the focus on the first wrong field', async () => {
    const { wrapper, model } = setup();

    model.bucket = 'fine';
    model.quota = 500;
    await nextTick();
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(document.activeElement).toBe(inputs(wrapper)[1]);
    expect(wrapper.text()).toContain('At most 100.');
  });

  it('checks again on each change after the first submit', async () => {
    const { wrapper } = setup();

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Bucket name is required.');

    await wrapper.find('input').setValue('ok-name');
    await flushPromises();
    expect(wrapper.text()).not.toContain('Bucket name is required.');
  });

  it('checks from the first blur with validateOn="blur"', async () => {
    const { wrapper } = setup({ validateOn: 'blur' });
    const input = wrapper.find('input');

    await input.setValue('Bad');
    await flushPromises();
    expect(wrapper.text()).not.toContain('Lowercase only.');

    await input.trigger('focusout');
    await flushPromises();
    expect(wrapper.text()).toContain('Lowercase only.');

    await input.setValue('good');
    await flushPromises();
    expect(wrapper.text()).not.toContain('Lowercase only.');
  });

  it('runs an async validator and keeps only the latest answer', async () => {
    const answers: ((value: string | undefined) => void)[] = [];
    const { wrapper, form } = setup({
      rules: {
        bucket: {
          validator: () =>
            new Promise<string | undefined>((resolve) => answers.push(resolve)),
        },
      },
    });

    const first = form.value!.validateField('bucket');
    const second = form.value!.validateField('bucket');

    answers[1]?.(undefined);
    answers[0]?.('Name taken.');
    await flushPromises();

    expect(await second).toBe(true);
    expect(await first).toBe(true);
    expect(wrapper.text()).not.toContain('Name taken.');
  });

  it('shows the message an async validator returns', async () => {
    const { wrapper, form } = setup({
      rules: {
        bucket: {
          validator: async (value) =>
            value === 'taken' ? 'Name taken.' : undefined,
        },
      },
    });

    await wrapper.find('input').setValue('taken');
    expect(await form.value!.validate()).toBe(false);
    await nextTick();
    expect(wrapper.text()).toContain('Name taken.');
  });

  it('reset puts the first values back and clears the messages', async () => {
    const { wrapper, model } = setup();

    await wrapper.find('input').setValue('Bad');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Lowercase only.');

    await wrapper.find('button[type="reset"]').trigger('click');
    await wrapper.find('form').trigger('reset');
    await flushPromises();

    expect(model.bucket).toBe('');
    expect(wrapper.text()).not.toContain('Lowercase only.');
    expect(wrapper.text()).not.toContain('required');
    expect(
      wrapper.findComponent({ name: 'CForm' }).emitted('reset'),
    ).toBeTruthy();
  });

  it('clearValidate takes messages away without changing a value', async () => {
    const { wrapper, form, model } = setup();

    model.bucket = 'Bad';
    await form.value!.validate();
    await nextTick();
    expect(form.value!.errors.bucket).toBe('Lowercase only.');

    form.value!.clearValidate(['bucket']);
    await nextTick();
    expect(wrapper.text()).not.toContain('Lowercase only.');
    expect(model.bucket).toBe('Bad');
  });

  it('disables every control and button, and is not sent', async () => {
    const onSubmit = vi.fn();
    const { wrapper } = setup({
      disabled: true,
      onSubmit,
      model: { bucket: 'ok', quota: 5 },
    });

    expect(wrapper.find('fieldset').attributes('disabled')).toBeDefined();
    expect(inputs(wrapper).every((input) => input.disabled)).toBe(true);
    expect(wrapper.find('.c-input--disabled').exists()).toBe(true);

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('makes every control read-only', () => {
    const { wrapper } = setup({ readonly: true });

    expect(inputs(wrapper).every((input) => input.readOnly)).toBe(true);
  });

  it('takes messages from labels, and a rule’s own message over them', async () => {
    const model = reactive({ bucket: '' });
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            CForm,
            {
              model,
              rules: { bucket: { required: true, min: 3 } },
              labels: { required: () => 'Pflichtfeld.' },
            },
            () =>
              h(CField, { name: 'bucket', label: 'Name' }, () =>
                h(CInput, { modelValue: model.bucket }),
              ),
          ),
      }),
    );

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Pflichtfeld.');

    model.bucket = 'ab';
    await flushPromises();
    expect(wrapper.text()).toContain('At least 3 characters.');
  });

  it('lets an item’s own error win over the form’s', async () => {
    const model = reactive({ bucket: '' });
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(CForm, { model, rules: { bucket: { required: true } } }, () =>
            h(
              CField,
              { name: 'bucket', label: 'Name', error: 'Server said no.' },
              () => h(CInput, { modelValue: model.bucket }),
            ),
          ),
      }),
    );

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Server said no.');
    expect(wrapper.text()).not.toContain('Name is required.');
  });

  it('reset(values) puts a loaded record in and keeps it for the next reset', async () => {
    const { wrapper, model, form } = setup();

    form.value?.reset({ bucket: 'loaded', region: 'us', quota: 50 });
    await flushPromises();
    expect(model).toEqual({ bucket: 'loaded', region: 'us', quota: 50 });

    model.bucket = 'edited';
    await wrapper.find('form').trigger('reset');
    await flushPromises();
    expect(model.bucket).toBe('loaded');
  });

  it('a Reset button resets, not to the event', async () => {
    const { wrapper, model } = setup();

    model.bucket = 'edited';
    await wrapper.find('button[type="reset"]').trigger('click');
    await flushPromises();
    expect(model.bucket).toBe('');
  });

  it('a validator that throws shows the rule’s message, not the error', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { wrapper } = setup({
      model: { bucket: 'logs', region: 'eu', quota: 10 },
      rules: {
        bucket: {
          validator: () => {
            throw new TypeError('Failed to fetch');
          },
          message: 'Could not check the name.',
        },
      },
    });

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Could not check the name.');
    expect(wrapper.text()).not.toContain('Failed to fetch');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('warns once about a name the model does not have', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { wrapper } = setup({
      model: { bucket: 'x', region: 'eu', quota: 10 },
      rules: { buket: { required: true } },
    });

    await wrapper.find('form').trigger('submit');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    const calls = warn.mock.calls.filter(([text]) =>
      String(text).includes('the model has no "buket"'),
    );

    expect(calls).toHaveLength(1);
    warn.mockRestore();
  });
});
