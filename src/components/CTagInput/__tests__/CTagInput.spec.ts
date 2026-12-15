import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick, ref } from 'vue';
import CField from '../../CField/CField.vue';
import CTagInput from '../CTagInput.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

let wrapper: VueWrapper | undefined;

function mountTags(props: Record<string, unknown> = {}) {
  wrapper = mount(CTagInput, {
    props: {
      ariaLabel: 'Cities',
      modelValue: [],
      'onUpdate:modelValue': (value: string[]) =>
        wrapper!.setProps({ modelValue: value }),
      'onUpdate:error': (value: string) => wrapper!.setProps({ error: value }),
      ...props,
    },
    attachTo: document.body,
  });

  return wrapper;
}

function prop(name: string): unknown {
  return (wrapper!.props() as Record<string, unknown>)[name];
}

function input() {
  return wrapper!.get<HTMLInputElement>('input');
}

async function type(text: string) {
  await input().setValue(text);
}

async function key(name: string) {
  await input().trigger('keydown', { key: name });
}

function tags(): string[] {
  return wrapper!.findAll('.c-token__text').map((tag) => tag.text());
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

describe('CTagInput', () => {
  it('adds the trimmed text on Enter and empties the input', async () => {
    mountTags();
    await type('  Lisbon ');
    await key('Enter');

    expect(prop('modelValue')).toEqual(['Lisbon']);
    expect(input().element.value).toBe('');
    expect(wrapper!.emitted('add')).toEqual([['Lisbon']]);
  });

  it('adds nothing on a comma, Tab or blur', async () => {
    mountTags();
    await type('Lisbon, Portugal');
    await key(',');
    await key('Tab');
    await input().trigger('blur');

    expect(prop('modelValue')).toEqual([]);
    expect(input().element.value).toBe('Lisbon, Portugal');
  });

  it('ignores Enter on empty text', async () => {
    mountTags();
    await type('   ');
    await key('Enter');

    expect(prop('modelValue')).toEqual([]);
  });

  it('refuses a repeat with a message and keeps the text', async () => {
    mountTags({ modelValue: ['Oslo'] });
    await type('Oslo');
    await key('Enter');

    expect(prop('modelValue')).toEqual(['Oslo']);
    expect(prop('error')).toBe('“Oslo” is already in the list.');
    expect(input().element.value).toBe('Oslo');
  });

  it('refuses what validate rejects and clears the message once fixed', async () => {
    mountTags({
      validate: (tag: string) => (/\s/.test(tag) ? 'No spaces.' : undefined),
    });
    await type('owner platform');
    await key('Enter');

    expect(prop('error')).toBe('No spaces.');
    expect(prop('modelValue')).toEqual([]);

    await type('owner:platform');

    expect(prop('error')).toBe('');

    await key('Enter');

    expect(prop('modelValue')).toEqual(['owner:platform']);
  });

  it('takes the last tag with Backspace on empty text', async () => {
    mountTags({ modelValue: ['Lisbon', 'Oslo'] });
    await key('Backspace');

    expect(prop('modelValue')).toEqual(['Lisbon']);
    expect(wrapper!.emitted('remove')).toEqual([['Oslo']]);
  });

  it('walks the tags with the arrows and removes the one held', async () => {
    mountTags({ modelValue: ['Lisbon', 'Oslo', 'Rome'] });
    await key('ArrowLeft');
    await key('ArrowLeft');

    expect(wrapper!.find('.c-token--cursor').text()).toContain('Oslo');

    await key('Delete');

    expect(prop('modelValue')).toEqual(['Lisbon', 'Rome']);
    expect(wrapper!.find('.c-token--cursor').text()).toContain('Rome');

    await key('ArrowRight');

    expect(wrapper!.find('.c-token--cursor').exists()).toBe(false);
  });

  it('removes a tag by its button', async () => {
    mountTags({ modelValue: ['Lisbon', 'Oslo'] });
    await wrapper!.get('[aria-label="Remove Lisbon"]').trigger('click');

    expect(tags()).toEqual(['Oslo']);
  });

  it('takes no more typing at max', async () => {
    mountTags({ modelValue: ['Lisbon', 'Oslo'], max: 2 });

    expect(input().attributes('readonly')).toBeDefined();

    await key('Backspace');

    expect(input().attributes('readonly')).toBeUndefined();
  });

  it('clears every tag', async () => {
    mountTags({ modelValue: ['Lisbon', 'Oslo'], clearable: true });
    await wrapper!.get('[aria-label="Clear"]').trigger('click');

    expect(prop('modelValue')).toEqual([]);
    expect(wrapper!.emitted('clear')).toHaveLength(1);
    expect(wrapper!.emitted('remove')).toBeUndefined();
  });

  it('shows no remove buttons when disabled', () => {
    mountTags({ modelValue: ['Lisbon'], disabled: true, clearable: true });

    expect(wrapper!.findAll('button')).toHaveLength(0);
    expect(input().attributes('disabled')).toBeDefined();
  });

  it('takes the field’s id, error and label', async () => {
    const tagsValue = ref<string[]>([]);

    wrapper = mount(
      {
        render: () =>
          h(CField, { label: 'Cities', error: 'Add one city.' }, () =>
            h(CTagInput, {
              modelValue: tagsValue.value,
              ariaLabel: 'Ignored',
            }),
          ),
      },
      { attachTo: document.body },
    );

    const control = wrapper.get('input');
    const label = wrapper.get('label');

    expect(label.attributes('for')).toBe(control.attributes('id'));
    expect(control.attributes('aria-invalid')).toBe('true');
    expect(control.attributes('aria-label')).toBeUndefined();
    expect(wrapper.find('.c-tag-input--invalid').exists()).toBe(true);
  });

  it('marks the box when a refused text has nowhere else to show', async () => {
    wrapper = mount(CTagInput, {
      props: { ariaLabel: 'Cities', modelValue: ['Oslo'] },
      attachTo: document.body,
    });
    await type('Oslo');
    await key('Enter');

    expect(input().attributes('aria-invalid')).toBe('true');
  });

  it('lets a repeat in once the tag it repeated is gone', async () => {
    mountTags({ modelValue: ['Oslo', 'Rome'] });
    await type('Oslo');
    await key('Enter');

    expect(prop('error')).not.toBe('');

    await wrapper!.get('[aria-label="Remove Oslo"]').trigger('click');

    expect(prop('error')).toBe('');
  });

  it('keeps the cursor on a tag while Shift is pressed', async () => {
    mountTags({ modelValue: ['Lisbon', 'Oslo'] });
    await key('ArrowLeft');
    await key('Shift');

    expect(wrapper!.find('.c-token--cursor').exists()).toBe(true);
  });

  it('leaves the tags alone while text is typed', async () => {
    mountTags({ modelValue: ['Lisbon'] });
    await type('Os');
    input().element.setSelectionRange(0, 0);
    await key('ArrowLeft');
    await key('Backspace');

    expect(wrapper!.find('.c-token--cursor').exists()).toBe(false);
    expect(prop('modelValue')).toEqual(['Lisbon']);
  });
});

describe('CTagInput readonly', () => {
  it('stays focusable and marked but takes no tag in or out', async () => {
    mountTags({ readonly: true, modelValue: ['Berlin'], clearable: true });

    expect(input().attributes('readonly')).toBeDefined();
    expect(input().attributes('aria-readonly')).toBe('true');
    expect(input().attributes('disabled')).toBeUndefined();
    expect(wrapper!.find('.c-token__remove').exists()).toBe(false);
    expect(wrapper!.find('.c-tag-input__clear').exists()).toBe(false);
    await type('Paris');
    await key('Enter');
    await key('Backspace');
    expect(prop('modelValue')).toEqual(['Berlin']);
  });
});

describe('CTagInput attributes', () => {
  it('puts id and aria-describedby on the input, class on its box', () => {
    wrapper = mount(CTagInput, {
      props: { modelValue: [] },
      attrs: { id: 'cities', 'aria-describedby': 'cities-help', class: 'wide' },
      attachTo: document.body,
    });

    expect(input().attributes('id')).toBe('cities');
    expect(input().attributes('aria-describedby')).toBe('cities-help');
    expect(wrapper.get('.c-tag-input').classes()).toContain('wide');
  });

  it('says which tag was taken out', async () => {
    mountTags({ modelValue: ['prod', 'staging'] });

    await wrapper!.findAll('.c-token__remove')[1]!.trigger('click');
    await nextTick();

    expect(wrapper!.get('[role="status"]').text()).toBe('Removed staging');
  });

  it('names the tag the cursor lands on to a screen reader', async () => {
    mountTags({ modelValue: ['prod', 'staging'] });
    const said = async () => {
      await nextTick();

      return wrapper!.get('[role="status"]').text();
    };

    await key('ArrowLeft');
    expect(await said()).toBe('staging');

    await key('ArrowLeft');
    expect(await said()).toBe('prod');

    await key('ArrowRight');
    expect(await said()).toBe('staging');

    await key('Delete');
    expect(await said()).toBe('Removed staging');
  });
});

describe('CTagInput in a locale', () => {
  it('takes its words from the locale it stands in', () => {
    const locale = extendLocale(en, {
      common: { clear: 'Empty the field' },
      tagInput: { remove: (tag: string) => `Take out ${tag}` },
    });
    const root = mount(
      () =>
        h(CConfigProvider, { locale }, () =>
          h(CTagInput, {
            ariaLabel: 'Cities',
            modelValue: ['staging'],
            clearable: true,
          }),
        ),
      { attachTo: document.body },
    );
    const names = root.findAll('button').map((b) => b.attributes('aria-label'));

    expect(names).toEqual(['Take out staging', 'Empty the field']);
    root.unmount();
  });
});
