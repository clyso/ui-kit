import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DropdownOption } from '../../../types/dropdown';
import CButton from '../../CButton/CButton.vue';
import CTooltip from '../../CTooltip/CTooltip.vue';
import CDropdown from '../CDropdown.vue';

const options: DropdownOption[] = [
  { key: 'edit', label: 'Edit', icon: 'edit', shortcut: '⌘E' },
  { key: 'duplicate', label: 'Duplicate' },
  { key: 'archive', label: 'Archive', disabled: true },
  {
    type: 'group',
    key: 'export',
    label: 'Export',
    children: [
      { key: 'csv', label: 'CSV', description: 'One row per object' },
      { key: 'json', label: 'JSON' },
    ],
  },
  { type: 'divider' },
  { key: 'delete', label: 'Delete', danger: true },
];

let wrapper: VueWrapper | undefined;

function mountDropdown(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {},
) {
  wrapper = mount(CDropdown, {
    attachTo: document.body,
    props: { options, ...props },
    slots: { default: () => h(CButton, null, () => 'Actions'), ...slots },
  });

  return wrapper;
}

function trigger(): HTMLElement {
  return document.querySelector('button')!;
}

function menu(): HTMLElement | null {
  return document.querySelector('[role="menu"]');
}

function rows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
}

async function settle(): Promise<void> {
  await flushPromises();
  await nextTick();
  await flushPromises();
}

async function key(target: Element, name: string): Promise<void> {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true }),
  );
  await settle();
}

async function clickTrigger(fromKeyboard = false): Promise<void> {
  trigger().dispatchEvent(
    new MouseEvent('click', { bubbles: true, detail: fromKeyboard ? 0 : 1 }),
  );
  await settle();
}

