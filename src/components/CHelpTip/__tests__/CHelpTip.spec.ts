import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import CHelpTip from '../CHelpTip.vue';

enableAutoUnmount(afterEach);

function panel(): HTMLElement | null {
  return document.body.querySelector('[role="dialog"]');
}

async function settle() {
  await nextTick();
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve));
}

describe('CHelpTip', () => {
  it('is a named button, with no browser tooltip of its own', () => {
    const wrapper = mount(CHelpTip, {
      props: { content: 'Counted on raw space.', ariaLabel: 'Help: quota' },
      attachTo: document.body,
    });
    const button = wrapper.get('button');

    expect(button.attributes('aria-label')).toBe('Help: quota');
    expect(button.attributes('title')).toBeUndefined();
    expect(button.attributes('aria-haspopup')).toBe('dialog');
    expect(button.attributes('type')).toBe('button');
  });

  it('is named "Help" when no label is given', () => {
    const wrapper = mount(CHelpTip, { props: { content: 'Text' } });

    expect(wrapper.get('button').attributes('aria-label')).toBe('Help');
  });

  it('opens on a click, shows the help and closes on Esc', async () => {
    const wrapper = mount(CHelpTip, {
      props: { content: 'Placement groups can only grow.' },
      attachTo: document.body,
    });

    await wrapper.get('button').trigger('click');
    await settle();
    expect(panel()?.textContent).toContain('Placement groups can only grow.');
    expect(panel()?.getAttribute('aria-label')).toBe('Help');

    panel()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await settle();
    expect(panel()).toBeNull();
  });

  it('opens after the pointer rests on it', async () => {
    vi.useFakeTimers();
    const wrapper = mount(CHelpTip, {
      props: { content: 'Counted on raw space.' },
      attachTo: document.body,
    });

    await wrapper.get('button').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(200);
    expect(panel()).toBeNull();

    await vi.advanceTimersByTimeAsync(250);
    expect(panel()?.textContent).toContain('Counted on raw space.');
    vi.useRealTimers();
  });

  it('takes markup from its slot in place of content', async () => {
    const wrapper = mount(CHelpTip, {
      slots: {
        content: 'Applies to new objects. <a href="#docs">Learn more</a>',
      },
      attachTo: document.body,
    });

    await wrapper.get('button').trigger('click');
    await settle();
    expect(panel()?.querySelector('a')?.textContent).toBe('Learn more');
  });

  it('keeps its click from the element around it', async () => {
    const onClick = vi.fn();
    const wrapper = mount(
      {
        components: { CHelpTip },
        template:
          '<div @click="onClick">Usage <CHelpTip content="Raw space." /></div>',
        setup: () => ({ onClick }),
      },
      { attachTo: document.body },
    );

    await wrapper.get('button').trigger('click');
    expect(onClick).not.toHaveBeenCalled();
  });
});
