import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FooterLink } from '../../../types/footer';
import CLayout from '../../CLayout/CLayout.vue';
import CFooter from '../CFooter.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const links: FooterLink[] = [
  { label: 'About Clyso', href: 'https://clyso.com/about' },
  { label: 'Imprint', href: 'https://clyso.com/de/impressum' },
  { label: 'Status', to: { name: 'status' } },
  { key: 'demo', label: 'About this demo' },
];

async function makeRouter() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/status', name: 'status', component: { render: () => null } },
    ],
  });

  await router.push('/');
  await router.isReady();

  return router;
}

describe('CFooter', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = 1280;
  });

  it('is the contentinfo landmark with a named list of links', async () => {
    const wrapper = mount(CFooter, {
      props: { items: links, linksLabel: 'Site links' },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.find('footer').exists()).toBe(true);
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Site links');
    expect(wrapper.findAll('nav li')).toHaveLength(4);
  });

  it('opens an outside address in a new tab', async () => {
    const wrapper = mount(CFooter, {
      props: { items: links },
      global: { plugins: [await makeRouter()] },
    });
    const about = wrapper.findAll('.c-footer__link')[0];

    expect(about?.attributes('href')).toBe('https://clyso.com/about');
    expect(about?.attributes('target')).toBe('_blank');
    expect(about?.attributes('rel')).toBe('noopener noreferrer');
  });

  it('links a page of the app through the router', async () => {
    const wrapper = mount(CFooter, {
      props: { items: links },
      global: { plugins: [await makeRouter()] },
    });
    const status = wrapper.findAll('.c-footer__link')[2];

    expect(status?.attributes('href')).toBe('/status');
    expect(status?.attributes('target')).toBeUndefined();
  });

  it('makes a link with no address a button that emits select', async () => {
    const wrapper = mount(CFooter, {
      props: { items: links },
      global: { plugins: [await makeRouter()] },
    });
    const demo = wrapper.findAll('.c-footer__link')[3];

    expect(demo?.element.tagName).toBe('BUTTON');
    expect(demo?.attributes('type')).toBe('button');

    await demo?.trigger('click');

    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ key: 'demo' });
  });

  it('needs no router when no link is a page of the app', () => {
    const wrapper = mount(CFooter, {
      props: {
        items: [{ label: 'Imprint', href: 'https://clyso.com/impressum' }],
      },
    });

    expect(wrapper.find('a').attributes('href')).toBe(
      'https://clyso.com/impressum',
    );
  });

  it('puts the meta row under the links', () => {
    const wrapper = mount(CFooter, {
      props: { items: [{ label: 'Imprint', href: '#' }] },
      slots: { meta: '<span>© 2026 Clyso GmbH</span><span>v1.2.3</span>' },
    });
    const html = wrapper.html();

    expect(wrapper.findAll('.c-footer__meta > span')).toHaveLength(2);
    expect(html.indexOf('c-footer__links')).toBeLessThan(
      html.indexOf('c-footer__meta'),
    );
  });

  it('draws the wordmark, a named link when it leads somewhere', () => {
    const plain = mount(CFooter);

    expect(plain.find('.c-footer__wordmark').exists()).toBe(true);
    expect(plain.find('.c-footer__mark a').exists()).toBe(false);

    const linked = mount(CFooter, {
      props: { markHref: 'https://clyso.com', markLabel: 'Clyso website' },
    });
    const mark = linked.find('.c-footer__mark a');

    expect(mark.attributes('href')).toBe('https://clyso.com');
    expect(mark.attributes('aria-label')).toBe('Clyso website');
  });

  it('takes a mark of its own', () => {
    const wrapper = mount(CFooter, {
      slots: { mark: '<span class="logo">ACME</span>' },
    });

    expect(wrapper.find('.logo').exists()).toBe(true);
    expect(wrapper.find('.c-footer__wordmark').exists()).toBe(false);
  });

  it('centres on a wide screen when asked, keeping the links in one line', () => {
    const classes = mount(CFooter, { props: { centered: true } }).classes();

    expect(classes).toContain('c-footer--centered');
    expect(classes).not.toContain('c-footer--stacked');
    expect(mount(CFooter).classes()).not.toContain('c-footer--centered');
  });

  it('stacks on a phone', async () => {
    vi.useFakeTimers();
    window.innerWidth = 400;
    window.dispatchEvent(new Event('resize'));
    await vi.runAllTimersAsync();

    const wrapper = mount(CLayout, {
      slots: { footer: () => h(CFooter) },
    });

    await nextTick();

    expect(wrapper.find('footer').classes()).toContain('c-footer--stacked');
  });
});

describe('CFooter without a router', () => {
  it('draws a `to` link as a plain link to its path', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CFooter, {
      props: { items: [{ label: 'Status', to: '/status' }] },
    });
    const link = wrapper.find('.c-footer__link');

    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/status');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');
    warn.mockRestore();
  });

  it('takes its words from a provided locale', async () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { footer: { links: 'Site links' } }),
      },
      slots: { default: () => h(CFooter, { items: links }) },
      global: { plugins: [await makeRouter()] },
    });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Site links');
  });
});
