import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import type { LedgerRecord } from '../../../types/ledger';
import CLedgerEntry from '../CLedgerEntry.vue';
import { cancel } from '../pending';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const NOW = Date.UTC(2026, 10, 19, 14, 26, 0);

const RECORD: LedgerRecord = {
  id: 'l-1',
  at: Date.UTC(2026, 10, 19, 14, 22, 18),
  impact: 'destructive',
  action: 'Delete · bucket',
  target: 'mcb-archive-2024-q3',
  reason: 'Past retention.',
  facts: ['2.4 TB freed', 'incident: none'],
  actor: { name: 'Camila Ortega', role: 'SRE', via: 'via web' },
};

afterEach(() => {
  cancel();
  vi.useRealTimers();
});

// A real mouse click: `detail` counts the clicks, 2 for a double click.
function click(element: Element, detail: number): void {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }));
}

describe('CLedgerEntry', () => {
  it('shows when in UTC, and how long ago', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, now: NOW, locale: 'en' },
    });
    const time = wrapper.get('time');

    expect(time.text()).toBe('14:22:18 UTC');
    expect(time.attributes('datetime')).toBe('2026-11-19T14:22:18.000Z');
    expect(wrapper.get('.c-ledger-entry__rel').text()).toBe('4 minutes ago');
  });

  it('names the day when it is not today', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, now: NOW + 24 * 3600_000 },
    });

    expect(wrapper.get('time').text()).toBe('2026-11-19 14:22:18 UTC');
  });

  it('shows what, why and who', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, now: NOW },
    });

    expect(wrapper.classes()).toContain('c-ledger-entry--destructive');
    expect(wrapper.get('.c-ledger-entry__action').text()).toBe(
      'Delete · bucket',
    );
    expect(wrapper.get('h3').text()).toBe('mcb-archive-2024-q3');
    expect(wrapper.get('q').text()).toBe('Past retention.');
    expect(wrapper.findAll('.c-ledger-entry__facts li')).toHaveLength(2);
    expect(wrapper.get('.c-ledger-entry__avatar').text()).toBe('CO');
    expect(wrapper.text()).toContain('via web');
  });

  it('marks a bot in words', () => {
    const wrapper = mount(CLedgerEntry, {
      props: {
        record: { ...RECORD, actor: { name: 'flux-cd', bot: true } },
        botText: 'Automatisierung',
      },
    });

    expect(wrapper.get('.c-ledger-entry__bot').text()).toBe('Automatisierung');
    expect(wrapper.find('.c-ledger-entry__avatar--bot').exists()).toBe(true);
  });

  it('is plain text until selectable', async () => {
    const wrapper = mount(CLedgerEntry, { props: { record: RECORD } });

    expect(wrapper.find('button').exists()).toBe(false);

    await wrapper.trigger('click');
    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('opens at once from the title, a moment later from the row', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, selectable: true, selected: true },
    });
    const button = wrapper.get('button');

    expect(button.attributes('aria-current')).toBe('true');

    await button.trigger('click');
    expect(wrapper.emitted('select')).toEqual([[RECORD]]);

    click(wrapper.element, 1);
    expect(wrapper.emitted('select')).toHaveLength(1);

    vi.advanceTimersByTime(250);
    expect(wrapper.emitted('select')).toEqual([[RECORD], [RECORD]]);
  });

  it('lets the last click win across entries', async () => {
    vi.useFakeTimers();

    const other = { ...RECORD, id: 'l-2', target: 'policy' };
    const a = mount(CLedgerEntry, {
      props: { record: RECORD, selectable: true },
    });
    const b = mount(CLedgerEntry, {
      props: { record: other, selectable: true },
    });

    click(a.element, 1);
    await b.get('button').trigger('click');
    vi.advanceTimersByTime(500);

    expect(a.emitted('select')).toBeUndefined();
    expect(b.emitted('select')).toEqual([[other]]);

    click(a.element, 1);
    click(b.element, 1);
    vi.advanceTimersByTime(500);

    expect(a.emitted('select')).toBeUndefined();
    expect(b.emitted('select')).toHaveLength(2);
  });

  it('keeps the waiting click when an earlier-clicked entry unmounts', () => {
    vi.useFakeTimers();

    const other = { ...RECORD, id: 'l-2', target: 'policy' };
    const a = mount(CLedgerEntry, {
      props: { record: other, selectable: true },
    });
    const b = mount(CLedgerEntry, {
      props: { record: RECORD, selectable: true },
    });

    // A filter hides A while B's click still waits.
    click(a.element, 1);
    click(b.element, 1);
    a.unmount();
    vi.advanceTimersByTime(500);

    expect(b.emitted('select')).toEqual([[RECORD]]);
  });

  it('names its class in words, which the colour alone does not say', async () => {
    const wrapper = mount(CLedgerEntry, { props: { record: RECORD } });
    const said = () => wrapper.get('.c-ledger-entry__sr').text();

    expect(said()).toBe('Destructive');
    await wrapper.setProps({ record: { ...RECORD, impact: 'high' } });
    expect(said()).toBe('High impact');
    await wrapper.setProps({ record: { ...RECORD, impact: 'routine' } });
    expect(said()).toBe('Routine');
    await wrapper.setProps({ impactLabels: { routine: 'Routinearbeit' } });
    expect(said()).toBe('Routinearbeit');
  });

  it('describes the title by the class, the action and the time', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, selectable: true, locale: 'de' },
    });
    const [impact, action, time] = wrapper
      .get('button')
      .attributes('aria-describedby')!
      .split(' ');

    expect(wrapper.get(`[id="${impact}"]`).text()).toBe('Destructive');
    expect(wrapper.get(`[id="${action}"]`).text()).toBe('Delete · bucket');
    expect(wrapper.get(`[id="${time}"]`).element.tagName).toBe('TIME');
    expect(wrapper.get('.c-ledger-entry__rel').attributes('lang')).toBe('de');
  });

  it('opens nothing on a double click, which selects a word', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, selectable: true },
    });

    click(wrapper.element, 1);
    click(wrapper.element, 2);
    vi.advanceTimersByTime(500);

    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('opens nothing when the click ends a text selection', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, selectable: true },
    });
    const original = window.getSelection;

    window.getSelection = (() => ({ toString: () => '84.16.219.4' })) as never;
    click(wrapper.element, 1);
    vi.advanceTimersByTime(250);
    window.getSelection = original;

    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('survives a language tag the browser does not take', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, now: NOW, locale: 'en_US' },
    });

    expect(wrapper.get('.c-ledger-entry__rel').text()).not.toBe('');
  });

  it('takes the heading level', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: RECORD, level: 4 },
    });

    expect(wrapper.find('h4').exists()).toBe(true);
  });

  it('shows a value that is not a date as it is', () => {
    const wrapper = mount(CLedgerEntry, {
      props: { record: { ...RECORD, at: 'just now' } },
    });

    expect(wrapper.get('time').text()).toBe('just now');
    expect(wrapper.find('.c-ledger-entry__rel').exists()).toBe(false);
  });
});

describe('CLedgerEntry locale', () => {
  it('writes its class and the bot mark in the provided locale’s words', () => {
    const words = extendLocale(en, {
      ledger: { destructive: 'Irreversible', bot: 'automation' },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () =>
        h(CLedgerEntry, {
          record: { ...RECORD, actor: { name: 'flux-cd', bot: true } },
          now: NOW,
        }),
      ),
    );

    expect(wrapper.get('.c-ledger-entry__sr').text()).toBe('Irreversible');
    expect(wrapper.get('.c-ledger-entry__bot').text()).toBe('automation');
    wrapper.unmount();
  });
});
