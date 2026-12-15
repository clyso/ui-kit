import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, type VNode } from 'vue';
import CDiffView from '../CDiffView.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

const BEFORE = 'spec:\n  mode: async\n  workers: 8\n';
const AFTER = 'spec:\n  mode: sync\n  workers: 8\n  buckets: 2\n';

describe('CDiffView', () => {
  it('draws removed lines as del and added ones as ins, with a glyph', () => {
    const wrapper = mount(CDiffView, {
      props: { before: BEFORE, after: AFTER, language: 'yaml' },
    });

    expect(wrapper.findAll('del')).toHaveLength(1);
    expect(wrapper.findAll('ins')).toHaveLength(2);
    expect(wrapper.get('del .c-diff-view__sym').text()).toBe('−');
    expect(wrapper.get('ins .c-diff-view__sym').text()).toBe('+');
    expect(wrapper.get('del').text()).toContain('async');
  });

  it('counts changes in the strip, with the language', () => {
    const wrapper = mount(CDiffView, {
      props: {
        before: BEFORE,
        after: AFTER,
        language: 'yaml',
        title: 'p.yaml',
      },
    });

    expect(wrapper.get('.c-diff-view__title').text()).toBe('p.yaml');
    expect(wrapper.get('.c-diff-view__meta').text()).toBe('YAML · 2 changes');
  });

  it('says so when nothing changed', () => {
    const wrapper = mount(CDiffView, {
      props: { before: BEFORE, after: BEFORE, emptyText: 'Nothing to apply' },
    });

    expect(wrapper.get('.c-diff-view__empty').text()).toBe('Nothing to apply');
    expect(wrapper.find('.c-diff-view__body').exists()).toBe(false);
  });

  it('opens a fold on click, and closes it again for new texts', async () => {
    const long = Array.from({ length: 12 }, (_, i) => `k${i}: ${i}`).join('\n');
    const wrapper = mount(CDiffView, {
      props: {
        before: long,
        after: long.replace('k11: 11', 'k11: 12'),
        foldText: (n: number) => `${n} hidden`,
      },
    });

    expect(wrapper.get('.c-diff-view__fold').text()).toBe('8 hidden');

    await wrapper.get('.c-diff-view__fold').trigger('click');
    expect(wrapper.find('.c-diff-view__fold').exists()).toBe(false);

    await wrapper.setProps({ after: long.replace('k11: 11', 'k11: 13') });
    expect(wrapper.find('.c-diff-view__fold').exists()).toBe(true);
  });

  it('escapes the text', () => {
    const wrapper = mount(CDiffView, {
      props: { before: 'a', after: '<img src=x onerror=alert(1)>' },
    });

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.get('ins').text()).toContain('<img');
  });

  it('reads a label before each changed line', () => {
    const wrapper = mount(CDiffView, {
      props: { before: 'a', after: 'b', removedLabel: 'Deleted' },
    });

    expect(wrapper.get('del .c-diff-view__sr').text()).toBe('Deleted:');
    expect(wrapper.get('ins .c-diff-view__sr').text()).toBe('Added:');
  });

  it('keeps a comment over several lines coloured on each', () => {
    const wrapper = mount(CDiffView, {
      props: {
        before: '/*\n * return 1;\n */\nlet a = 1;',
        after: '/*\n * return 1;\n */\nlet a = 2;',
        language: 'typescript',
        context: Infinity,
      },
    });
    const second = wrapper.findAll('.c-diff-view__code')[1];

    expect(second.find('.hljs-comment').exists()).toBe(true);
    expect(second.find('.hljs-keyword').exists()).toBe(false);
  });

  it('says when only the line breaks differ', () => {
    const wrapper = mount(CDiffView, {
      props: { before: 'a\r\nb', after: 'a\nb\n' },
    });

    expect(wrapper.get('.c-diff-view__empty').text()).toBe(
      'Only the line breaks differ',
    );
  });

  it('names no language it does not know', () => {
    const wrapper = mount(CDiffView, {
      props: { before: 'a', after: 'b', language: 'toString' as never },
    });

    expect(wrapper.get('.c-diff-view__meta').text()).toBe('1 change');
  });

  it('keeps the focus in the diff when a fold opens', async () => {
    const long = Array.from({ length: 12 }, (_, i) => `k${i}`).join('\n');
    const wrapper = mount(CDiffView, {
      props: { before: long, after: long.replace('k11', 'K11') },
      attachTo: document.body,
    });

    await wrapper.get('.c-diff-view__fold').trigger('click');
    await new Promise((resolve) => setTimeout(resolve));

    expect(document.activeElement).toBe(
      wrapper.get('.c-diff-view__body').element,
    );
    expect(wrapper.get('[aria-live]').text()).toBe('8 unchanged lines');
    wrapper.unmount();
  });

  it('announces every fold it opens, even two alike', async () => {
    const long = Array.from({ length: 30 }, (_, i) => `k${i}`).join('\n');
    const wrapper = mount(CDiffView, {
      props: {
        before: long,
        after: long.replace('k10', 'K10').replace('k24', 'K24'),
      },
      attachTo: document.body,
    });
    const region = wrapper.get('[aria-live]').element;
    const heard: string[] = [];
    const observer = new MutationObserver(() =>
      heard.push(region.textContent ?? ''),
    );

    observer.observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    for (let click = 0; click < 2; click++) {
      await wrapper.findAll('.c-diff-view__fold')[0].trigger('click');
      await new Promise((resolve) => setTimeout(resolve));
    }

    observer.disconnect();
    expect(heard.filter((text) => text === '7 unchanged lines')).toHaveLength(
      2,
    );
    wrapper.unmount();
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

describe('CDiffView in a locale', () => {
  it('takes its words from the locale', () => {
    const wrapper = inLocale(
      {
        diffView: {
          changes: (count) => `${count} edits`,
          removed: 'Taken out',
        },
      },
      () => h(CDiffView, { before: 'a\nb', after: 'x\nb' }),
    );

    expect(wrapper.get('.c-diff-view__meta').text()).toBe('1 edits');
    expect(wrapper.get('del .c-diff-view__sr').text()).toBe('Taken out:');
    expect(wrapper.get('ins .c-diff-view__sr').text()).toBe('Added:');
  });
});
