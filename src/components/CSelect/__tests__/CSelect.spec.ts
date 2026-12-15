import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';
import { h, nextTick } from 'vue';
import {
  drawnIndexes,
  scrollBox,
  stubVirtualLayout,
} from '../../../composables/__tests__/virtualLayout';
import type { SelectEntry, SelectValue } from '../../../types/select';
import CField from '../../CField/CField.vue';
import CSelect from '../CSelect.vue';

/** What `update:modelValue` hands a select whose `v-model` is a `T`. */
type Picked<T extends SelectValue | SelectValue[] | null> = Parameters<
  NonNullable<Parameters<typeof CSelect<T>>[0]['onUpdate:modelValue']>
>[0];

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
    props: { options: REGIONS, ariaLabel: 'Region', ...props },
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

  it('walks options handed down as a plain constant', async () => {
    // A parent's render passes the array as is, not wrapped by test-utils.
    wrapper = mount(
      {
        render: () =>
          h(CSelect, {
            options: REGIONS,
            ariaLabel: 'Region',
            modelValue: 'eu-central-1',
          }),
      },
      { attachTo: document.body },
    );

    await key('ArrowDown');
    await key('ArrowDown');
    expect(activeLabel()).toContain('eu-west-2');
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

  it('puts #icon in place of every option’s icon, the label and description kept', async () => {
    wrapper = mount(CSelect, {
      props: { options: REGIONS, ariaLabel: 'Region' },
      slots: {
        icon: ({ option }: { option: { value: SelectValue } }) =>
          h('b', { class: 'mine' }, String(option.value).slice(0, 2)),
      },
      attachTo: document.body,
    });

    await key('ArrowDown');
    const rows = [...list()!.querySelectorAll<HTMLElement>('[role="option"]')];

    expect(
      rows.map(
        (row) => row.querySelector('.c-select__icon .mine')?.textContent,
      ),
    ).toEqual(['eu', 'eu', 'sa', 'us']);
    expect(rows[0]!.textContent).toContain('Frankfurt');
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

  it('marks what was typed in the rows, as the palette does', async () => {
    mountSelect({ filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = 'west';
    await input.trigger('input');
    expect(list()!.querySelector('mark.c-match')?.textContent).toBe('west');
  });

  it('says when nothing matches, in a status outside the listbox', async () => {
    mountSelect({ filterable: true });

    const input = wrapper!.get<HTMLInputElement>('input');

    await key('ArrowDown');

    const status = list()!.parentElement!.querySelector('[role="status"]')!;

    expect(status.textContent).toBe('');

    input.element.value = 'zz-north';
    await input.trigger('input');
    expect(status.isConnected).toBe(true);
    expect(status.textContent).toContain('Nothing matches “zz-north”');
    expect(list()!.contains(status)).toBe(false);
    expect(list()!.textContent).toBe('');
  });

  it('clears to null', async () => {
    mountSelect({ clearable: true, modelValue: 'eu-west-2' });

    await wrapper!.get('button[aria-label="Clear"]').trigger('click');
    expect(wrapper!.emitted('update:modelValue')).toEqual([[null]]);
    expect(wrapper!.emitted('clear')).toHaveLength(1);
  });

  it('types update:modelValue as its model, never undefined', () => {
    // `yarn lint:types` checks these; at run time they do nothing.
    expectTypeOf<Picked<string | null>>().toEqualTypeOf<string | null>();
    expectTypeOf<Picked<number[]>>().toEqualTypeOf<number[]>();
  });

  it('has no clear button while empty or disabled', async () => {
    mountSelect({ clearable: true });
    expect(wrapper!.find('.c-select__clear').exists()).toBe(false);

    await wrapper!.setProps({ modelValue: 'eu-west-2', disabled: true });
    expect(wrapper!.find('.c-select__clear').exists()).toBe(false);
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

  it('is named by the app’s aria-labelledby over the field label', async () => {
    wrapper = mount(
      {
        render: () =>
          h(CField, { label: 'Primary region' }, () =>
            h(CSelect, {
              options: REGIONS,
              'aria-labelledby': 'region-heading',
            }),
          ),
      },
      { attachTo: document.body },
    );
    await nextTick();

    expect(control().attributes('aria-labelledby')).toBe('region-heading');
  });

  describe('after a change under it', () => {
    const PLAIN: SelectEntry[] = [
      { value: 'alpha', label: 'Alpha' },
      { value: 'beta', label: 'Beta' },
      { value: 'delta', label: 'Delta' },
    ];

    it('types a new query over the pick, not after its label', async () => {
      mountSelect({ options: PLAIN, filterable: true, modelValue: 'beta' });

      const input = control().element as HTMLInputElement;

      input.value = 'Betade';
      input.dispatchEvent(new InputEvent('input', { data: 'de' }));
      await nextTick();

      expect(input.value).toBe('de');
      expect(activeLabel()).toBe('Delta');
    });

    it('keeps the lit row by value when the options are refetched', async () => {
      mountSelect({ options: PLAIN });

      await key('ArrowDown');
      await key('ArrowDown');
      await wrapper!.setProps({
        options: PLAIN.map((entry) => ({ ...entry })),
      });
      expect(activeLabel()).toBe('Beta');

      await wrapper!.setProps({
        options: [
          { value: 'x', label: 'Xray' },
          { value: 'y', label: 'Yankee' },
        ],
      });
      expect(activeLabel()).toBe('Xray');

      await key('Enter');
      expect(wrapper!.emitted('update:modelValue')).toEqual([['x']]);
    });

    it('reaches and picks nothing while loading', async () => {
      mountSelect({ options: PLAIN });

      await key('ArrowDown');
      await wrapper!.setProps({ loading: true });
      expect(control().attributes('aria-activedescendant')).toBeUndefined();

      await key('ArrowDown');
      await key('Enter');
      expect(wrapper!.emitted('update:modelValue')).toBeUndefined();
    });

    it('keeps Tab from an enclosing popover while the list is open', async () => {
      mountSelect({ options: PLAIN });

      const outside = vi.fn();

      await key('ArrowDown');
      document.body.addEventListener('keydown', outside);
      control().element.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
      );
      await nextTick();
      document.body.removeEventListener('keydown', outside);

      expect(outside).not.toHaveBeenCalled();
      expect(list()).toBeNull();
    });

    it('warns of repeated option values', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

      mountSelect({
        options: [
          { value: 'a', label: 'One' },
          { value: 'a', label: 'Two' },
        ],
      });

      expect(warn.mock.calls.flat().join(' ')).toContain('"a"');
      warn.mockRestore();
    });
  });

  describe('multiple', () => {
    const CLUSTERS: SelectEntry[] = [
      { value: 'dr', label: 'mcb-dr-us-east' },
      { value: 'archive', label: 'mcb-archive-eu-north' },
      { value: 'prod', label: 'mcb-prod-eu-central' },
    ];

    function mountMulti(props: Record<string, unknown> = {}) {
      return mountSelect({ options: CLUSTERS, multiple: true, ...props });
    }

    function tokens(): string[] {
      return wrapper!.findAll('.c-token__text').map((t) => t.text());
    }

    function last() {
      return wrapper!.emitted('update:modelValue')!.at(-1);
    }

    it('shows the values as tokens', () => {
      mountMulti({ modelValue: ['dr', 'archive'] });
      expect(tokens()).toEqual(['mcb-dr-us-east', 'mcb-archive-eu-north']);
    });

    it('toggles with Enter and stays open', async () => {
      mountMulti({ modelValue: ['dr'] });

      await key('ArrowDown');
      await key('ArrowDown');
      await key('Enter');
      expect(last()).toEqual([['dr', 'archive']]);
      expect(list()).not.toBeNull();
      expect(list()!.getAttribute('aria-multiselectable')).toBe('true');
    });

    it('toggles with Space before anything is typed', async () => {
      mountMulti({ modelValue: ['dr'] });

      await key('ArrowDown');
      await key(' ');
      expect(last()).toEqual([[]]);
    });

    it('walks only the tokens shown beside the count', async () => {
      mountMulti({ modelValue: ['dr', 'archive', 'prod'], maxTagCount: 2 });

      await key('ArrowLeft');
      expect(wrapper!.find('.c-token--cursor').text()).toBe(
        'mcb-archive-eu-north',
      );

      await key('Delete');
      expect(last()).toEqual([['dr', 'prod']]);
    });

    it('takes the last token with Backspace on an empty filter', async () => {
      mountMulti({ modelValue: ['dr', 'archive'] });

      await key('Backspace');
      expect(last()).toEqual([['dr']]);
    });

    it('walks into the tokens with ← and takes the one there', async () => {
      mountMulti({ modelValue: ['dr', 'archive', 'prod'] });

      await key('ArrowLeft');
      await key('ArrowLeft');
      expect(wrapper!.get('.c-token--cursor .c-token__text').text()).toBe(
        'mcb-archive-eu-north',
      );

      await key('Delete');
      expect(last()).toEqual([['dr', 'prod']]);
    });

    it('names the token the cursor lands on to a screen reader', async () => {
      mountMulti({ modelValue: ['dr', 'archive', 'prod'] });

      const status = () => wrapper!.get('.c-select__tokens [role="status"]');

      await key('ArrowLeft');
      await nextTick();
      expect(status().text()).toBe('mcb-prod-eu-central');

      await key('ArrowLeft');
      await nextTick();
      expect(status().text()).toBe('mcb-archive-eu-north');

      await key('ArrowRight');
      await nextTick();
      expect(status().text()).toBe('mcb-prod-eu-central');

      await key('Delete');
      await nextTick();
      expect(status().text()).toBe('Removed mcb-prod-eu-central');
    });

    it('removes a token by its button', async () => {
      mountMulti({ modelValue: ['dr', 'archive'] });

      await wrapper!
        .get('button[aria-label="Remove mcb-dr-us-east"]')
        .trigger('click');
      expect(last()).toEqual([['archive']]);
    });

    it('clears to an empty array', async () => {
      mountMulti({ modelValue: ['dr'], clearable: true });

      await wrapper!.get('button[aria-label="Clear"]').trigger('click');
      expect(last()).toEqual([[]]);
    });

    it('counts the tokens past maxTagCount', () => {
      mountMulti({ modelValue: ['dr', 'archive', 'prod'], maxTagCount: 1 });

      expect(tokens()).toEqual(['mcb-dr-us-east']);
      expect(wrapper!.get('.c-select__more').text()).toBe('+2 more');
    });

    it('keeps the tokens but drops their buttons when disabled', () => {
      mountMulti({ modelValue: ['dr'], disabled: true });

      expect(tokens()).toEqual(['mcb-dr-us-east']);
      expect(wrapper!.find('.c-token button').exists()).toBe(false);
    });
  });

  describe('allowCreate', () => {
    async function type(text: string) {
      const input = wrapper!.get<HTMLInputElement>('input');

      input.element.value = text;
      await input.trigger('input');
    }

    it('offers the typed text as a row and picks it', async () => {
      mountSelect({ allowCreate: true });

      await type('ap-east-1');
      expect(activeLabel()).toBe('ap-east-1');

      await key('Enter');
      expect(wrapper!.emitted('update:modelValue')).toEqual([['ap-east-1']]);
    });

    it('shows a value the list does not hold as itself', () => {
      mountSelect({ allowCreate: true, modelValue: 'ap-east-1' });
      expect(wrapper!.get('input').element.value).toBe('ap-east-1');
    });

    it('keeps the cursor on a match, the typed row a step up', async () => {
      mountSelect({ allowCreate: true });

      await type('eu');
      expect(activeLabel()).toContain('eu-central-1');

      await key('ArrowUp');
      expect(activeLabel()).toBe('eu');
    });

    it('offers no row for text an option already is', async () => {
      mountSelect({ allowCreate: true });

      await type('eu-west-2');
      expect(list()!.querySelectorAll('[role="option"]')).toHaveLength(1);
    });

    it('adds the typed text as a token with multiple', async () => {
      mountSelect({ allowCreate: true, multiple: true, modelValue: [] });

      await type('ap-east-1');
      await key('Enter');
      expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([
        ['ap-east-1'],
      ]);
    });
  });
});

describe('CSelect remote', () => {
  const HOSTS = [
    { value: 'h1', label: 'osd-host-01', description: 'ceph-prod-fra' },
    { value: 'h2', label: 'osd-host-02', description: 'ceph-prod-fra' },
  ];

  async function type(text: string) {
    const input = wrapper!.get<HTMLInputElement>('input');

    input.element.value = text;
    await input.trigger('input');
  }

  function rows(): string[] {
    return [...(list()?.querySelectorAll('[role="option"]') ?? [])].map(
      (row) => row.textContent?.trim() ?? '',
    );
  }

  it('takes typing, emits it as `search` and leaves the options as given', async () => {
    mountSelect({ remote: true, options: HOSTS });

    // A text the options do not hold: the server found them for it.
    await type('fra');

    expect(wrapper!.emitted('search')).toEqual([['fra']]);
    expect(rows()).toHaveLength(2);
  });

  it('emits an empty search when the list closes', async () => {
    mountSelect({ remote: true, options: HOSTS });

    await type('osd');
    await key('Escape');

    expect(wrapper!.emitted('search')!.at(-1)).toEqual(['']);
  });

  it('keeps a pick’s label when the next answer no longer holds it', async () => {
    // The server's answer to an empty search holds none of these hosts.
    const onSearch = vi.fn((text: string) => {
      if (text === '') {
        void wrapper!.setProps({ options: [] });
      }
    });

    mountSelect({ remote: true, options: HOSTS, onSearch });

    await type('01');
    await key('Enter');
    await flushPromises();

    expect(wrapper!.emitted('update:modelValue')).toEqual([['h1']]);
    // The pick emptied the field: the app searched again, and its answer
    // replaced the options.
    expect(onSearch).toHaveBeenLastCalledWith('');
    await wrapper!.setProps({ modelValue: 'h1' });
    // No row holds h1 any more.
    expect(list()?.querySelectorAll('[role="option"]').length ?? 0).toBe(0);
    expect(wrapper!.get('input').element.value).toBe('osd-host-01');
  });

  it('keeps the tokens’ labels with multiple', async () => {
    mountSelect({
      remote: true,
      multiple: true,
      options: HOSTS,
      modelValue: [],
    });

    await type('host');
    await key('Enter');
    await wrapper!.setProps({
      modelValue: (
        wrapper!.emitted('update:modelValue')!.at(-1) as [string[]]
      )[0],
    });
    await wrapper!.setProps({ options: [{ value: 'h9', label: 'other' }] });

    expect(wrapper!.text()).toContain('osd-host-01');
  });

  it('picks nothing with Enter while the answer is on its way', async () => {
    mountSelect({ remote: true, options: HOSTS, loading: true });

    await type('osd');
    await key('Enter');

    expect(wrapper!.emitted('update:modelValue')).toBeUndefined();
  });

  it('offers the typed text as a row with allowCreate, a step above the answer', async () => {
    mountSelect({ remote: true, allowCreate: true, options: HOSTS });

    await type('osd-host-99');
    // The server's answer is lit first, as a match is without `remote`.
    expect(activeLabel()).toContain('osd-host-01');

    await key('ArrowUp');
    expect(activeLabel()).toBe('osd-host-99');

    await key('Enter');
    expect(wrapper!.emitted('update:modelValue')).toEqual([['osd-host-99']]);
  });

  it('shows the spinner and walks no row while the answer is on its way', async () => {
    mountSelect({ remote: true, options: HOSTS, loading: true });

    await type('osd');

    expect(rows()).toHaveLength(0);
    expect(control().attributes('aria-activedescendant')).toBeUndefined();
  });
});

describe('CSelect readonly', () => {
  it('stays focusable and marked but does not open or change', async () => {
    const changes = vi.fn();

    mountSelect({
      readonly: true,
      modelValue: 'eu-west-2',
      'onUpdate:modelValue': changes,
    });

    expect(control().attributes('aria-readonly')).toBe('true');
    expect(control().attributes('disabled')).toBeUndefined();
    expect(control().attributes('aria-disabled')).toBeUndefined();
    await key('ArrowDown');
    await key('Enter');
    await control().trigger('click');
    expect(control().attributes('aria-expanded')).toBe('false');
    expect(list()).toBeNull();
    expect(changes).not.toHaveBeenCalled();
  });

  it('keeps a filterable one shut and its text read-only', async () => {
    mountSelect({ readonly: true, filterable: true, modelValue: null });

    expect(control().attributes('readonly')).toBeDefined();
    expect(control().attributes('aria-readonly')).toBe('true');
    await key('ArrowDown');
    expect(control().attributes('aria-expanded')).toBe('false');
  });
});

describe('CSelect attributes', () => {
  it.each([
    ['a plain select', {}],
    ['a filtered one', { filterable: true }],
    ['a multiple one', { multiple: true, modelValue: [] }],
  ])(
    'puts id, autofocus and aria-describedby on %s’s control, class on its box',
    (_, props) => {
      wrapper = mount(CSelect, {
        props: { options: REGIONS, ...props },
        attrs: {
          id: 'region',
          autofocus: true,
          'aria-describedby': 'region-help',
          class: 'wide',
          'data-test': 'pick',
        },
        attachTo: document.body,
      });
      const combo = control();

      expect(combo.attributes('id')).toBe('region');
      expect(combo.attributes('autofocus')).toBeDefined();
      expect(combo.attributes('aria-describedby')).toBe('region-help');
      expect(combo.attributes('data-test')).toBe('pick');
      expect(wrapper.get('.c-select').classes()).toContain('wide');
      expect(wrapper.get('.c-select').attributes('id')).toBeUndefined();
    },
  );

  it('is named by a label written by hand, and its press focuses it', async () => {
    wrapper = mount(
      {
        render: () => [
          h('label', { for: 'region' }, 'Region'),
          h(CSelect, { id: 'region', options: REGIONS }),
        ],
      },
      { attachTo: document.body },
    );
    const label = wrapper.get<HTMLLabelElement>('label').element;

    expect(label.control).toBe(control().element);
    // What a press on the label does: a click on the button, not from a
    // pointer and not from Enter or Space.
    control().element.click();
    await nextTick();
    expect(document.activeElement).toBe(control().element);
  });
});

// 1,000 buckets on two clusters; a heading is 24 px, an option 36, and the
// list shows 264 px.
const MANY: SelectEntry[] = ['fra', 'ams'].map((cluster, at) => ({
  type: 'group',
  key: cluster,
  label: `ceph-${cluster}`,
  children: Array.from({ length: 500 }, (_, i) => ({
    value: `${cluster}-${i}`,
    label: `${at === 0 ? 'bucket' : 'archive'}-${String(i).padStart(4, '0')}`,
  })),
}));

describe('CSelect with virtualScroll', () => {
  let undo: () => void;

  beforeEach(() => {
    undo = stubVirtualLayout({
      heightOf: (element) =>
        element.classList.contains('c-select__group') ? 24 : 36,
      isBox: (element) => element.classList.contains('c-select__list'),
      viewHeight: 264,
    });
  });

  afterEach(() => undo());

  async function settle() {
    await flushPromises();
    await nextTick();
  }

  function lit(): HTMLElement | null {
    const id = control().attributes('aria-activedescendant');

    return id ? document.getElementById(id) : null;
  }

  it('draws the rows in sight and the lit one, which says its place', async () => {
    mountSelect({ options: MANY, modelValue: 'ams-400', virtualScroll: true });
    await key('ArrowDown');
    await settle();

    expect(list()!.querySelectorAll('[role="option"]').length).toBeLessThan(40);
    expect(lit()?.textContent?.trim()).toBe('archive-0400');
    expect(lit()!.getAttribute('aria-posinset')).toBe('401');
    expect(lit()!.getAttribute('aria-setsize')).toBe('500');
    // Its group is named though its heading is far above.
    const group = lit()!.closest('[role="group"]')!;

    expect(group.getAttribute('aria-label')).toBe('ceph-ams');
    expect(group.querySelector('.c-select__group')).toBeNull();
  });

  it('walks every option with the keys, the lit one always drawn', async () => {
    mountSelect({ options: MANY, virtualScroll: true });
    await key('ArrowDown');
    await settle();
    expect(lit()?.textContent?.trim()).toBe('bucket-0000');

    await key('End');
    await settle();
    expect(lit()?.textContent?.trim()).toBe('archive-0499');

    await key('Home');
    await key('PageDown');
    await settle();
    expect(lit()?.textContent?.trim()).toBe('bucket-0010');

    // Typing goes to the next label starting with it, far down.
    await key('a');
    await settle();
    expect(lit()?.textContent?.trim()).toBe('archive-0000');

    await key('Enter');
    expect(wrapper!.emitted('update:modelValue')?.at(-1)).toEqual(['ams-0']);
  });

  it('keeps the lit option drawn when the list is scrolled away from it', async () => {
    mountSelect({ options: MANY, virtualScroll: true });
    await key('ArrowDown');
    await settle();

    const box = document.body.querySelector('.c-select__list')!;

    await scrollBox(box, 20_000);
    // Row 0 is the first group's heading.
    expect(drawnIndexes(box)[0]).toBe(1);
    expect(Math.max(...drawnIndexes(box))).toBeGreaterThan(500);
    expect(lit()?.textContent?.trim()).toBe('bucket-0000');

    await key('ArrowDown');
    await settle();
    expect(lit()?.textContent?.trim()).toBe('bucket-0001');
  });

  it('filters, and says when nothing matches', async () => {
    mountSelect({ options: MANY, virtualScroll: true, filterable: true });
    await control().setValue('archive-049');
    await settle();

    expect(list()!.querySelectorAll('[role="option"]')).toHaveLength(10);
    expect(lit()?.textContent?.trim()).toBe('archive-0490');
    expect(lit()!.getAttribute('aria-setsize')).toBe('10');

    await control().setValue('nothing-like-it');
    await settle();
    expect(list()!.querySelectorAll('[role="option"]')).toHaveLength(0);
    expect(
      document.body.querySelector('.c-select__list [role="status"]')
        ?.textContent,
    ).toContain('Nothing matches “nothing-like-it”');
  });

  it('shows a narrowed list from its top, not where it was scrolled', async () => {
    mountSelect({ options: MANY, virtualScroll: true, filterable: true });
    await key('ArrowDown');
    await settle();

    const box = document.body.querySelector('.c-select__list')!;

    await scrollBox(box, 20_000);
    await control().setValue('archive');
    await settle();

    expect(box.scrollTop).toBe(0);
    // The scroll a browser reports: the first group's heading is drawn
    // above its first row.
    await scrollBox(box, box.scrollTop);
    expect(drawnIndexes(box)[0]).toBe(0);
  });

  it('with multiple, brings the picked row into view as the filter empties', async () => {
    mountSelect({
      options: MANY,
      virtualScroll: true,
      multiple: true,
      modelValue: [],
      'onUpdate:modelValue': (value: unknown) =>
        wrapper!.setProps({ modelValue: value }),
    });
    await control().setValue('archive-0300');
    await settle();
    expect(lit()?.textContent?.trim()).toBe('archive-0300');

    const reveal = vi.spyOn(Element.prototype, 'scrollIntoView');

    // Picked, the filter empties: the whole list is back, the row still lit.
    await key('Enter');
    await settle();

    expect(lit()?.textContent?.trim()).toBe('archive-0300');
    expect(reveal.mock.contexts.at(-1)).toBe(lit());
    reveal.mockRestore();
  });

  it('with multiple, picks options far apart into tokens', async () => {
    mountSelect({
      options: MANY,
      virtualScroll: true,
      multiple: true,
      modelValue: [],
      'onUpdate:modelValue': (value: unknown) =>
        wrapper!.setProps({ modelValue: value }),
    });
    await key('ArrowDown');
    await key(' ');

    for (let i = 0; i < 70; i++) {
      await key('PageDown');
    }
    await key(' ');
    await settle();

    expect(lit()?.textContent?.trim()).toBe('archive-0200');
    expect(wrapper!.findAll('.c-select__tokens button').length).toBeGreaterThan(
      0,
    );
    expect(wrapper!.text()).toContain('bucket-0000');
    expect(wrapper!.text()).toContain('archive-0200');
  });
});
