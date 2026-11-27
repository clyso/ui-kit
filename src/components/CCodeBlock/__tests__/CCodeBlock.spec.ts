import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import CCopyButton from '../../CCopyButton/CCopyButton.vue';
import CCodeBlock from '../CCodeBlock.vue';

describe('CCodeBlock', () => {
  it('shows plain text as it is, escaped', () => {
    const wrapper = mount(CCodeBlock, {
      props: { code: '<b>not bold</b> & more' },
    });
    const code = wrapper.get('pre');

    expect(code.text()).toBe('<b>not bold</b> & more');
    expect(code.find('b').exists()).toBe(false);
  });

  it('colours a language', () => {
    const wrapper = mount(CCodeBlock, {
      props: { code: '{ "versions": true }', language: 'json' },
    });

    expect(wrapper.find('.hljs-attr').text()).toBe('"versions"');
    expect(wrapper.find('.hljs-literal').text()).toBe('true');
  });

  it('reads a Vue binding as TypeScript', () => {
    const wrapper = mount(CCodeBlock, {
      props: { code: '<CButton :loading="saving" />', language: 'vue' },
    });

    expect(wrapper.find('.hljs-attr').text()).toBe(':loading');
    expect(wrapper.get('pre').text()).toBe('<CButton :loading="saving" />');
  });

  it('copies the code and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.assign(navigator, { clipboard: { writeText } });

    const wrapper = mount(CCodeBlock, {
      props: { code: 'ceph -s', title: 'Status' },
    });
    const button = wrapper.get('.c-code-block__copy button');

    expect(wrapper.get('.c-code-block__title').text()).toBe('Status');

    await button.trigger('click');
    await Promise.resolve();

    expect(writeText).toHaveBeenCalledWith('ceph -s');
    expect(wrapper.emitted('copy')).toEqual([['ceph -s']]);
    // The label stays; the result is said beside it.
    expect(button.text()).toBe('Copy');
    expect(wrapper.get('[role="status"]').text()).toBe('Copied');
  });

  it('has no copy button when not copyable, and no rail when plain', () => {
    const wrapper = mount(CCodeBlock, {
      props: { code: 'ceph -s', copyable: false, plain: true, wrap: true },
    });

    expect(wrapper.find('.c-code-block__copy').exists()).toBe(false);
    expect(wrapper.classes()).toContain('c-code-block--plain');
    expect(wrapper.get('pre').classes()).toContain('c-code-block__code--wrap');
  });

  it('shows a language it does not know as text', () => {
    const wrapper = mount(CCodeBlock, {
      props: { code: '<x>', language: 'rust' as never },
    });

    expect(wrapper.get('pre').text()).toBe('<x>');
  });

  it('copies without the clipboard API, by selection', async () => {
    Object.assign(navigator, { clipboard: undefined });
    const execCommand = vi.fn().mockReturnValue(true);

    Object.assign(document, { execCommand });

    const wrapper = mount(CCodeBlock, { props: { code: 'ceph -s' } });

    await wrapper.get('.c-code-block__copy button').trigger('click');
    await Promise.resolve();

    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(wrapper.emitted('copy')).toEqual([['ceph -s']]);
  });

  it('shows a language named like an object key as text', () => {
    const wrapper = mount(CCodeBlock, {
      props: { code: 'x', language: 'constructor' as never },
    });

    expect(wrapper.get('pre').text()).toBe('x');
  });

  it('passes its words, the refusal too, to the copy button', () => {
    const wrapper = mount(CCodeBlock, {
      props: {
        code: 'ceph -s',
        copyText: 'Copy command',
        copiedText: 'Command copied',
        failedText: 'Could not copy the command',
      },
    });

    const copy = wrapper.findComponent(CCopyButton);

    expect(copy.props('label')).toBe('Copy command');
    expect(copy.props('copiedText')).toBe('Command copied');
    expect(copy.props('failedText')).toBe('Could not copy the command');
  });
});

describe('highlight, vue bindings', () => {
  it('reads @event, #slot and entities in a binding as code', async () => {
    const { highlight } = await import('../highlight');
    const html = highlight(
      '<a @click="go(1)" #item="{ a }" :t="a &gt; b">',
      'vue',
    );

    expect(html).not.toContain('&lt;span');
    expect(html).toContain('<span class="hljs-title function_">go</span>');
    expect(html).toContain('<span class="hljs-number">1</span>');
  });
});
