import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it, vi } from 'vitest';
import type { BreadcrumbItem } from '../../../types/breadcrumbs';
import CLayout from '../../CLayout/CLayout.vue';
import CBreadcrumbs from '../CBreadcrumbs.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const Empty = { render: () => null };

async function makeRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'fleet', component: Empty },
      { path: '/clusters', name: 'clusters', component: Empty },
      { path: '/clusters/:id', name: 'cluster', component: Empty },
      {
        path: '/clusters/:id/overview',
        name: 'cluster-overview',
        component: Empty,
      },
    ],
  });

  await router.push('/');
  await router.isReady();

  return router;
}

const trail: BreadcrumbItem[] = [
  { label: 'Fleet', to: { name: 'fleet' } },
  { label: 'S3 Management' },
  { label: 'Clusters', to: '/clusters' },
  {
    label: 'ceph-prod-1',
    to: { name: 'cluster', params: { id: 7 } },
    pill: true,
    icon: 'cluster',
  },
  { label: 'Overview', to: { name: 'cluster-overview', params: { id: 7 } } },
];

describe('CBreadcrumbs', () => {
  it('is a named navigation landmark with an ordered list', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail, ariaLabel: 'Path' },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.find('nav').attributes('aria-label')).toBe('Path');
    expect(wrapper.findAll('ol > li')).toHaveLength(5);
  });

  it('links each step to its page by path or by route name', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [await makeRouter()] },
    });
    const crumbs = wrapper.findAll('.c-breadcrumbs__crumb');

    expect(crumbs[0]?.element.tagName).toBe('A');
    expect(crumbs[0]?.attributes('href')).toBe('/');
    expect(crumbs[2]?.attributes('href')).toBe('/clusters');
    expect(crumbs[3]?.attributes('href')).toBe('/clusters/7');
  });

  it('makes a step with no page plain text', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.findAll('.c-breadcrumbs__crumb')[1]?.element.tagName).toBe(
      'SPAN',
    );
  });

  it('makes the last step the current page, never a link', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [await makeRouter()] },
    });
    const last = wrapper.findAll('.c-breadcrumbs__crumb').at(-1);

    expect(last?.element.tagName).toBe('SPAN');
    expect(last?.attributes('aria-current')).toBe('page');
    expect(last?.attributes('href')).toBeUndefined();
  });

  it('marks only the last step current when an earlier one links to the route', async () => {
    const router = await makeRouter();

    await router.push('/clusters/7');
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [router] },
    });
    const current = wrapper.findAll('[aria-current]');

    expect(current).toHaveLength(1);
    expect(current[0]?.text()).toBe('Overview');
  });

  it('puts each separator after its step, so a wrapped line starts with a step', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [await makeRouter()] },
    });
    const items = wrapper.findAll('.c-breadcrumbs__item');

    expect(
      items.every(
        (item) =>
          !item.element.firstElementChild?.matches('.c-breadcrumbs__sep'),
      ),
    ).toBe(true);
    expect(items.at(-1)?.find('.c-breadcrumbs__sep').exists()).toBe(false);
  });

  it('hides the separators from screen readers', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [await makeRouter()] },
    });
    const separators = wrapper.findAll('.c-breadcrumbs__sep');

    expect(separators).toHaveLength(4);
    expect(
      separators.every((sep) => sep.attributes('aria-hidden') === 'true'),
    ).toBe(true);
  });

  it('draws the pill step with its icon', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: trail },
      global: { plugins: [await makeRouter()] },
    });
    const pill = wrapper.find('.c-breadcrumbs__crumb--pill');

    expect(pill.text()).toBe('ceph-prod-1');
    expect(pill.find('.c-icon').exists()).toBe(true);
  });

  it('shows a skeleton for a step still loading, read out as loading', async () => {
    const wrapper = mount(CBreadcrumbs, {
      props: {
        items: [
          { label: 'Clusters', to: '/clusters' },
          { label: '', loading: true, to: '/clusters/7' },
          { label: 'Overview' },
        ],
        loadingLabel: 'Resolving',
      },
      global: { plugins: [await makeRouter()] },
    });
    const crumb = wrapper.findAll('.c-breadcrumbs__crumb')[1];

    expect(crumb?.element.tagName).toBe('SPAN');
    expect(crumb?.find('.c-skeleton__shape').attributes('aria-hidden')).toBe(
      'true',
    );
    expect(crumb?.text()).toBe('Resolving');
    expect(wrapper.find('nav').attributes('aria-busy')).toBe('true');
  });

  it('is not busy when nothing is loading', () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: [{ label: 'Here' }] },
    });

    expect(wrapper.find('nav').attributes('aria-busy')).toBeUndefined();
  });

  it('needs no router for a trail of plain steps', () => {
    const wrapper = mount(CBreadcrumbs, {
      props: { items: [{ label: 'S3 Management' }, { label: 'Users' }] },
    });

    expect(wrapper.find('a').exists()).toBe(false);
    expect(wrapper.text()).toContain('S3 Management');
  });
});

describe('CBreadcrumbs without a router', () => {
  it('draws a routed step as a plain link to its path', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CBreadcrumbs, {
      props: {
        items: [{ label: 'Clusters', to: '/clusters' }, { label: 'Overview' }],
      },
    });

    expect(wrapper.find('a').attributes('href')).toBe('/clusters');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');
    warn.mockRestore();
  });
});

describe('CBreadcrumbs on a phone', () => {
  it("wraps its steps below the layout's own breakpoint", () => {
    const wrapper = mount(CLayout, {
      props: { breakpoint: 4000 },
      slots: {
        default: () => h(CBreadcrumbs, { items: [{ label: 'Fleet' }] }),
      },
    });

    expect(wrapper.find('.c-breadcrumbs').classes()).toContain(
      'c-breadcrumbs--mobile',
    );
  });

  it('takes its words from a provided locale', async () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { breadcrumbs: { label: 'Trail' } }),
      },
      slots: { default: () => h(CBreadcrumbs, { items: trail }) },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Trail');
  });
});
