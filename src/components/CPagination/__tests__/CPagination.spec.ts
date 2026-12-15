import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CPagination from '../CPagination.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

function mountPager(props: Record<string, unknown>): VueWrapper {
  const wrapper: VueWrapper = mount(CPagination, {
    props: {
      total: 0,
      ...props,
      'onUpdate:page': (page: number) => void wrapper.setProps({ page }),
      'onUpdate:pageSize': (pageSize: number) =>
        void wrapper.setProps({ pageSize }),
    },
  });

  return wrapper;
}

const places = (wrapper: VueWrapper) =>
  wrapper
    .findAll(
      '.c-pagination__pages > :not([aria-label$="page"], .c-pagination__of, [role="status"])',
    )
    .map((place) => place.text());

describe('CPagination', () => {
  it('shows every page while they fit in seven places', () => {
    expect(places(mountPager({ total: 60 }))).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
    ]);
  });

  it('keeps seven places, with gaps, past that', async () => {
    const wrapper = mountPager({ total: 1284 });

    expect(places(wrapper)).toEqual(['1', '2', '3', '4', '5', '…', '129']);

    await wrapper.setProps({ page: 60 });
    expect(places(wrapper)).toEqual(['1', '…', '59', '60', '61', '…', '129']);

    await wrapper.setProps({ page: 128 });
    expect(places(wrapper)).toEqual([
      '1',
      '…',
      '125',
      '126',
      '127',
      '128',
      '129',
    ]);
    expect(wrapper.find('[aria-current="page"]').text()).toBe('128');
  });

  it('moves with the arrows and a number, never past the ends', async () => {
    const wrapper = mountPager({ total: 30 });
    const previous = () => wrapper.find('[aria-label="Previous page"]');
    const next = () => wrapper.find('[aria-label="Next page"]');

    expect(previous().attributes('disabled')).toBeDefined();
    await next().trigger('click');
    expect((wrapper.props() as { page: number }).page).toBe(2);

    await wrapper
      .findAll('.c-pagination__number')
      .find((button) => button.text() === '3')
      ?.trigger('click');
    expect((wrapper.props() as { page: number }).page).toBe(3);
    expect(next().attributes('disabled')).toBeDefined();
  });

  it('moves to the last page when rows go', async () => {
    const wrapper = mountPager({ total: 100, page: 10 });

    await wrapper.setProps({ total: 45 });
    expect((wrapper.props() as { page: number }).page).toBe(5);
  });

  it('keeps the first row in view on a new page size', async () => {
    const wrapper = mountPager({
      total: 1284,
      page: 7,
      pageSize: 10,
      pageSizes: [10, 50],
    });

    // Rows 61–70 are on page 7; with 50 a page, row 61 is on page 2.
    wrapper
      .findComponent({ name: 'CSelect' })
      .vm.$emit('update:modelValue', 50);
    await wrapper.vm.$nextTick();
    expect((wrapper.props() as { pageSize: number }).pageSize).toBe(50);
    expect((wrapper.props() as { page: number }).page).toBe(2);
  });

  it('has "7 / 24" for a narrow place, read as "Page 7 of 24" at any change', async () => {
    const wrapper = mountPager({ total: 240, page: 7, pageSize: 10 });
    const of = wrapper.get('.c-pagination__of');
    const status = wrapper.get('[role="status"]');

    expect(of.attributes('aria-hidden')).toBe('true');
    expect(of.text()).toBe('7 / 24');
    expect(status.text()).toBe('Page 7 of 24');

    await wrapper.get('[aria-label="Next page"]').trigger('click');
    expect(wrapper.get('[role="status"]').text()).toBe('Page 8 of 24');
  });

  it('puts the focus on the page picked, now the current one', async () => {
    const wrapper: VueWrapper = mount(CPagination, {
      props: {
        total: 240,
        page: 5,
        pageSize: 10,
        'onUpdate:page': (page: number) => void wrapper.setProps({ page }),
      },
      attachTo: document.body,
    });
    const six = wrapper
      .findAll('.c-pagination__number')
      .find((button) => button.text() === '6')!;

    (six.element as HTMLElement).focus();
    await six.trigger('click');
    await flushPromises();

    expect(document.activeElement?.getAttribute('aria-current')).toBe('page');
    expect(document.activeElement?.textContent?.trim()).toBe('6');

    wrapper.unmount();
  });

  it('shows one page with the arrows off, and no select unless asked', () => {
    const wrapper = mountPager({ total: 0 });

    expect(places(wrapper)).toEqual(['1']);
    expect(wrapper.findAll('[aria-label$="page"][disabled]').length).toBe(2);
    expect(wrapper.findComponent({ name: 'CSelect' }).exists()).toBe(false);
  });

  it('opens from a gap the list of the pages it hides, going nowhere', async () => {
    const wrapper = mountPager({ total: 1284, page: 60 });
    const gaps = () => wrapper.findAll('.c-pagination__gap');
    const rows = () =>
      Array.from(document.body.querySelectorAll('.c-pagination__hidden-page'));

    expect(gaps().map((gap) => gap.attributes('aria-label'))).toEqual([
      'Earlier pages',
      'Later pages',
    ]);

    // A click opens the list; the page stays.
    await gaps()[1]!.trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect((wrapper.props() as { page: number }).page).toBe(60);
    expect(rows().map((row) => row.textContent?.trim())[0]).toBe('62');

    // A second click keeps it open.
    await gaps()[1]!.trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(rows()).not.toHaveLength(0);
    expect(rows().at(-1)?.textContent?.trim()).toBe('128');

    (rows()[0] as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect((wrapper.props() as { page: number }).page).toBe(62);
    wrapper.unmount();
  });

  it('opens the list from the keyboard on its first page', async () => {
    const wrapper = mountPager({ total: 1284, page: 60 });

    await wrapper.findAll('.c-pagination__gap')[0]!.trigger('keydown', {
      key: 'ArrowDown',
    });
    await new Promise((resolve) => setTimeout(resolve, 20));

    const rows = Array.from(
      document.body.querySelectorAll('.c-pagination__hidden-page'),
    ).map((row) => row.textContent?.trim());

    expect(rows[0]).toBe('2');
    expect(rows.at(-1)).toBe('58');
    wrapper.unmount();
  });

  it('lists at most the hundred hidden pages nearest the ones shown', async () => {
    const wrapper = mountPager({ total: 128_400, page: 2_140 });

    await wrapper.findAll('.c-pagination__gap')[1]!.trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 20));

    const rows = Array.from(
      document.body.querySelectorAll('.c-pagination__hidden-page'),
    ).map((row) => row.textContent?.trim());

    expect(rows).toHaveLength(100);
    expect(rows[0]).toBe('2,142');
    wrapper.unmount();
  });

  it('takes its words, and its numbers’ format, from a provided locale', () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, {
          code: 'en-IN',
          pagination: {
            previous: 'Back',
            pageOf: (page: string, count: string) =>
              `Screen ${page} out of ${count}`,
          },
        }),
      },
      slots: { default: () => h(CPagination, { total: 2_000_000 }) },
    });

    expect(wrapper.find('[aria-label="Back"]').exists()).toBe(true);
    expect(wrapper.get('[role="status"]').text()).toBe(
      'Screen 1 out of 2,00,000',
    );
  });
});
