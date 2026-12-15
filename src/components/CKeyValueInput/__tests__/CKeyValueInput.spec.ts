import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick, ref } from 'vue';
import type { KeyValuePair } from '../../../types/key-value';
import CField from '../../CField/CField.vue';
import CKeyValueInput from '../CKeyValueInput.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

let wrapper: VueWrapper | undefined;

function mountKv(props: Record<string, unknown> = {}) {
  wrapper = mount(CKeyValueInput, {
    props: {
      ariaLabel: 'Labels',
      modelValue: [],
      'onUpdate:modelValue': (value: KeyValuePair[]) =>
        wrapper!.setProps({ modelValue: value }),
      ...props,
    },
    attachTo: document.body,
  });

  return wrapper;
}

function model(): KeyValuePair[] {
  return (wrapper!.props() as { modelValue: KeyValuePair[] }).modelValue;
}

function inputs(field: 'key' | 'value') {
  return wrapper!.findAll<HTMLInputElement>(`input[data-field="${field}"]`);
}

function messages(): string[] {
  return wrapper!
    .findAll('.c-kv__message')
    .map((each) => each.text())
    .filter(Boolean);
}

async function leave(row = 0) {
  const element = wrapper!.findAll('.c-kv__row')[row]!.element;

  element.dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
  );
  await nextTick();
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

