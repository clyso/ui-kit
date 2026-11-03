import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import type { SelectEntry } from '../../../types/select';
import CField from '../../CField/CField.vue';
import CSelect from '../CSelect.vue';

const REGIONS: SelectEntry[] = [
  {
    type: 'group',
    key: 'europe',
    label: 'Europe',
    children: [
      {
        value: 'eu-central-1',
        label: 'eu-central-1',
        description: 'Frankfurt',
      },
      { value: 'eu-west-2', label: 'eu-west-2', description: 'London' },
    ],
  },
  {
    type: 'group',
    key: 'americas',
    label: 'Americas',
    children: [
      { value: 'sa-east-1', label: 'sa-east-1', disabled: true },
      { value: 'us-east-1', label: 'us-east-1', description: 'N. Virginia' },
    ],
  },
];

let wrapper: VueWrapper | undefined;

function mountSelect(props: Record<string, unknown> = {}) {
  wrapper = mount(CSelect, {
    props: { options: REGIONS, label: 'Region', ...props },
    attachTo: document.body,
  });

  return wrapper;
}

function control() {
  return wrapper!.get<HTMLElement>('[role="combobox"]');
}

function list(): HTMLElement | null {
  return document.body.querySelector('[role="listbox"]');
}

function activeLabel(): string | undefined {
  const id = control().attributes('aria-activedescendant');

  return id ? document.getElementById(id)?.textContent?.trim() : undefined;
}

async function key(name: string, init: KeyboardEventInit = {}) {
  await control().trigger('keydown', { key: name, ...init });
}

// jsdom does no layout.
beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

describe('CSelect', () => {
  it('shows the placeholder, then the picked label', async () => {
    mountSelect({ placeholder: 'Select a region' });
    expect(control().text()).toBe('Select a region');

    await wrapper!.setProps({ modelValue: 'eu-west-2' });
    expect(control().text()).toBe('eu-west-2');
  });

  it('opens on ↓ at the picked option and picks with Enter', async () => {
    mountSelect({ modelValue: 'eu-central-1' });

    await key('ArrowDown');
    expect(control().attributes('aria-expanded')).toBe('true');
    expect(list()).not.toBeNull();
    expect(activeLabel()).toContain('eu-central-1');

    await key('ArrowDown');
    await key('Enter');
    expect(wrapper!.emitted('update:modelValue')).toEqual([['eu-west-2']]);
    expect(list()).toBeNull();
  });

  it('passes over a disabled option and stops at the ends', async () => {
    mountSelect({ modelValue: 'eu-west-2' });

    await key('ArrowDown');
    await key('ArrowDown');
    expect(activeLabel()).toContain('us-east-1');

    await key('ArrowDown');
    expect(activeLabel()).toContain('us-east-1');
  });

  it('closes on Esc without picking', async () => {
    mountSelect();

    await key('ArrowDown');
    await key('Escape');
    expect(list()).toBeNull();
    expect(wrapper!.emitted('update:modelValue')).toBeUndefined();
  });

  it('goes to an option by its first letters', async () => {
    mountSelect();

    await key('u');
    expect(activeLabel()).toContain('us-east-1');
  });

  it('picks an option clicked in the list', async () => {
    mountSelect();

    await key('ArrowDown');
    const row = [
      ...list()!.querySelectorAll<HTMLElement>('[role="option"]'),
    ].find((option) => option.textContent?.includes('us-east-1'));

    row!.click();
    await nextTick();
    expect(wrapper!.emitted('update:modelValue')).toEqual([['us-east-1']]);
  });

  it('marks the picked option and names the groups', async () => {
    mountSelect({ modelValue: 'eu-west-2' });

    await key('ArrowDown');
    const selected = list()!.querySelector('[aria-selected="true"]');
    const groups = list()!.querySelectorAll('[role="group"]');

    expect(selected?.textContent).toContain('eu-west-2');
    expect(groups).toHaveLength(2);
    expect(
      document.getElementById(groups[0]!.getAttribute('aria-labelledby')!)
        ?.textContent,
    ).toContain('Europe');
  });

  it('filters by label and description when filterable', async () => {
    mountSelect({ filterable: true, modelValue: 'eu-central-1' });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = 'lon';
    await input.trigger('input');

    const rows = list()!.querySelectorAll('[role="option"]');

    expect(rows).toHaveLength(1);
    expect(rows[0]!.textContent).toContain('eu-west-2');
    expect(input.attributes('placeholder')).toBe('eu-central-1');

    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper!.emitted('update:modelValue')).toEqual([['eu-west-2']]);
  });

  it('says when nothing matches', async () => {
    mountSelect({ filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = 'zz-north';
    await input.trigger('input');
    expect(list()!.textContent).toContain('Nothing matches “zz-north”');
  });

  it('clears to null', async () => {
    mountSelect({ clearable: true, modelValue: 'eu-west-2' });

    await wrapper!.get('button[aria-label="Clear"]').trigger('click');
    expect(wrapper!.emitted('update:modelValue')).toEqual([[null]]);
    expect(wrapper!.emitted('clear')).toHaveLength(1);
  });

  it('has no clear button while empty or disabled', async () => {
    mountSelect({ clearable: true });
    expect(wrapper!.find('button').exists()).toBe(false);

    await wrapper!.setProps({ modelValue: 'eu-west-2', disabled: true });
    expect(wrapper!.find('button').exists()).toBe(false);
  });

  it('shows the loading note in place of the options', async () => {
    mountSelect({ loading: true });

    await key('ArrowDown');
    expect(list()!.getAttribute('aria-busy')).toBe('true');
    expect(list()!.textContent).toContain('Loading…');
    expect(list()!.querySelectorAll('[role="option"]')).toHaveLength(0);
  });

  it('does not open while disabled', async () => {
    mountSelect({ disabled: true });

    await key('ArrowDown');
    expect(list()).toBeNull();
    expect(control().attributes('tabindex')).toBeUndefined();
  });

  it('is named by the field label and described by its message', async () => {
    wrapper = mount(
      {
        render: () =>
          h(CField, { label: 'Primary region', error: 'Pick a region.' }, () =>
            h(CSelect, { options: REGIONS }),
          ),
      },
      { attachTo: document.body },
    );
    await nextTick();

    const labelId = control().attributes('aria-labelledby');

    expect(document.getElementById(labelId!)?.textContent).toContain(
      'Primary region',
    );
    expect(control().attributes('aria-invalid')).toBe('true');
    expect(control().attributes('aria-describedby')).toBeTruthy();
  });
});
