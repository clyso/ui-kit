import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, nextTick } from 'vue';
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
});
