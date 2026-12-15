import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h, nextTick, type VNode } from 'vue';
import type { CodeLanguage } from '../../../types/code';
import CCopyButton from '../../CCopyButton/CCopyButton.vue';
import CCodeBlock from '../CCodeBlock.vue';
import highlightSource from '../highlight.ts?raw';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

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

describe('highlight, every language', () => {
  // A line of each: a language added to the list without one fails to
  // compile here.
  const SAMPLES: Record<Exclude<CodeLanguage, 'text'>, string> = {
    shell: 'ceph osd pool ls --format json',
    powershell: 'Get-ChildItem -Path C:\\data -Recurse',
    json: '{ "versions": true }',
    yaml: 'enabled: true',
    toml: '[server]\nport = 8080',
    ini: '[global]\nfsid = 1',
    properties: 'endpoint.region = eu-central-1',
    xml: '<Key>photos/a.jpg</Key>',
    typescript: 'const size: number = 1;',
    javascript: 'const size = 1;',
    html: '<a href="/">Home</a>',
    css: '.card { color: red; }',
    vue: '<CButton :loading="saving" />',
    python: 'def upload(key):\n    return True',
    go: 'func main() {}',
    java: 'public class Upload {}',
    kotlin: 'fun main() {}',
    csharp: 'public class Upload {}',
    c: 'int main(void) { return 0; }',
    cpp: 'auto size = 1;',
    rust: 'fn main() {}',
    ruby: 'def upload; end',
    php: '<?php echo 1;',
    swift: 'func upload() {}',
    sql: 'SELECT s.name FROM S3Object s',
    graphql: 'query { buckets { name } }',
    protobuf: 'message Bucket { string name = 1; }',
    dockerfile: 'FROM alpine:3.20',
    makefile: 'build:\n\tyarn build',
    nginx: 'server { listen 80; }',
    markdown: '# Buckets',
    diff: '+added\n-removed',
  };

  it.each(Object.entries(SAMPLES))('colours %s', async (language, code) => {
    const { highlight } = await import('../highlight');

    expect(highlight(code, language as CodeLanguage)).toMatch(
      /<span class="hljs-/,
    );
  });

  it("marks a patch's added and removed lines", async () => {
    const { highlight } = await import('../highlight');
    const html = highlight('+added\n-removed', 'diff');

    expect(html).toContain('<span class="hljs-addition">+added</span>');
    expect(html).toContain('<span class="hljs-deletion">-removed</span>');
  });

  it('colours a style block inside markup as CSS', async () => {
    const { highlight } = await import('../highlight');

    expect(highlight('<style>.card { color: red; }</style>', 'html')).toContain(
      'hljs-selector-class',
    );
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

describe('highlight, ini', () => {
  const numbers = (html: string) =>
    [...html.matchAll(/<span class="hljs-number">([^<]*)<\/span>/g)].map(
      ([, text]) => text,
    );

  it('colours a number only when it is the whole value', async () => {
    const { highlight } = await import('../highlight');

    expect(numbers(highlight('osd_pool_default_size = 3', 'ini'))).toEqual([
      '3',
    ]);
    expect(
      numbers(
        highlight(
          [
            'fsid = 100802c2-1ba3-4f1e-9d2a-0242ac120002',
            'mon_host = 10.0.1.11,10.0.1.12',
            'osd_data = /var/lib/ceph/osd/ceph-0',
            'bluestore_cache_size = 3G',
          ].join('\n'),
          'ini',
        ),
      ),
    ).toEqual([]);
  });

  it('colours on, off, true, false, yes and no only as words', async () => {
    const { highlight } = await import('../highlight');
    const literal = /<span class="hljs-literal">/;

    expect(highlight('mon_allow_pool_delete = true', 'ini')).toMatch(literal);
    expect(highlight('ms_backoff = backoff', 'ini')).not.toMatch(literal);
  });

  it('colours a signed number, never the digits after a sign inside a value', async () => {
    const { highlight } = await import('../highlight');

    expect(highlight('osd_recovery_sleep = -1', 'ini')).toContain(
      '<span class="hljs-number">-1</span>',
    );
    expect(highlight('rgw_zone = zone-2', 'ini')).not.toContain('hljs-number');
  });

  // The README's oldest Safari, 16.2, has no look back in a pattern: one in
  // a module's source is a syntax error there, and the module never loads.
  it('has no look back in its patterns, so it loads in Safari 16.2', () => {
    expect(highlightSource).not.toMatch(/\(\?<[!=]/);
  });

  it('floats the copy button over the code, and gives the code its size', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains('c-copy-button') ? 72 : 0;
      },
    );
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains('c-copy-button') ? 24 : 0;
      },
    );

    const wrapper = mount(CCodeBlock, {
      props: { code: 'radosgw-admin bucket stats --bucket=photos', wrap: true },
    });

    await nextTick();

    const block = wrapper.get('.c-code-block');

    // Beside the scroller, not in it: the code keeps the block's width.
    expect(wrapper.find('pre .c-code-block__copy').exists()).toBe(false);
    expect(wrapper.get('.c-code-block__copy').element.parentElement).toBe(
      block.element,
    );
    expect(block.attributes('style')).toContain('--_copy-w: 72px');
    expect(block.attributes('style')).toContain('--_copy-h: 24px');
    vi.restoreAllMocks();
  });
});

// Inside a provider whose locale changes the given words.
function inLocale(overrides: LocaleOverrides, render: () => VNode | VNode[]) {
  return mount(
    () =>
      h(
        CConfigProvider,
        { locale: extendLocale(en, overrides), target: 'self' },
        render,
      ),
    { attachTo: document.body },
  );
}

describe('CCodeBlock in a locale', () => {
  it('labels its copy button with the locale’s words', () => {
    const wrapper = inLocale(
      { codeBlock: { copy: 'Copy code' }, common: { copied: 'Done' } },
      () => h(CCodeBlock, { code: 'ls' }),
    );
    const button = wrapper.getComponent(CCopyButton);

    expect(button.props('label')).toBe('Copy code');
    expect(button.props('copiedText')).toBe('Done');
    expect(button.props('failedText')).toBe('Couldn’t copy');
  });
});
