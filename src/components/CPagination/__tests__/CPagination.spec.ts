import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CPagination from '../CPagination.vue';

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
    .findAll('.c-pagination__pages > :not([aria-label], .c-pagination__of)')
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

  it('has "7 / 24" for a narrow place, read as "Page 7 of 24"', () => {
    const wrapper = mountPager({ total: 240, page: 7, pageSize: 10 });
    const of = wrapper.get('.c-pagination__of');

    expect(of.get('[aria-hidden="true"]').text()).toBe('7 / 24');
    expect(of.get('.c-pagination__sr').text()).toBe('Page 7 of 24');
  });

  it('shows one page with the arrows off, and no select unless asked', () => {
    const wrapper = mountPager({ total: 0 });

    expect(places(wrapper)).toEqual(['1']);
    expect(wrapper.findAll('[aria-label$="page"][disabled]').length).toBe(2);
    expect(wrapper.findComponent({ name: 'CSelect' }).exists()).toBe(false);
  });
});
