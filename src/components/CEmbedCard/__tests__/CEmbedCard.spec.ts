import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import CEmbedCard from '../CEmbedCard.vue';

const BASE = {
  kind: 'Cluster · Chorus',
  identity: 'frankfurt · ceph-prod-07',
  state: { label: 'Healthy', type: 'success' as const, detail: '2.1k ops/s' },
  command: 'chorusctl cluster status frankfurt/ceph-prod-07',
  capturedAt: Date.UTC(2026, 4, 15, 9, 42, 1),
};

const METRICS = [
  { label: 'Capacity', value: '54 %', sub: '↑ 0.4% / wk' },
  { label: 'OSDs up', value: '36 / 36' },
];

describe('CEmbedCard', () => {
  it('says in its own words when the copy is refused', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('no')) },
    });
    Object.assign(document, { execCommand: vi.fn().mockReturnValue(false) });

    const wrapper = mount(CEmbedCard, {
      props: { ...BASE, failedLabel: 'Nicht kopiert' },
    });

    await wrapper.get('.c-embed__copy button').trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(wrapper.get('.c-embed__copy [role="status"]').text()).toBe(
      'Nicht kopiert',
    );
  });

  it('stamps the capture in UTC, the same in any zone', () => {
    const wrapper = mount(CEmbedCard, { props: BASE });
    const time = wrapper.get('time');

    expect(time.text()).toBe('2026-05-15 09:42:01 UTC');
    expect(time.attributes('datetime')).toBe('2026-05-15T09:42:01.000Z');
  });

  it('shows a string stamp as it is', () => {
    const wrapper = mount(CEmbedCard, {
      props: { ...BASE, capturedAt: 'yesterday' },
    });

    expect(wrapper.get('time').text()).toBe('yesterday');
    expect(wrapper.get('time').attributes('datetime')).toBeUndefined();
  });

  it('names itself for readers', () => {
    const wrapper = mount(CEmbedCard, { props: BASE });

    expect(wrapper.get('article').attributes('aria-label')).toBe(
      'Cluster · Chorus: frankfurt · ceph-prod-07, Healthy',
    );
  });

  it('lists the numbers with their qualifiers', () => {
    const wrapper = mount(CEmbedCard, { props: { ...BASE, metrics: METRICS } });

    expect(wrapper.findAll('dt').map((dt) => dt.text())).toEqual([
      'Capacity',
      'OSDs up',
    ]);
    expect(wrapper.text()).toContain('↑ 0.4% / wk');
  });

  it('shows a timeline in place of the numbers', () => {
    const wrapper = mount(CEmbedCard, {
      props: {
        ...BASE,
        metrics: METRICS,
        timeline: [{ time: '02:14 UTC', text: 'Quorum lost' }],
      },
    });

    expect(wrapper.find('ol').text()).toContain('Quorum lost');
    expect(wrapper.find('dl').exists()).toBe(false);
  });

  it('turns the numbers into pills when compact, with the summary', () => {
    const wrapper = mount(CEmbedCard, {
      props: { ...BASE, metrics: METRICS, compact: true },
      slots: { default: 'All <b>36</b> up.' },
    });

    expect(wrapper.find('dl').exists()).toBe(false);
    expect(wrapper.findAll('.c-embed__pill').length).toBe(2);
    expect(wrapper.get('.c-embed__summary').text()).toBe('All 36 up.');
  });

  it('draws no summary for an empty slot', () => {
    const wrapper = mount(CEmbedCard, {
      props: { ...BASE, compact: true },
      slots: { default: '' },
    });

    expect(wrapper.find('.c-embed__summary').exists()).toBe(false);
  });

  it('colours the border by state', () => {
    const wrapper = mount(CEmbedCard, {
      props: { ...BASE, state: { label: 'Critical', type: 'error' } },
    });

    expect(wrapper.classes()).toContain('c-embed--error');
  });

  it('copies the command and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.assign(navigator, { clipboard: { writeText } });

    const wrapper = mount(CEmbedCard, { props: BASE });

    await wrapper.get('button').trigger('click');
    await nextTick();
    await nextTick();

    expect(writeText).toHaveBeenCalledWith(BASE.command);
    expect(wrapper.get('[role="status"]').text()).toBe('Copied');
  });
});