describe('CDropdown', () => {
  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    document.body.innerHTML = '';
  });

  it('marks the trigger as opening a menu, closed', () => {
    mountDropdown();

    expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().hasAttribute('aria-controls')).toBe(false);
    expect(menu()).toBeNull();
  });

  it('opens a menu named by its trigger, outside the page tree', async () => {
    mountDropdown();
    await clickTrigger();

    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(trigger().getAttribute('aria-controls')).toBe(menu()?.id);
    expect(menu()?.getAttribute('aria-labelledby')).toBe(trigger().id);
    expect(menu()?.parentElement).toBe(document.body);
  });

  it('takes the app’s id and name for its menu, the trigger and its groups following', async () => {
    wrapper = mount(CDropdown, {
      attachTo: document.body,
      props: { options },
      attrs: { id: 'row-actions', 'aria-labelledby': 'actions-heading' },
      slots: { default: () => h(CButton, null, () => 'Actions') },
    });
    await clickTrigger();

    expect(menu()?.id).toBe('row-actions');
    expect(trigger().getAttribute('aria-controls')).toBe('row-actions');
    expect(menu()?.getAttribute('aria-labelledby')).toBe('actions-heading');
    expect(
      menu()?.querySelector('[role="group"]')?.getAttribute('aria-labelledby'),
    ).toBe('row-actions-export');
    expect(
      document.getElementById('row-actions-export')?.textContent,
    ).toContain('Export');
  });

  it('puts #icon in place of every item’s icon, groups included', async () => {
    mountDropdown(
      {},
      {
        icon: ({ option }: { option: { key: string } }) =>
          h('b', { class: 'mine' }, option.key),
      },
    );
    await clickTrigger();

    const icons = rows().map(
      (row) => row.querySelector('.c-dropdown-row__icon')?.textContent,
    );

    expect(icons).toEqual([
      'edit',
      'duplicate',
      'archive',
      'csv',
      'json',
      'delete',
    ]);
    expect(document.querySelectorAll('.c-dropdown-row__icon svg')).toHaveLength(
      0,
    );
    // The label and its description stay the dropdown's own.
    expect(rows()[3]!.textContent).toContain('One row per object');
  });

  it('gives items, groups and dividers their roles', async () => {
    mountDropdown();
    await clickTrigger();

    expect(rows().map((row) => row.getAttribute('role'))).toEqual(
      Array(6).fill('menuitem'),
    );
    expect(document.querySelector('[role="separator"]')).not.toBeNull();

    const group = document.querySelector('[role="group"]')!;

    expect(
      document
        .getElementById(group.getAttribute('aria-labelledby')!)
        ?.textContent?.trim(),
    ).toBe('Export');
    expect(rows()[2]?.getAttribute('aria-disabled')).toBe('true');
  });

  it('starts on the first item when opened from the keyboard', async () => {
    mountDropdown();
    await clickTrigger(true);

    expect(document.activeElement).toBe(rows()[0]);
  });

  it('opens on the first item with ↓ and on the last with ↑', async () => {
    mountDropdown();
    await key(trigger(), 'ArrowDown');

    expect(document.activeElement).toBe(rows()[0]);

    await key(menu()!, 'Escape');
    await key(trigger(), 'ArrowUp');

    expect(document.activeElement?.textContent).toContain('Delete');
  });

  it('moves with the arrows, around the ends, over disabled items', async () => {
    mountDropdown();
    await key(trigger(), 'ArrowDown');

    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('Duplicate');

    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('CSV');

    await key(document.activeElement!, 'End');
    expect(document.activeElement?.textContent).toContain('Delete');

    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('Edit');

    await key(document.activeElement!, 'ArrowUp');
    expect(document.activeElement?.textContent).toContain('Delete');

    await key(document.activeElement!, 'Home');
    expect(document.activeElement?.textContent).toContain('Edit');
  });

  it('moves with the arrows and by typing when the keys are numbers', async () => {
    mountDropdown({
      options: [
        { key: 10, label: '10 per page' },
        { key: 25, label: '25 per page' },
        { key: 50, label: '50 per page' },
      ],
      modelValue: 25,
    });
    await key(trigger(), 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('10 per page');

    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('25 per page');

    await key(document.activeElement!, '5');
    expect(document.activeElement?.textContent).toContain('50 per page');

    await key(document.activeElement!, 'Enter');
    expect(wrapper!.emitted('update:modelValue')?.[0]).toEqual([50]);
  });

  it('jumps to an item by typing its first letters', async () => {
    mountDropdown();
    await key(trigger(), 'ArrowDown');

    await key(document.activeElement!, 'j');
    expect(document.activeElement?.textContent).toContain('JSON');

    await key(document.activeElement!, 'd');
    expect(document.activeElement?.textContent).toContain('Delete');
  });

  it('runs an item with Enter, closes and gives the focus back', async () => {
    const dropdown = mountDropdown();

    await key(trigger(), 'ArrowDown');
    await key(document.activeElement!, 'ArrowDown');
    await key(document.activeElement!, 'Enter');

    expect(dropdown.emitted('select')?.[0]?.[0]).toBe('duplicate');
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it('runs an item on a click, and ignores a disabled one', async () => {
    const dropdown = mountDropdown();

    await clickTrigger();
    rows()[2]!.click();
    await settle();

    expect(dropdown.emitted('select')).toBeUndefined();
    expect(menu()).not.toBeNull();

    rows()[0]!.click();
    await settle();

    expect(dropdown.emitted('select')?.[0]?.[0]).toBe('edit');
    expect(menu()).toBeNull();
  });

  it('closes on Esc and Tab, back on the trigger', async () => {
    mountDropdown();

    await key(trigger(), 'ArrowDown');
    await key(document.activeElement!, 'Escape');
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(trigger());

    await key(trigger(), 'ArrowDown');
    await key(document.activeElement!, 'Tab');
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it('closes on a press outside, leaving the focus where it went', async () => {
    mountDropdown();
    await clickTrigger();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();

    expect(menu()).toBeNull();
  });

  it('closes when its trigger is clicked again', async () => {
    mountDropdown();
    await clickTrigger();
    await clickTrigger();

    expect(menu()).toBeNull();
  });

  it('picks one of several with v-model, ticking the chosen one', async () => {
    const dropdown = mountDropdown({
      options: [
        { key: 'name', label: 'Name' },
        { key: 'size', label: 'Size' },
      ],
      modelValue: 'size',
    });

    await clickTrigger();

    expect(rows().map((row) => row.getAttribute('role'))).toEqual([
      'menuitemradio',
      'menuitemradio',
    ]);
    expect(rows().map((row) => row.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
    ]);

    rows()[0]!.click();
    await settle();

    expect(dropdown.emitted('update:modelValue')?.[0]).toEqual(['name']);
    expect(menu()).toBeNull();
  });

  it('keeps open when a toggle item is flipped', async () => {
    const dropdown = mountDropdown({
      options: [
        { key: 'full', label: 'Full document', checked: false },
        { key: 'copy', label: 'Copy YAML' },
      ],
    });

    await clickTrigger();

    expect(rows()[0]?.getAttribute('role')).toBe('menuitemcheckbox');
    expect(rows()[0]?.getAttribute('aria-checked')).toBe('false');

    rows()[0]!.click();
    await settle();

    expect(dropdown.emitted('select')?.[0]?.[0]).toBe('full');
    expect(menu()).not.toBeNull();
  });

  it('is held open or shut by the app through v-model:show', async () => {
    const dropdown = mountDropdown({ show: true });

    await settle();
    expect(menu()).not.toBeNull();

    await dropdown.setProps({ show: false });
    await settle();
    expect(menu()).toBeNull();

    await clickTrigger();
    expect(dropdown.emitted('update:show')?.at(-1)).toEqual([true]);
  });

  it('opened by the app from the keys starts on the first item, as a context menu', async () => {
    // A row's control, focused from the keyboard (a text field always
    // shows its focus): the menu key opens the menu through `show`.
    const field = document.createElement('input');

    document.body.append(field);
    field.focus();

    const dropdown = mountDropdown({ show: false });

    await dropdown.setProps({ show: true });
    await settle();

    expect(document.activeElement).toBe(rows()[0]);

    // Opened with nothing focused from the keys (a right click): the menu
    // holds the focus, no item lit.
    await dropdown.setProps({ show: false });
    await settle();
    (document.activeElement as HTMLElement | null)?.blur();
    await dropdown.setProps({ show: true });
    await settle();

    expect(document.activeElement).toBe(menu());
  });

  it('follows a link item through the router', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { render: () => null } },
        {
          path: '/endpoints/new',
          name: 'endpoint-new',
          component: { render: () => null },
        },
      ],
    });

    await router.push('/');
    await router.isReady();

    wrapper = mount(CDropdown, {
      attachTo: document.body,
      props: {
        options: [
          { key: 'new', label: 'New endpoint', to: { name: 'endpoint-new' } },
        ],
      },
      slots: { default: () => h(CButton, null, () => 'Add') },
      global: { plugins: [router] },
    });

    await clickTrigger();

    const link = rows()[0]!;

    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/endpoints/new');

    link.click();
    await settle();

    expect(router.currentRoute.value.path).toBe('/endpoints/new');
    expect(menu()).toBeNull();
  });

  it('leaves a modifier click on a link item to the browser', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { render: () => null } },
        { path: '/endpoints', component: { render: () => null } },
      ],
    });

    await router.push('/');
    await router.isReady();

    wrapper = mount(CDropdown, {
      attachTo: document.body,
      props: { options: [{ key: 'all', label: 'All', to: '/endpoints' }] },
      slots: { default: () => h(CButton, null, () => 'Go') },
      global: { plugins: [router] },
    });

    await clickTrigger();

    let prevented: boolean | undefined;

    // Records what the menu left of the click, then keeps jsdom from
    // following the link.
    const record = (event: Event) => {
      prevented = event.defaultPrevented;
      event.preventDefault();
    };

    document.addEventListener('click', record);
    rows()[0]!.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
      }),
    );
    document.removeEventListener('click', record);
    await settle();

    expect(prevented).toBe(false);
    expect(router.currentRoute.value.path).toBe('/');

    await new Promise((resolve) => setTimeout(resolve));
    await settle();

    expect(menu()).toBeNull();
  });

  it('follows a plain-link item itself when no router is installed', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const assign = vi.fn();

    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      assign,
    });
    mountDropdown({ options: [{ key: 'home', label: 'Home', to: '/home' }] });
    await clickTrigger();

    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    rows()[0]!.dispatchEvent(click);
    await settle();

    expect(click.defaultPrevented).toBe(true);
    expect(assign).toHaveBeenCalledWith('/home');
    vi.restoreAllMocks();
    warn.mockRestore();
  });

  it('opens from a trigger wrapped in a tooltip and refocuses it on close', async () => {
    mountDropdown(
      {},
      {
        default: () =>
          h(CTooltip, { content: 'Actions' }, () =>
            h('button', { id: 'actions' }, 'Actions'),
          ),
      },
    );
    await clickTrigger();

    expect(menu()).not.toBeNull();

    await key(menu()!, 'Escape');

    expect(menu()).toBeNull();
    expect(document.activeElement?.id).toBe('actions');
  });

  it('draws a link item as a plain link when no router is installed', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mountDropdown({ options: [{ key: 'home', label: 'Home', to: '/home' }] });
    await clickTrigger();

    expect(rows()[0]?.tagName).toBe('A');
    expect(rows()[0]?.getAttribute('href')).toBe('/home');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');
    warn.mockRestore();
  });

  it('keeps the id the app gave its trigger', async () => {
    mountDropdown(
      {},
      { default: () => h('button', { id: 'actions' }, 'Actions') },
    );
    await clickTrigger();

    expect(trigger().id).toBe('actions');
    expect(menu()?.getAttribute('aria-labelledby')).toBe('actions');
  });

  it('keeps Tab from an enclosing popover', async () => {
    mountDropdown();
    await clickTrigger(true);

    const outside = vi.fn();

    document.body.addEventListener('keydown', outside);
    await key(document.activeElement!, 'Tab');
    document.body.removeEventListener('keydown', outside);

    expect(outside).not.toHaveBeenCalled();
    expect(menu()).toBeNull();
  });

  it('leaves Home, End and Tab to a field in the header', async () => {
    mountDropdown({}, { header: () => h('input', { id: 'filter' }) });
    await clickTrigger();

    const field = document.getElementById('filter')!;

    field.focus();

    for (const name of ['Home', 'End', 'Tab']) {
      const event = new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
      });

      field.dispatchEvent(event);
      await settle();
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(field);
    }

    expect(menu()).not.toBeNull();
  });

  it('shows the shortcut, the description and the danger', async () => {
    mountDropdown();
    await clickTrigger();

    // Drawn by CKbd: the keys shown, and their names for a screen reader.
    expect(rows()[0]?.querySelector('.c-kbd__keys')?.textContent).toBe('⌘E');
    expect(rows()[3]?.textContent).toContain('One row per object');
    expect(rows()[5]?.classList).toContain('c-dropdown-row--danger');
  });

  it('takes a header and a footer, which can close it', async () => {
    mountDropdown(
      {},
      {
        header: ({ close }: { close: () => void }) =>
          h('button', { class: 'reset', onClick: close }, 'Reset'),
        footer: () => h('p', 'Only live clusters'),
      },
    );
    await clickTrigger();

    expect(menu()?.textContent).toContain('Only live clusters');

    (document.querySelector('.reset') as HTMLElement).click();
    await settle();

    expect(menu()).toBeNull();
  });

  it('lets the app draw an item', async () => {
    mountDropdown(
      {},
      {
        item: ({ option }: { option: { label: string } }) =>
          h('b', { class: 'mine' }, option.label),
      },
    );
    await clickTrigger();

    expect(document.querySelectorAll('.mine')).toHaveLength(6);
  });

  it('stays open on a press on a toast', async () => {
    mountDropdown();
    await clickTrigger();

    const host = document.createElement('div');

    host.className = 'c-toast-host';
    host.innerHTML = '<button>Dismiss</button>';
    document.body.append(host);
    host
      .querySelector('button')!
      .dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();

    expect(menu()).not.toBeNull();
    host.remove();
  });
});
