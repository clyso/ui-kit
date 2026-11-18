import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import CTerminal from '../CTerminal.vue';

describe('CTerminal', () => {
  it('draws commands after the prompt and output as text', () => {
    const wrapper = mount(CTerminal, {
      props: {
        lines: [{ kind: 'command', text: 'ceph -s' }, 'HEALTH_OK'],
        prompt: '#',
      },
    });
    const lines = wrapper.findAll('.c-terminal__line');

    expect(lines[0].classes()).toContain('c-terminal__line--command');
    expect(lines[0].text()).toBe('# ceph -s');
    expect(lines[1].text()).toBe('HEALTH_OK');
  });

  it('shows the title bar only with a title', async () => {
    const wrapper = mount(CTerminal, { props: { lines: [] } });

    expect(wrapper.find('.c-terminal__head').exists()).toBe(false);
    await wrapper.setProps({ title: 'ceph · stockholm-1' });
    expect(wrapper.get('.c-terminal__title').text()).toBe('ceph · stockholm-1');
  });

  it('colours a line by its tone, over its ANSI codes', () => {
    const wrapper = mount(CTerminal, {
      props: {
        lines: [
          { text: 'set \u001b[32mok\u001b[0m', tone: 'warn' },
          'x \u001b[31mfail\u001b[0m',
        ],
      },
    });
    const [first, second] = wrapper.findAll('.c-terminal__line');

    expect(first.classes()).toContain('c-terminal__tone--warn');
    expect(first.find('.c-terminal__tone--ok').exists()).toBe(false);
    expect(second.get('.c-terminal__tone--error').text()).toBe('fail');
  });

  it('draws a waiting prompt with the cursor', () => {
    const wrapper = mount(CTerminal, { props: { lines: [], cursor: true } });

    expect(wrapper.find('.c-terminal__cursor').exists()).toBe(true);
  });

  it('never renders markup from the text', () => {
    const wrapper = mount(CTerminal, {
      props: { lines: ['<img src=x onerror=alert(1)>'] },
    });

    expect(wrapper.find('img').exists()).toBe(false);
  });

  it('keeps ids and places apart in its keys', async () => {
    const wrapper = mount(CTerminal, {
      props: { lines: [{ id: 1, text: 'job started' }, 'out A'] },
    });

    await wrapper.setProps({
      lines: [{ id: 1, text: 'job started' }, 'out A', 'out B'],
    });
    await wrapper.setProps({
      lines: ['banner', { id: 1, text: 'job started' }, 'out A', 'out B'],
    });

    expect(wrapper.findAll('.c-terminal__line').map((l) => l.text())).toEqual([
      'banner',
      'job started',
      'out A',
      'out B',
    ]);
  });

  it('copies an empty line as one', () => {
    const wrapper = mount(CTerminal, { props: { lines: ['a', '', 'b'] } });

    expect(wrapper.findAll('.c-terminal__line')[1].find('br').exists()).toBe(
      true,
    );
  });

  it('is named and focusable only when it scrolls', async () => {
    const wrapper = mount(CTerminal, { props: { lines: ['a'] } });
    const body = wrapper.get('.c-terminal__body');

    expect(body.attributes('aria-label')).toBe('Terminal output');
    expect(body.attributes('tabindex')).toBeUndefined();
    // jsdom lays nothing out: the body is told it overflows.
    Object.defineProperty(body.element, 'scrollHeight', { value: 400 });
    Object.defineProperty(body.element, 'clientHeight', { value: 120 });
    await wrapper.setProps({ maxHeight: 120, lines: ['a', 'b'] });
    await nextTick();
    await nextTick();
    expect(body.attributes('tabindex')).toBe('0');
  });

  it('draws each line of a chunk as a line of its own', () => {
    const wrapper = mount(CTerminal, {
      props: { lines: [{ kind: 'command', text: 'ls\nb\n' }, 'c'] },
    });
    const lines = wrapper.findAll('.c-terminal__line');

    expect(lines.map((line) => line.text())).toEqual(['$ ls', 'b', 'c']);
  });

  it('tells a numeric id from its text', () => {
    const wrapper = mount(CTerminal, {
      props: {
        lines: [
          { id: 1, text: 'a' },
          { id: '1', text: 'b' },
        ],
      },
    });

    expect(wrapper.findAll('.c-terminal__line')).toHaveLength(2);
  });
});
