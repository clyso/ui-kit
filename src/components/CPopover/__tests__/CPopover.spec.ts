import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import { useOverlayTarget } from '../../../composables/useOverlayLayer';
import CAlert from '../../CAlert/CAlert.vue';
import CButton from '../../CButton/CButton.vue';
import CTooltip from '../../CTooltip/CTooltip.vue';
import CPopover from '../CPopover.vue';

enableAutoUnmount(afterEach);

function panel(): HTMLElement | null {
  return document.body.querySelector('[role="dialog"]');
}

function mountPopover(props = {}) {
  return mount(CPopover, {
    props,
    slots: {
      default: '<button>Display</button>',
      content: '<button>Compact</button><button>Cozy</button>',
    },
    attachTo: document.body,
  });
}

function click(element: Element, detail: number): void {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }));
}

async function settle() {
  await nextTick();
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve));
}

describe('CPopover', () => {
  it('keeps the colour of an alert it is declared in from its panel’s buttons', async () => {
    const wrapper = mount(CAlert, {
      props: { color: 'error', title: 'Replication stopped' },
      slots: {
        actions: () =>
          h(
            CPopover,
            {},
            {
              default: () => h('button', { class: 'trigger' }, 'Why?'),
              content: () => h(CButton, { variant: 'ghost' }, () => 'Retry'),
            },
          ),
      },
      attachTo: document.body,
    });

    click(wrapper.get('.trigger').element, 1);
    await settle();
    const button = panel()?.querySelector('.c-button');

    expect(button).not.toBeNull();
    expect(button?.className).not.toMatch(/c-button--color-/);
  });

  it('gives the trigger the ARIA and opens on a click', async () => {
    const wrapper = mountPopover();
    const trigger = wrapper.get('button');

    expect(trigger.attributes('aria-haspopup')).toBe('dialog');
    expect(trigger.attributes('aria-expanded')).toBe('false');

    click(trigger.element, 1);
    await settle();

    expect(trigger.attributes('aria-expanded')).toBe('true');
    expect(panel()?.id).toBe(trigger.attributes('aria-controls'));
    expect(panel()?.getAttribute('aria-labelledby')).toBe(
      trigger.attributes('id'),
    );
    expect(wrapper.emitted('update:show')).toEqual([[true]]);
  });

  it('moves the focus in when opened from the keyboard, and back on Esc', async () => {
    const wrapper = mountPopover();
    const trigger = wrapper.get('button');

    click(trigger.element, 0);
    await settle();

    expect(document.activeElement?.textContent).toBe('Compact');

    panel()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await settle();

    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(trigger.element);
  });

  it('closes on a click outside', async () => {
    const wrapper = mountPopover();

    click(wrapper.get('button').element, 1);
    await settle();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();

    expect(panel()).toBeNull();
  });

  it('follows a bound show', async () => {
    const wrapper = mountPopover({ show: true, flush: true });

    await settle();

    expect(panel()?.classList).toContain('c-popover--flush');

    await wrapper.setProps({ show: false });

    expect(panel()).toBeNull();
  });

  it('keeps the body from scrolling with `scrollable` off', async () => {
    const wrapper = mountPopover({ show: true });

    await settle();

    expect(panel()?.classList).not.toContain('c-popover--fixed-body');

    await wrapper.setProps({ scrollable: false });

    expect(panel()?.classList).toContain('c-popover--fixed-body');
  });

  it('keeps the trigger’s own id', async () => {
    const wrapper = mount(CPopover, {
      slots: { default: '<button id="display">Display</button>', content: 'x' },
      attachTo: document.body,
    });

    click(wrapper.get('button').element, 1);
    await settle();

    expect(wrapper.get('button').attributes('id')).toBe('display');
    expect(panel()?.getAttribute('aria-labelledby')).toBe('display');
  });

  it('takes the app’s id and name for its panel, the trigger and the layer inside following', async () => {
    // What a select's list inside would be teleported to.
    const Floating = defineComponent({
      setup() {
        const target = useOverlayTarget();

        return () => h('p', { class: 'floating', 'data-to': target.value });
      },
    });
    const wrapper = mount(CPopover, {
      attrs: { id: 'display-panel', 'aria-labelledby': 'display-heading' },
      slots: {
        default: '<button>Display</button>',
        content: () => h(Floating),
      },
      attachTo: document.body,
    });

    click(wrapper.get('button').element, 1);
    await settle();

    expect(panel()?.id).toBe('display-panel');
    expect(wrapper.get('button').attributes('aria-controls')).toBe(
      'display-panel',
    );
    expect(panel()?.getAttribute('aria-labelledby')).toBe('display-heading');
    expect(
      document.body.querySelector('.floating')?.getAttribute('data-to'),
    ).toBe('#display-panel');
  });

  it('counts a click in a layer opened from the panel as inside', async () => {
    const wrapper = mountPopover();

    click(wrapper.get('button').element, 1);
    await settle();

    const nested = document.createElement('div');

    panel()?.append(nested);
    nested.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();

    expect(panel()).not.toBeNull();
  });

  it('opens from a trigger wrapped in a tooltip', async () => {
    const wrapper = mount(
      defineComponent({
        components: { CPopover, CTooltip },
        template: `<CPopover><CTooltip content="Filters"><button id="filters">F</button></CTooltip><template #content><button>Inside</button></template></CPopover>`,
      }),
      { attachTo: document.body },
    );
    const button = wrapper.get('#filters');

    expect(button.attributes('aria-haspopup')).toBe('dialog');

    click(button.element, 1);
    await settle();

    expect(panel()).not.toBeNull();
    expect(button.attributes('aria-expanded')).toBe('true');
  });

  it('draws an arrow by default, and none when asked', async () => {
    const wrapper = mountPopover();

    click(wrapper.get('button').element, 1);
    await settle();
    expect(panel()?.querySelector('.c-popover__arrow')).not.toBeNull();

    await wrapper.setProps({ showArrow: false });
    expect(panel()?.querySelector('.c-popover__arrow')).toBeNull();
  });

  it('names the panel by its title and shows the footer', async () => {
    const wrapper = mount(CPopover, {
      props: { title: 'Replication' },
      slots: {
        default: '<button>Open</button>',
        content: 'Body',
        footer: '<button>Pause</button>',
      },
      attachTo: document.body,
    });

    click(wrapper.get('button').element, 1);
    await settle();

    const heading = panel()!.querySelector('.c-popover__header')!;

    expect(heading.textContent).toBe('Replication');
    expect(panel()?.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(panel()?.querySelector('.c-popover__footer')?.textContent).toBe(
      'Pause',
    );
  });

  it('opens on focus and closes when the focus leaves', async () => {
    const wrapper = mount(CPopover, {
      props: { trigger: 'focus' },
      slots: { default: '<input />', content: 'Rules' },
      attachTo: document.body,
    });
    const input = wrapper.get('input').element as HTMLInputElement;

    input.focus();
    await settle();
    expect(panel()).not.toBeNull();

    input.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    await settle();
    expect(panel()).toBeNull();
  });

  it('leaves a manual popover to show alone', async () => {
    const wrapper = mountPopover({ trigger: 'manual' });

    click(wrapper.get('button').element, 1);
    await settle();
    expect(panel()).toBeNull();

    await wrapper.setProps({ show: true });
    await settle();
    expect(panel()).not.toBeNull();
  });

  it('does not open while disabled, and gives the trigger no ARIA', async () => {
    const wrapper = mountPopover({ disabled: true });
    const trigger = wrapper.get('button');

    click(trigger.element, 1);
    await settle();

    expect(panel()).toBeNull();
    expect(trigger.attributes('aria-haspopup')).toBeUndefined();
  });

  it('shows when mounted open', async () => {
    mountPopover({ show: true });
    await settle();

    expect(panel()?.hasAttribute('data-placed')).toBe(true);
  });

  it('closes for good when disabled while open', async () => {
    const wrapper = mountPopover();

    click(wrapper.get('button').element, 1);
    await settle();
    await wrapper.setProps({ disabled: true });
    await settle();
    await wrapper.setProps({ disabled: false });
    await settle();

    expect(panel()).toBeNull();
    expect(wrapper.emitted('update:show')!.at(-1)).toEqual([false]);
  });

  it('gives the focus back to the field inside a box trigger, without reopening', async () => {
    const wrapper = mount(CPopover, {
      props: { trigger: 'focus' },
      slots: {
        default: '<div><input /></div>',
        content: '<a href="#">Rules</a>',
      },
      attachTo: document.body,
    });
    const input = wrapper.get('input').element as HTMLInputElement;

    input.focus();
    await settle();
    panel()!.querySelector('a')!.focus();
    panel()!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await settle();

    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('draws the trigger again when its slot changes', async () => {
    const wrapper = mount({
      components: { CPopover },
      data: () => ({ rows: [{ key: 'a', name: 'photos' }] }),
      template: `<div><CPopover v-for="row in rows" :key="row.key">
        <button>{{ row.name }}</button>
        <template #content>Details</template>
      </CPopover></div>`,
    });

    expect(wrapper.get('button').text()).toBe('photos');

    // The same row, a new item: the slot is a new closure.
    await wrapper.setData({ rows: [{ key: 'a', name: 'invoices' }] });

    expect(wrapper.get('button').text()).toBe('invoices');
  });

  it('stays shut when the app closes it while a hover waits to open it', async () => {
    const wrapper = mountPopover({
      trigger: 'hover',
      show: true,
      showDelay: 50,
    });

    await settle();
    // The pointer rests on the panel: a hover waits to (re)open it.
    panel()!.dispatchEvent(new MouseEvent('mouseenter'));
    await wrapper.get('button').trigger('mouseenter');
    await wrapper.setProps({ show: false });
    await new Promise((resolve) => setTimeout(resolve, 120));

    expect(wrapper.emitted('update:show')?.some(([open]) => open)).toBeFalsy();
  });

  it('closes on Esc anywhere when the pointer opened it, and takes that Esc', async () => {
    const wrapper = mountPopover({ trigger: 'hover', showDelay: 0 });

    await wrapper.get('button').trigger('mouseenter');
    await new Promise((resolve) => setTimeout(resolve, 10));
    await settle();
    expect(panel()).not.toBeNull();

    // The focus is elsewhere on the page, in a dialog the popover is drawn over.
    const esc = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    document.body.dispatchEvent(esc);
    await settle();

    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
    expect(esc.defaultPrevented).toBe(true);
  });

  it('closes on Esc anywhere when a click opened it and the focus is on the page', async () => {
    const wrapper = mountPopover();

    // Safari: the clicked button does not take the focus.
    click(wrapper.get('button').element, 1);
    await settle();
    (document.activeElement as HTMLElement | null)?.blur();
    expect(panel()).not.toBeNull();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    );
    await settle();

    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
  });

  it('lets an Esc meant for an open list through, closing all the same', async () => {
    const wrapper = mountPopover({ trigger: 'hover', showDelay: 0 });
    const list = document.createElement('button');

    list.setAttribute('aria-expanded', 'true');
    document.body.append(list);
    list.focus();

    await wrapper.get('button').trigger('mouseenter');
    await new Promise((resolve) => setTimeout(resolve, 10));
    await settle();

    const esc = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    list.dispatchEvent(esc);
    await settle();

    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
    expect(esc.defaultPrevented).toBe(false);
    list.remove();
  });

  it('leaves the keys of a modal opened from the panel to the modal', async () => {
    const wrapper = mount(CPopover, {
      slots: {
        default: '<button>Open</button>',
        content: '<dialog open><button class="inner">Save</button></dialog>',
      },
      attachTo: document.body,
    });

    click(wrapper.get('button').element, 1);
    await settle();

    const inner = panel()!.querySelector<HTMLElement>('.inner')!;

    // The modal holds the focus.
    inner.focus();
    inner.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    inner.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    await settle();

    expect(panel()).not.toBeNull();
  });

  it('stays open on a press on a toast', async () => {
    const wrapper = mountPopover();

    click(wrapper.get('button').element, 1);
    await settle();

    const host = document.createElement('div');

    host.className = 'c-toast-host';
    document.body.append(host);
    host.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();

    expect(panel()).not.toBeNull();
    host.remove();
  });
});
