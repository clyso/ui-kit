import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CPageHeader from '../CPageHeader.vue';

describe('CPageHeader', () => {
  it('names the page with its one h1', () => {
    const wrapper = mount(CPageHeader, { props: { title: 'Clusters' } });

    expect(wrapper.findAll('h1')).toHaveLength(1);
    expect(wrapper.find('h1').text()).toBe('Clusters');
  });

  it('draws the trail from the breadcrumbs prop, above the title', () => {
    const wrapper = mount(CPageHeader, {
      props: {
        title: 'Users',
        breadcrumbs: [{ label: 'S3 Management' }, { label: 'Users' }],
        breadcrumbsLabel: 'Pfad',
      },
    });
    const html = wrapper.html();

    expect(wrapper.find('nav').attributes('aria-label')).toBe('Pfad');
    expect(html.indexOf('<nav')).toBeLessThan(html.indexOf('<h1'));
  });

  it('draws no trail without one', () => {
    const wrapper = mount(CPageHeader, { props: { title: 'Home' } });

    expect(wrapper.find('nav').exists()).toBe(false);
  });

  it('says what the page is for under the title', () => {
    const wrapper = mount(CPageHeader, {
      props: { title: 'Users', description: 'Who can reach the object store.' },
    });

    expect(wrapper.find('.c-page-header__desc').text()).toBe(
      'Who can reach the object store.',
    );
  });

  it('takes block content in its description', () => {
    const wrapper = mount(CPageHeader, {
      props: { title: 'Users' },
      slots: { description: '<p class="para">First.</p><p>Second.</p>' },
    });
    const desc = wrapper.find('.c-page-header__desc');

    expect(desc.element.tagName).toBe('DIV');
    expect(desc.find('.para').exists()).toBe(true);
  });

  it('places media and status on the title line, and the actions on a row below', () => {
    const wrapper = mount(CPageHeader, {
      props: { title: 'ceph-prod-1', description: 'Production cluster.' },
      slots: {
        media: '<span class="avatar">C</span>',
        status: '<span class="tag">Healthy</span>',
        actions: '<button class="act">Upgrade</button>',
      },
    });
    const heading = wrapper.find('.c-page-header__heading');
    const html = wrapper.html();

    expect(heading.find('.avatar').exists()).toBe(true);
    expect(heading.find('.tag').exists()).toBe(true);
    expect(heading.find('.act').exists()).toBe(false);
    expect(html.indexOf('c-page-header__desc')).toBeLessThan(
      html.indexOf('class="act"'),
    );
  });

  it('takes its own trail through the slot', () => {
    const wrapper = mount(CPageHeader, {
      props: { title: 'X', breadcrumbs: [{ label: 'ignored' }] },
      slots: { breadcrumbs: '<div class="mine">mine</div>' },
    });

    expect(wrapper.find('.mine').exists()).toBe(true);
    expect(wrapper.text()).not.toContain('ignored');
  });
});
