import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  defineComponent,
  h,
  nextTick,
  reactive,
  ref,
  shallowRef,
  type VNode,
} from 'vue';
import type { FormExpose, FormValidateOn } from '../../../types/form';
import CButton from '../../CButton/CButton.vue';
import CCheckbox from '../../CCheckbox/CCheckbox.vue';
import CDrawer from '../../CDrawer/CDrawer.vue';
import CField from '../../CField/CField.vue';
import CInput from '../../CInput/CInput.vue';
import CModal from '../../CModal/CModal.vue';
import CSegmented from '../../CSegmented/CSegmented.vue';
import CSelect from '../../CSelect/CSelect.vue';
import CSlider from '../../CSlider/CSlider.vue';
import CSwitch from '../../CSwitch/CSwitch.vue';
import CTagInput from '../../CTagInput/CTagInput.vue';
import CForm from '../CForm.vue';

enableAutoUnmount(afterEach);

const OPTIONS = [
  { value: 'fra', label: 'Frankfurt' },
  { value: 'lon', label: 'London' },
];

function input(model: Record<string, unknown>, name: string) {
  return h(CInput, {
    modelValue: model[name] as string,
    'onUpdate:modelValue': (value: string) => {
      model[name] = value;
    },
  });
}

describe('CForm checks over time', () => {
  it('does not send when the field is emptied while an async check runs', async () => {
    let answer: (value: string | undefined) => void = () => {};
    const model = reactive({ bucket: 'logs' });
    const onSubmit = vi.fn();
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            CForm,
            {
              model,
              onSubmit,
              rules: {
                bucket: [
                  { required: true },
                  {
                    validator: () =>
                      new Promise<string | undefined>((resolve) => {
                        answer = resolve;
                      }),
                  },
                ],
              },
            },
            () => h(CField, { name: 'bucket' }, () => input(model, 'bucket')),
          ),
      }),
      { attachTo: document.body },
    );

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.find('input').setValue('');
    await flushPromises();
    answer(undefined);
    await flushPromises();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('This field is required.');
  });

  it('does not send when reset while the checks run', async () => {
    let answer: (value: string | undefined) => void = () => {};
    const model = reactive({ bucket: 'logs' });
    const onSubmit = vi.fn();
    const form = ref<FormExpose | null>(null);
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            CForm,
            {
              ref: form,
              model,
              onSubmit,
              rules: {
                bucket: {
                  validator: () =>
                    new Promise<string | undefined>((resolve) => {
                      answer = resolve;
                    }),
                },
              },
            },
            () => h(CField, { name: 'bucket' }, () => input(model, 'bucket')),
          ),
      }),
    );

    await wrapper.find('form').trigger('submit');
    form.value!.reset();
    answer(undefined);
    await flushPromises();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each<FormValidateOn>(['change', 'blur', 'submit'])(
    'shows nothing after a reset with validateOn=%s',
    async (validateOn) => {
      const model = reactive({ bucket: '' });
      const form = ref<FormExpose | null>(null);
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(
              CForm,
              {
                ref: form,
                model,
                validateOn,
                rules: { bucket: { required: true } },
              },
              () => h(CField, { name: 'bucket' }, () => input(model, 'bucket')),
            ),
        }),
        { attachTo: document.body },
      );
      const field = wrapper.find('input');

      await field.trigger('focusin');
      await field.setValue('x');
      await field.setValue('');
      await field.trigger('focusout');
      await wrapper.find('form').trigger('submit');
      await flushPromises();
      expect(wrapper.text()).toContain('required');

      await field.setValue('typed');
      form.value!.reset();
      await flushPromises();
      await nextTick();

      expect(model.bucket).toBe('');
      expect(wrapper.text()).not.toContain('required');
    },
  );

  it('does not check a value the page sets, with validateOn="change"', async () => {
    const model = reactive({ bucket: 'ok' });
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            CForm,
            {
              model,
              validateOn: 'change',
              rules: { bucket: { required: true } },
            },
            () => h(CField, { name: 'bucket' }, () => input(model, 'bucket')),
          ),
      }),
    );

    model.bucket = '';
    await flushPromises();
    expect(wrapper.text()).not.toContain('required');

    await wrapper.find('input').trigger('focusin');
    await wrapper.find('input').setValue('');
    model.bucket = 'a';
    await flushPromises();
    model.bucket = '';
    await flushPromises();
    expect(wrapper.text()).toContain('required');
  });

  it('does not take a press on the hint for the user changing the value', async () => {
    const model = reactive({ bucket: 'ok' });
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            CForm,
            {
              model,
              validateOn: 'change',
              rules: { bucket: { required: true } },
            },
            () =>
              h(CField, { name: 'bucket', hint: 'A hint' }, () =>
                input(model, 'bucket'),
              ),
          ),
      }),
      { attachTo: document.body },
    );

    await wrapper.find('.c-field__hint').trigger('pointerdown');
    window.dispatchEvent(new Event('pointerup'));
    await new Promise((done) => setTimeout(done, 0));

    model.bucket = '';
    await flushPromises();
    expect(wrapper.text()).not.toContain('required');
  });

  it('resets to the values of a model that replaced the first', async () => {
    const model = shallowRef<Record<string, unknown>>({ bucket: 'old' });
    const form = ref<FormExpose | null>(null);

    mount(
      defineComponent({
        setup: () => () =>
          h(CForm, { ref: form, model: model.value }, () =>
            h(CField, { name: 'bucket' }, () => input(model.value, 'bucket')),
          ),
      }),
    );

    model.value = reactive({ bucket: 'from server' });
    await flushPromises();
    model.value.bucket = 'edited';
    form.value!.reset();

    expect(model.value.bucket).toBe('from server');
  });

  it('ignores an item with rules but no name, and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const model = reactive({ bucket: '' });
    const onSubmit = vi.fn();
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(CForm, { model, onSubmit }, () =>
            h(CField, { rules: { required: true } }, () =>
              input(model, 'bucket'),
            ),
          ),
      }),
    );

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(onSubmit).toHaveBeenCalled();
    expect(warn.mock.calls.flat().join(' ')).toContain('need a `name`');
    warn.mockRestore();
  });
});

