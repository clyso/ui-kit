import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, reactive } from 'vue';
import CDateTimePicker from '../../CDateTimePicker/CDateTimePicker.vue';
import CField from '../../CField/CField.vue';
import CTagInput from '../../CTagInput/CTagInput.vue';
import CForm from '../CForm.vue';

enableAutoUnmount(afterEach);

const WEEKEND = (day: string) => [0, 6].includes(new Date(day).getUTCDay());

function pickerForm(
  onSubmit = vi.fn(),
  pickerProps: Record<string, unknown> = {},
) {
  const model = reactive<{ opens: string | null }>({ opens: null });
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(
          CForm,
          {
            model,
            onSubmit,
            rules: {
              opens: { required: true, message: 'Pick when the window opens.' },
            },
          },
          () =>
            h(CField, { label: 'Opens', name: 'opens' }, () =>
              h(CDateTimePicker, {
                modelValue: model.opens,
                disabledDate: WEEKEND,
                'onUpdate:modelValue': (value: unknown) => {
                  model.opens = value as string | null;
                },
                ...pickerProps,
              }),
            ),
        ),
    }),
    { attachTo: document.body },
  );

  return { model, wrapper };
}

describe('CDateTimePicker text it refuses, in a CField and a CForm', () => {
  it('shows the picker’s message, not the required one', async () => {
    const { wrapper } = pickerForm();
    const input = wrapper.get('input');

    // A Saturday.
    await input.setValue('2026-11-21');
    await input.trigger('focusout');
    await flushPromises();

    expect(wrapper.text()).toContain('Not a date this field takes.');
    expect(input.attributes('aria-invalid')).toBe('true');

    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Not a date this field takes.');
    expect(wrapper.text()).not.toContain('Pick when the window opens.');
    expect(input.attributes('aria-invalid')).toBe('true');
  });

  it('takes the message from `invalidText`', async () => {
    const { wrapper } = pickerForm(vi.fn(), {
      invalidText: 'Weekends are not allowed.',
    });
    const input = wrapper.get('input');

    await input.setValue('not a date');
    await input.trigger('focusout');
    await flushPromises();

    expect(wrapper.text()).toContain('Weekends are not allowed.');
  });

  it('blocks the submit and puts the focus on the picker', async () => {
    const onSubmit = vi.fn();
    const { model, wrapper } = pickerForm(onSubmit);
    const input = wrapper.get('input');

    // A good value first: the refused text must not send it.
    await input.setValue('2026-11-20');
    await input.trigger('focusout');
    await flushPromises();
    expect(model.opens).toBe('2026-11-20');

    await input.setValue('2026-11-22');
    await input.trigger('focusout');
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(input.element);
  });

  it('gives the required message back once the text is cleared', async () => {
    const { wrapper } = pickerForm();
    const input = wrapper.get('input');

    await input.setValue('2026-11-21');
    await input.trigger('focusout');
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    await input.setValue('');
    await input.trigger('focusout');
    await flushPromises();

    expect(wrapper.text()).not.toContain('Not a date this field takes.');
    expect(wrapper.text()).toContain('Pick when the window opens.');
  });

  it('shows the picker’s message in a CField outside a form', async () => {
    const wrapper = mount(CField, {
      props: { label: 'Opens' },
      slots: { default: () => h(CDateTimePicker, { modelValue: null }) },
      attachTo: document.body,
    });
    const input = wrapper.get('input');

    await input.setValue('2026-02-30');
    await input.trigger('focusout');
    await flushPromises();

    expect(wrapper.text()).toContain('Not a date this field takes.');
  });
});

function tagForm(
  onSubmit: () => void,
  options: { inCForm: boolean; validate?: (tag: string) => string | true },
) {
  const model = reactive<{ tags: string[] }>({ tags: ['one'] });
  const field = () =>
    h(CField, { label: 'Tags', name: 'tags' }, () =>
      h(CTagInput, {
        modelValue: model.tags,
        validate: options.validate,
        'onUpdate:modelValue': (value: string[]) => {
          model.tags = value;
        },
      }),
    );
  const submit = () => h('button', { type: 'submit' }, 'Save');
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        options.inCForm
          ? h(CForm, { model, onSubmit }, () => [field(), submit()])
          : h(
              'form',
              {
                onSubmit: (event: Event) => {
                  event.preventDefault();
                  onSubmit();
                },
              },
              [field(), submit()],
            ),
    }),
    { attachTo: document.body },
  );

  return { model, wrapper };
}

const NO_SPACES = (tag: string) => (/\s/.test(tag) ? 'No spaces.' : true);

describe('CTagInput text not yet a tag when the form is sent', () => {
  for (const inCForm of [true, false]) {
    const where = inCForm ? 'a CForm' : 'a plain form';

    it(`puts valid text in before ${where} sees the values`, async () => {
      let seen: string[] = [];
      const { model, wrapper } = tagForm(
        () => {
          seen = [...model.tags];
        },
        { inCForm, validate: NO_SPACES },
      );

      await wrapper.get('input').setValue('two');
      await wrapper.get('form').trigger('submit');
      await flushPromises();

      expect(seen).toEqual(['one', 'two']);
      expect((wrapper.get('input').element as HTMLInputElement).value).toBe('');
    });

    it(`blocks ${where} on invalid text and shows why`, async () => {
      const onSubmit = vi.fn();
      const { model, wrapper } = tagForm(onSubmit, {
        inCForm,
        validate: NO_SPACES,
      });
      const input = wrapper.get('input');

      await input.setValue('two words');
      await wrapper.get('form').trigger('submit');
      await flushPromises();

      expect(onSubmit).not.toHaveBeenCalled();
      expect(model.tags).toEqual(['one']);
      expect(wrapper.find('.c-field__error').text()).toBe('No spaces.');
      expect(input.attributes('aria-invalid')).toBe('true');
      expect(document.activeElement).toBe(input.element);

      // Put right, the message goes and the form is sent.
      await input.setValue('two');
      await flushPromises();
      expect(wrapper.find('.c-field__error').exists()).toBe(false);
      await wrapper.get('form').trigger('submit');
      await flushPromises();
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(model.tags).toEqual(['one', 'two']);
    });
  }

  it('changes nothing outside a form', async () => {
    const wrapper = mount(CTagInput, {
      props: { modelValue: ['one'], ariaLabel: 'Tags' },
      attachTo: document.body,
    });

    await wrapper.get('input').setValue('two');
    document.body.dispatchEvent(new Event('submit', { bubbles: true }));
    await flushPromises();

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
