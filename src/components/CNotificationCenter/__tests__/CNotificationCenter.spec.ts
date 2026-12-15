import { mount } from '@vue/test-utils';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { h, nextTick, reactive } from 'vue';
import type { NotificationItem } from '../../../types/notification';
import CNotificationCenter from '../CNotificationCenter.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

// Noon, so a minute ago is today whenever the tests run.
const NOON = new Date(2026, 10, 16, 12, 0);
const now = NOON.getTime();

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOON);
});

afterAll(() => {
  vi.useRealTimers();
});
const ITEMS: NotificationItem[] = [
  { key: 'a', type: 'error', title: 'Quorum lost', time: now - 60_000 },
  {
    key: 'b',
    type: 'mention',
    title: 'Anna mentioned you',
    time: now - 120_000,
  },
  {
    key: 'c',
    type: 'success',
    title: 'Upgrade done',
    time: now - 2 * 86_400_000,
    read: true,
  },
];

function open(props: Record<string, unknown> = {}) {
  return mount(CNotificationCenter, {
    props: { items: ITEMS, show: true, ...props },
    attachTo: document.body,
  });
}

const panel = () => document.querySelector('.c-notif') as HTMLElement;
const titles = () =>
  [...panel().querySelectorAll('.c-notif__row-title')].map(
    (e) => e.textContent,
  );

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CNotificationCenter', () => {
  it('names the bell with the unread count and badges it', () => {
    const wrapper = open({ show: false });

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Notifications, 2 unread',
    );
    expect(wrapper.text()).toContain('2');
    wrapper.unmount();
  });

  it('lists newest first, grouped by day', async () => {
    const wrapper = open();

    await nextTick();
    expect(titles()).toEqual([
      'Quorum lost',
      'Anna mentioned you',
      'Upgrade done',
    ]);
    expect(
      [...panel().querySelectorAll('.c-notif__day-title')].map(
        (e) => e.textContent,
      ),
    ).toHaveLength(2);
    expect(panel().querySelector('.c-notif__day-title')?.textContent).toBe(
      'Today',
    );
    wrapper.unmount();
  });

  it('filters by tab', async () => {
    const wrapper = open({ filter: 'alerts' });

    await nextTick();
    expect(titles()).toEqual(['Quorum lost']);
    await wrapper.setProps({ filter: 'mentions' });
    expect(titles()).toEqual(['Anna mentioned you']);
    await wrapper.setProps({ filter: 'unread' });
    expect(titles()).toEqual(['Quorum lost', 'Anna mentioned you']);
    wrapper.unmount();
  });

  it('marks a chosen row read, selects it and closes', async () => {
    const wrapper = open();

    await nextTick();
    (panel().querySelector('.c-notif__row') as HTMLElement).click();
    await nextTick();

    expect(wrapper.emitted('read')).toEqual([[['a']]]);
    expect(wrapper.emitted('select')?.[0][0]).toMatchObject({ key: 'a' });
    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
    wrapper.unmount();
  });

  it('marks all read', async () => {
    const wrapper = open();

    await nextTick();
    const button = [...panel().querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Mark all read',
    ) as HTMLButtonElement;

    button.click();
    expect(wrapper.emitted('read')).toEqual([[['a', 'b']]]);
    wrapper.unmount();
  });

  it('reads as caught up when nothing is unread', async () => {
    const wrapper = open({
      items: ITEMS.map((item) => ({ ...item, read: true })),
      filter: 'unread',
      labels: { caughtUp: 'Alles erledigt' },
    });

    await nextTick();
    expect(panel().textContent).toContain('Alles erledigt');
    expect(
      [...panel().querySelectorAll('button')].find(
        (b) => b.textContent?.trim() === 'Mark all read',
      )?.disabled,
    ).toBe(true);
    wrapper.unmount();
  });

  it('makes a row with an href a link', async () => {
    const wrapper = open({
      items: [{ ...ITEMS[0], href: '/clusters/vienna' }],
    });

    await nextTick();
    expect(panel().querySelector('a.c-notif__row')?.getAttribute('href')).toBe(
      '/clusters/vienna',
    );
    wrapper.unmount();
  });

  it('puts an unreadable time last, with no heading or time', async () => {
    const wrapper = open({
      items: [
        { key: 'x', type: 'info', title: 'No time', time: 'not a date' },
        ...ITEMS,
      ],
    });

    await nextTick();
    expect(titles().at(-1)).toBe('No time');
    expect(
      [...panel().querySelectorAll('.c-notif__day-title')].map((e) =>
        e.textContent?.trim(),
      ),
    ).toEqual(['Today', expect.any(String), 'No date']);
    expect(panel().querySelectorAll('time')).toHaveLength(3);
    wrapper.unmount();
  });

  it('reads a date alone as that day here', async () => {
    const wrapper = open({
      items: [{ key: 'd', type: 'info', title: 'Day', time: '2026-11-16' }],
    });

    await nextTick();
    expect(
      panel().querySelector('.c-notif__day-title')?.textContent?.trim(),
    ).toBe('Today');
    wrapper.unmount();
  });

  it('keeps the focus in the panel when Mark all read disables itself', async () => {
    const wrapper = open();

    await nextTick();
    const button = [...panel().querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Mark all read',
    ) as HTMLButtonElement;

    button.focus();
    button.click();
    expect(document.activeElement?.getAttribute('role')).toBe('tab');
    wrapper.unmount();
  });

  it('leaves a link opened in a new tab to the browser', async () => {
    const wrapper = open({
      items: [{ ...ITEMS[0], href: '/clusters/vienna' }],
    });

    await nextTick();
    const link = panel().querySelector('a.c-notif__row') as HTMLElement;

    link.addEventListener('click', (event) => event.preventDefault());
    link.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        metaKey: true,
      }),
    );
    expect(wrapper.emitted('read')).toEqual([[['a']]]);
    expect(wrapper.emitted('select')).toBeUndefined();
    wrapper.unmount();
  });

  it('reads no impossible day, and shows no clock for a day alone', async () => {
    const wrapper = open({
      items: [
        { key: 'd', type: 'info', title: 'Day', time: '2026-11-16' },
        { key: 'x', type: 'info', title: 'No day', time: '2026-13-01' },
      ],
    });

    await nextTick();
    expect(titles()).toEqual(['Day', 'No day']);
    expect(panel().querySelectorAll('.c-notif__day-title')).toHaveLength(2);
    expect(panel().querySelectorAll('time')).toHaveLength(0);
    wrapper.unmount();
  });

  it('keeps the focus in the panel when the focused row goes', async () => {
    const wrapper = open({ filter: 'unread' });

    await nextTick();
    const row = panel().querySelector('.c-notif__row') as HTMLElement;

    row.focus();
    await wrapper.setProps({
      items: ITEMS.map((item) => ({
        ...item,
        read: item.key === 'a' || item.read,
      })),
    });
    await nextTick();
    expect(document.activeElement?.getAttribute('role')).toBe('tab');
    wrapper.unmount();
  });

  it('keeps the focus when a row is read in place', async () => {
    const items = reactive(ITEMS.map((item) => ({ ...item })));
    const wrapper = open({ items, filter: 'unread' });

    await nextTick();
    (panel().querySelector('.c-notif__row') as HTMLElement).focus();
    items[0].read = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement?.getAttribute('role')).toBe('tab');
    wrapper.unmount();
  });
});

describe('CNotificationCenter locale', () => {
  it('writes the bell and the panel in the provided locale’s words', async () => {
    const words = extendLocale(en, {
      notificationCenter: {
        title: 'Inbox',
        newCount: (shown: string) => `${shown} fresh`,
        bellUnread: (shown: string) => `Inbox, ${shown} waiting`,
      },
    });
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CNotificationCenter, { items: ITEMS, show: true }),
        ),
      { attachTo: document.body },
    );

    await nextTick();

    expect(wrapper.get('button').attributes('aria-label')).toBe(
      'Inbox, 2 waiting',
    );
    expect(panel().querySelector('.c-notif__title')?.textContent).toBe('Inbox');
    expect(panel().textContent).toContain('2 fresh');
    wrapper.unmount();
  });
});