describe('CForm disabled and read-only reach every control', () => {
  function inForm(
    state: { disabled?: boolean; readonly?: boolean },
    content: () => VNode | VNode[],
  ) {
    return mount(
      defineComponent({
        setup: () => () =>
          h(CForm, { model: {}, ...state }, () =>
            // Deep inside a plain CField and a wrapper element.
            h(CField, { label: 'Deep' }, () => h('div', content())),
          ),
      }),
      { attachTo: document.body },
    );
  }

  it('disables a select nested in a wrapper', () => {
    const wrapper = inForm({ disabled: true }, () =>
      h(CSelect, { options: OPTIONS, modelValue: null }),
    );

    expect(wrapper.find('.c-select--disabled').exists()).toBe(true);
  });

  it('keeps a read-only select shut, focusable and marked', async () => {
    const wrapper = inForm({ readonly: true }, () =>
      h(CSelect, { options: OPTIONS, modelValue: 'fra' }),
    );
    const combo = wrapper.find('[role="combobox"]');

    expect(combo.attributes('aria-readonly')).toBe('true');
    expect(combo.attributes('disabled')).toBeUndefined();
    await combo.trigger('keydown', { key: 'ArrowDown' });
    await combo.trigger('keydown', { key: 'Enter' });
    expect(combo.attributes('aria-expanded')).toBe('false');
  });

  it('refuses a click on a read-only checkbox and switch', async () => {
    const changes = vi.fn();
    const wrapper = inForm({ readonly: true }, () => [
      h(CCheckbox, { modelValue: false, 'onUpdate:modelValue': changes }),
      h(CSwitch, { modelValue: false, 'onUpdate:modelValue': changes }),
    ]);

    for (const box of wrapper.findAll('input[type="checkbox"]')) {
      expect(box.attributes('aria-readonly')).toBe('true');
      (box.element as HTMLInputElement).click();
      expect((box.element as HTMLInputElement).checked).toBe(false);
    }

    await flushPromises();
    expect(changes).not.toHaveBeenCalled();
  });

  it('keeps a read-only segmented choice, slider and tag input as they are', async () => {
    const changes = vi.fn();
    const wrapper = inForm({ readonly: true }, () => [
      h(CSegmented, {
        options: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ],
        modelValue: 'a',
        'onUpdate:modelValue': changes,
      }),
      h(CSlider, {
        modelValue: 5,
        ariaLabel: 'Size',
        'onUpdate:modelValue': changes,
      }),
      h(CTagInput, {
        modelValue: ['one'],
        'onUpdate:modelValue': changes,
      }),
    ]);

    (
      wrapper.findAll('input[type="radio"]')[1]!.element as HTMLInputElement
    ).click();
    await wrapper
      .find('[role="slider"]')
      .trigger('keydown', { key: 'ArrowRight' });
    const tags = wrapper.find('.c-tag-input input');

    await tags.setValue('two');
    await tags.trigger('keydown', { key: 'Enter' });
    await flushPromises();

    expect(changes).not.toHaveBeenCalled();
    expect(tags.attributes('readonly')).toBeDefined();
    expect(wrapper.find('.c-token__remove').exists()).toBe(false);
  });

  it('stops at a modal written inside the form', async () => {
    HTMLDialogElement.prototype.showModal = function showModal(
      this: HTMLDialogElement,
    ) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(
      this: HTMLDialogElement,
    ) {
      this.removeAttribute('open');
    };

    inForm({ disabled: true }, () =>
      h(CModal, { show: true, title: 'Apart' }, () =>
        h(CInput, { modelValue: '' }),
      ),
    );
    await flushPromises();

    const inside = document.querySelector<HTMLInputElement>('dialog input');

    expect(inside).not.toBeNull();
    expect(inside?.disabled).toBe(false);
  });

  it('keeps a loading button busy in a disabled form, and out of reach', async () => {
    const onClick = vi.fn();
    const wrapper = inForm({ disabled: true }, () =>
      h(CButton, { type: 'submit', loading: true, onClick }, () => 'Save'),
    );
    const save = wrapper.find('button');

    // Off through the disabled fieldset; the loading class is what keeps
    // it from being dimmed.
    expect(wrapper.find('fieldset').attributes('disabled')).toBeDefined();
    expect(save.classes()).toContain('c-button--loading');
    expect(save.attributes('aria-busy')).toBe('true');
    expect(save.find('.c-spinner').exists()).toBe(true);

    await save.trigger('click');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('turns a submit button off in a read-only form, not the others', () => {
    const wrapper = inForm({ readonly: true }, () => [
      h(CButton, { type: 'submit' }, () => 'Save'),
      h(CButton, { type: 'button' }, () => 'Edit'),
    ]);
    const [save, edit] = wrapper.findAll('button');

    expect(save?.attributes('disabled')).toBeDefined();
    expect(edit?.attributes('disabled')).toBeUndefined();
  });
});

describe('CForm sent from the footer of a modal or a drawer', () => {
  // jsdom has the element but not its modal behaviour.
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function showModal(
      this: HTMLDialogElement,
    ) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(
      this: HTMLDialogElement,
    ) {
      this.removeAttribute('open');
    };
  });

  it.each([
    ['CModal', CModal],
    ['CDrawer', CDrawer],
  ])(
    '%s: a footer button tied by `form` checks the form and sends it',
    async (_, Overlay) => {
      const model = reactive({ name: '' });
      const onSubmit = vi.fn();
      const onInvalid = vi.fn();

      mount(
        defineComponent({
          setup: () => () =>
            h(
              Overlay,
              { show: true, title: 'Rename bucket' },
              {
                default: () =>
                  h(
                    CForm,
                    {
                      id: 'rename-bucket',
                      model,
                      rules: { name: { required: true } },
                      onSubmit,
                      onInvalid,
                    },
                    () =>
                      h(CField, { name: 'name', label: 'Name' }, () =>
                        input(model, 'name'),
                      ),
                  ),
                footer: () =>
                  h(
                    CButton,
                    { type: 'submit', form: 'rename-bucket' },
                    () => 'Rename',
                  ),
              },
            ),
        }),
        { attachTo: document.body },
      );
      await flushPromises();

      const form = document.querySelector('form')!;
      const button = document.querySelector<HTMLButtonElement>(
        'button[type="submit"]',
      )!;

      expect(form.id).toBe('rename-bucket');
      expect(form.contains(button)).toBe(false);
      expect(button.form).toBe(form);

      button.click();
      await flushPromises();

      expect(onInvalid).toHaveBeenCalledTimes(1);
      expect(onSubmit).not.toHaveBeenCalled();
      expect(form.textContent).toContain('Name is required.');
      expect(form.querySelector('input')?.getAttribute('aria-invalid')).toBe(
        'true',
      );

      model.name = 'invoices-2027';
      await flushPromises();
      button.click();
      await flushPromises();

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit).toHaveBeenCalledWith(model);
      expect(form.textContent).not.toContain('Name is required.');
    },
  );
});
