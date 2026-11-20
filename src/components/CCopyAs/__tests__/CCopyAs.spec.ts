import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import CCopyAs from '../CCopyAs.vue';

enableAutoUnmount(afterEach);

const FORMATS = [
  { key: 'cli', label: 'chorusctl', code: 'chorusctl node drain osd.7' },
  { key: 'curl', label: 'curl', code: 'curl -X POST /drain' },
];

function clipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);

  Object.assign(navigator, { clipboard: { writeText } });

  return writeText;
}

async function settle() {
  await nextTick();
  await nextTick();
}

describe('CCopyAs', () => {
  it('names the first format when none is chosen', () => {
    const wrapper = mount(CCopyAs, { props: { formats: FORMATS } });

    expect(wrapper.get('.c-copy-as__main').text()).toBe('Copy as chorusctl');
  });

  it('copies the chosen format and emits it', async () => {
    const writeText = clipboard();
    const wrapper = mount(CCopyAs, {
      props: { formats: FORMATS, format: 'curl' },
    });

    await wrapper.get('.c-copy-as__main').trigger('click');
    await settle();

    expect(writeText).toHaveBeenCalledWith('curl -X POST /drain');
    expect(wrapper.emitted('copy')?.[0]).toEqual([FORMATS[1]]);
    // The label stays, so the arrow beside it does not move.
    expect(wrapper.get('.c-copy-as__main').text()).toBe('Copy as curl');
    expect(wrapper.get('[role="status"]').text()).toBe('Copied');
  });

  it('says it copied in a tooltip, and goes back', async () => {
    vi.useFakeTimers();
    clipboard();

    const wrapper = mount(CCopyAs, {
      props: { formats: FORMATS, copiedLabel: 'Copied to clipboard' },
      attachTo: document.body,
    });

    await wrapper.get('.c-copy-as__main').trigger('click');
    await vi.advanceTimersByTimeAsync(0);

    expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(
      'Copied to clipboard',
    );

    await vi.advanceTimersByTimeAsync(1500);

    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(wrapper.get('[role="status"]').text()).toBe('');
    vi.useRealTimers();
  });

  it('falls back to the first format when the chosen one is gone', () => {
    const wrapper = mount(CCopyAs, {
      props: { formats: FORMATS, format: 'terraform' },
    });

    expect(wrapper.get('.c-copy-as__main').text()).toBe('Copy as chorusctl');
  });

  it('copies nothing while disabled', async () => {
    const writeText = clipboard();
    const wrapper = mount(CCopyAs, {
      props: { formats: FORMATS, disabled: true },
    });

    await wrapper.get('.c-copy-as__main').trigger('click');
    await settle();

    expect(writeText).not.toHaveBeenCalled();
    expect(wrapper.emitted('copy')).toBeUndefined();
  });

  it('gives the arrow an accessible name, disabled with one format', () => {
    const wrapper = mount(CCopyAs, { props: { formats: [FORMATS[0]] } });
    const more = wrapper.get('.c-copy-as__more');

    expect(more.attributes('aria-label')).toBe('Choose a format');
    expect(more.attributes('disabled')).toBeDefined();
  });
});