describe('CKeyValueInput', () => {
  it('shows only the Add button while empty, and adds a row with it', async () => {
    mountKv();
    expect(wrapper!.findAll('.c-kv__row')).toHaveLength(0);
    expect(wrapper!.text()).toBe('Add');

    await wrapper!.get('.c-kv__add').trigger('click');
    await flushPromises();

    expect(model()).toEqual([{ key: '', value: '' }]);
    expect(document.activeElement).toBe(inputs('key')[0]!.element);
    expect(wrapper!.emitted('add')).toEqual([[0]]);
  });

  it('is a named group with named inputs and remove buttons', () => {
    mountKv({ modelValue: [{ key: 'env', value: 'prod' }] });

    const group = wrapper!.get('[role="group"]');

    expect(group.attributes('aria-label')).toBe('Labels');
    expect(inputs('key')[0]!.attributes('aria-label')).toBe('Key 1');
    expect(inputs('value')[0]!.attributes('aria-label')).toBe('Value 1');
    expect(wrapper!.get('.c-kv__remove').attributes('aria-label')).toBe(
      'Remove env',
    );
  });

  it('writes typing into the pair', async () => {
    mountKv({ modelValue: [{ key: '', value: '' }] });
    await inputs('key')[0]!.setValue('owner');
    await inputs('value')[0]!.setValue('billing');

    expect(model()).toEqual([{ key: 'owner', value: 'billing' }]);
  });

  it('Enter in a key goes to its value; Enter in a value adds a row after it', async () => {
    mountKv({
      modelValue: [
        { key: 'a', value: '1' },
        { key: 'c', value: '3' },
      ],
    });

    await inputs('key')[0]!.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(document.activeElement).toBe(inputs('value')[0]!.element);

    await inputs('value')[0]!.trigger('keydown', { key: 'Enter' });
    await flushPromises();

    expect(model()).toEqual([
      { key: 'a', value: '1' },
      { key: '', value: '' },
      { key: 'c', value: '3' },
    ]);
    expect(document.activeElement).toBe(inputs('key')[1]!.element);
  });

  it('Backspace in an empty row removes it and goes to the row above', async () => {
    mountKv({
      modelValue: [
        { key: 'a', value: '1' },
        { key: '', value: '' },
      ],
    });

    await inputs('key')[1]!.trigger('keydown', { key: 'Backspace' });
    await flushPromises();

    expect(model()).toEqual([{ key: 'a', value: '1' }]);
    expect(document.activeElement).toBe(inputs('value')[0]!.element);
    expect(wrapper!.emitted('remove')?.[0]).toEqual([
      { key: '', value: '' },
      1,
    ]);
  });

  it('Backspace in a row with text is left to the input', async () => {
    mountKv({ modelValue: [{ key: 'a', value: '' }] });
    await inputs('value')[0]!.trigger('keydown', { key: 'Backspace' });

    expect(model()).toHaveLength(1);
  });

  it('removes a row with its button', async () => {
    mountKv({
      modelValue: [
        { key: 'a', value: '1' },
        { key: 'b', value: '2' },
      ],
    });

    await wrapper!.findAll('.c-kv__remove')[0]!.trigger('click');
    await flushPromises();

    expect(model()).toEqual([{ key: 'b', value: '2' }]);
    expect(document.activeElement).toBe(inputs('key')[0]!.element);
  });

  it('marks a repeated key and an empty key once the row is left', async () => {
    mountKv({
      modelValue: [
        { key: 'env', value: 'prod' },
        { key: 'env', value: 'dev' },
        { key: '', value: 'orphan' },
        { key: '', value: '' },
      ],
    });

    expect(messages()).toEqual([]);

    await leave(1);
    await leave(2);
    await leave(3);

    expect(messages()).toEqual([
      '“env” is in another row too.',
      'Enter a key.',
    ]);

    const repeated = inputs('key')[1]!;
    const message = wrapper!.findAll('.c-kv__row')[1]!.get('.c-kv__message');

    expect(repeated.attributes('aria-invalid')).toBe('true');
    expect(repeated.attributes('aria-describedby')).toBe(
      message.attributes('id'),
    );
    expect(inputs('key')[0]!.attributes('aria-invalid')).toBeUndefined();
  });

  it('marks the row typed into when its key repeats an earlier one', async () => {
    mountKv({
      modelValue: [
        { key: 'team', value: 'billing' },
        { key: 'env', value: 'prod' },
      ],
    });

    await inputs('key')[0]!.setValue('env');
    await leave(0);

    expect(messages()).toEqual(['“env” is in another row too.']);
    expect(inputs('key')[0]!.attributes('aria-invalid')).toBe('true');
  });

  it('allows repeats with allowDuplicates', async () => {
    mountKv({
      allowDuplicates: true,
      modelValue: [
        { key: 'env', value: 'prod' },
        { key: 'env', value: 'dev' },
      ],
    });

    await leave(1);
    expect(messages()).toEqual([]);
  });

  it('checks the pattern and the validators; validate() shows every row', async () => {
    mountKv({
      keyPattern: /[a-z0-9-]+/,
      validateKey: (key: string) =>
        key.startsWith('x-amz-') ? 'Reserved prefix.' : undefined,
      validateValue: (value: string) =>
        /^[\x20-\x7e]*$/.test(value) ? true : 'ASCII only.',
      modelValue: [
        { key: 'Bad Key', value: '' },
        { key: 'x-amz-meta-a', value: '' },
        { key: 'status', value: '✓ approved' },
        { key: 'fine', value: 'ok' },
      ],
    });

    const vm = wrapper!.vm as unknown as {
      validate: () => { index: number; field: string; message: string }[];
    };
    const issues = vm.validate();

    await nextTick();

    expect(issues).toEqual([
      { index: 0, field: 'key', message: '“Bad Key” is not a valid key.' },
      { index: 1, field: 'key', message: 'Reserved prefix.' },
      { index: 2, field: 'value', message: 'ASCII only.' },
    ]);
    expect(messages()).toHaveLength(3);
    expect(inputs('value')[2]!.attributes('aria-invalid')).toBe('true');
  });

  it('stops adding at max, and shows the limit', async () => {
    mountKv({
      max: 2,
      modelValue: [
        { key: 'a', value: '1' },
        { key: 'b', value: '2' },
      ],
    });

    expect(wrapper!.find('.c-kv__add').exists()).toBe(false);
    expect(wrapper!.get('.c-kv__limit').text()).toBe('2 of 2');

    await inputs('value')[1]!.trigger('keydown', { key: 'Enter' });
    expect(model()).toHaveLength(2);
  });

  it('matches keyPattern as a whole, alternation too', async () => {
    mountKv({
      keyPattern: /a|ab/,
      modelValue: [
        { key: 'ab', value: '1' },
        { key: 'abc', value: '2' },
      ],
    });

    const vm = wrapper!.vm as unknown as {
      validate: () => { index: number }[];
    };

    expect(vm.validate().map((issue) => issue.index)).toEqual([1]);
  });

  it('counts the real rows in the limit note, over max too', () => {
    mountKv({
      max: 2,
      modelValue: [
        { key: 'a', value: '1' },
        { key: 'b', value: '2' },
        { key: 'c', value: '3' },
      ],
    });

    expect(wrapper!.get('.c-kv__limit').text()).toBe('3 of 2');
  });

  it('shows a dash when read-only with no rows, or #empty in its place', () => {
    mountKv({ readonly: true });
    expect(wrapper!.get('.c-no-value [aria-hidden="true"]').text()).toBe('—');
    expect(wrapper!.get('.c-no-value .c-visually-hidden').text()).toBe(
      'No value',
    );

    wrapper!.unmount();
    wrapper = mount(CKeyValueInput, {
      props: { ariaLabel: 'Labels', modelValue: [], readonly: true },
      slots: { empty: 'No labels' },
    });
    expect(wrapper.text()).toBe('No labels');
  });

  it('readonly has no buttons and readonly inputs; disabled disables', async () => {
    mountKv({ readonly: true, modelValue: [{ key: 'a', value: '1' }] });

    expect(wrapper!.find('.c-kv__remove').exists()).toBe(false);
    expect(wrapper!.find('.c-kv__add').exists()).toBe(false);
    expect(inputs('key')[0]!.attributes('readonly')).toBeDefined();

    await wrapper!.setProps({ readonly: false, disabled: true });
    expect(inputs('key')[0]!.attributes('disabled')).toBeDefined();
    expect(wrapper!.get('.c-kv__add').attributes('disabled')).toBeDefined();
  });

  it('takes words of its own', () => {
    mountKv({
      modelValue: [{ key: 'a', value: '1' }],
      labels: {
        key: 'Label name',
        keyName: (index: number) => `Label name ${index + 1}`,
        add: 'Add a label',
      },
    });

    expect(wrapper!.get('.c-kv__head').text()).toContain('Label name');
    expect(inputs('key')[0]!.attributes('aria-label')).toBe('Label name 1');
    expect(wrapper!.get('.c-kv__add').text()).toBe('Add a label');
  });

  it('keeps each row through in-place changes of the array', async () => {
    const pairs = ref<KeyValuePair[]>([
      { key: 'a', value: '1' },
      { key: 'a', value: '2' },
    ]);

    wrapper = mount(
      {
        render: () =>
          h(CKeyValueInput, {
            ariaLabel: 'Labels',
            modelValue: pairs.value,
            'onUpdate:modelValue': (value: KeyValuePair[]) => {
              pairs.value = value;
            },
          }),
      },
      { attachTo: document.body },
    );

    // The repeat is marked on the second row.
    wrapper
      .findAll('.c-kv__row')[1]!
      .element.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
      );
    await nextTick();

    const second = wrapper.findAll<HTMLInputElement>(
      'input[data-field="value"]',
    )[1]!.element;

    second.focus();

    // The app puts a row in front of them and takes one out, in place.
    pairs.value.unshift({ key: 'z', value: '0' });
    await nextTick();
    pairs.value.push({ key: 'b', value: '3' });
    await nextTick();

    const rows = wrapper.findAll('.c-kv__row');
    const ids = rows.map((each) => each.attributes('data-row'));

    expect(rows).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
    expect(ids.every(Boolean)).toBe(true);
    // The same input, still focused: the row was not made anew.
    expect(wrapper.findAll('input[data-field="value"]')[2]!.element).toBe(
      second,
    );
    expect(document.activeElement).toBe(second);
    // The message stayed with its row.
    expect(rows[2]!.find('.c-kv__message').text()).toBe(
      '“a” is in another row too.',
    );

    pairs.value.splice(0, 1);
    await nextTick();
    expect(wrapper.findAll('input[data-field="value"]')[1]!.element).toBe(
      second,
    );
  });

  it('inside a CField: the label names the group, the error describes it', () => {
    wrapper = mount(
      {
        render: () =>
          h(CField, { label: 'Metadata', error: 'Add at least one.' }, () =>
            h(CKeyValueInput, {
              modelValue: [{ key: 'a', value: '1' }],
              ariaLabel: 'Ignored',
            }),
          ),
      },
      { attachTo: document.body },
    );

    const group = wrapper.get('[role="group"]');
    const label = wrapper.get('.c-field__label');
    const error = wrapper.get('.c-field__error');

    expect(group.attributes('aria-labelledby')).toBe(label.attributes('id'));
    expect(group.attributes('aria-label')).toBeUndefined();
    expect(group.attributes('aria-describedby')).toBe(error.attributes('id'));

    // The inputs keep their own names and do not take the field's id.
    const key = wrapper.get<HTMLInputElement>('input[data-field="key"]');

    expect(key.attributes('aria-label')).toBe('Key 1');
    expect(key.attributes('aria-invalid')).toBe('true');
    expect(key.attributes('aria-describedby')).toBe(error.attributes('id'));
  });
});

describe('CKeyValueInput in a locale', () => {
  it('takes its words from the locale it stands in', () => {
    const locale = extendLocale(en, { keyValueInput: { add: 'New row' } });
    const root = mount(
      () =>
        h(CConfigProvider, { locale }, () =>
          h(CKeyValueInput, { ariaLabel: 'Labels', modelValue: [] }),
        ),
      { attachTo: document.body },
    );

    expect(root.get('.c-kv__add').text()).toBe('New row');
    root.unmount();
  });
});
