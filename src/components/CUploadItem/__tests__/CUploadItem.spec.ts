import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import CUploadItem from '../CUploadItem.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

function buttons(wrapper: ReturnType<typeof mount>): (string | undefined)[] {
  return wrapper.findAll('button').map((b) => b.attributes('aria-label'));
}

describe('CUploadItem', () => {
  it('shows the name and the size in binary units', () => {
    const wrapper = mount(CUploadItem, {
      props: { name: 'ca-bundle.pem', size: 8294 },
    });

    expect(wrapper.element.tagName).toBe('LI');
    expect(wrapper.find('.c-upload-item__name').text()).toBe('ca-bundle.pem');
    expect(wrapper.find('.c-upload-item__size').text()).toBe('8.1 KiB');
    expect(buttons(wrapper)).toEqual(['Remove ca-bundle.pem']);
  });

  it('lets the status pick the buttons', async () => {
    const wrapper = mount(CUploadItem, {
      props: { name: 'a.crt', status: 'uploading', percentage: 46.4 },
    });

    expect(buttons(wrapper)).toEqual(['Cancel upload of a.crt']);
    expect(wrapper.find('.c-upload-item__status').text()).toBe('46%');
    expect(
      wrapper.find('[role="progressbar"]').attributes('aria-valuenow'),
    ).toBe('46');
    expect(wrapper.attributes('aria-busy')).toBe('true');

    await wrapper.setProps({ status: 'error' });
    expect(buttons(wrapper)).toEqual(['Retry a.crt', 'Delete a.crt']);

    await wrapper.setProps({ status: 'success' });
    expect(buttons(wrapper)).toEqual(['Delete a.crt']);
    expect(
      wrapper.find('[role="progressbar"]').attributes('aria-valuenow'),
    ).toBe('100');

    await wrapper.setProps({ status: 'deleting' });
    expect(wrapper.find('button').attributes('aria-disabled')).toBe('true');
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false);
  });

  it('emits what its buttons do', async () => {
    const wrapper = mount(CUploadItem, {
      props: { name: 'a.crt', status: 'error' },
    });
    const [retry, remove] = wrapper.findAll('button');

    await retry!.trigger('click');
    await remove!.trigger('click');
    expect(wrapper.emitted('retry')).toHaveLength(1);
    expect(wrapper.emitted('remove')).toHaveLength(1);
  });

  it('announces the outcome, with its own message', async () => {
    const wrapper = mount(CUploadItem, {
      props: { name: 'a.crt', status: 'uploading' },
    });

    expect(wrapper.find('[aria-live]').text()).toBe('');
    await wrapper.setProps({ status: 'error', message: 'Not a certificate' });
    expect(wrapper.find('[aria-live]').text()).toBe('a.crt: Not a certificate');
  });

  it('takes other texts', () => {
    const wrapper = mount(CUploadItem, {
      props: {
        name: 'a.crt',
        status: 'pending',
        labels: { pending: 'Wartend', remove: (n: string) => `${n} entfernen` },
      },
    });

    expect(wrapper.find('.c-upload-item__status').text()).toBe('Wartend');
    expect(buttons(wrapper)).toEqual(['a.crt entfernen']);
  });

  it('keeps the focus in the item when Retry restarts the upload', async () => {
    const wrapper = mount(CUploadItem, {
      props: { name: 'a.crt', status: 'error' },
      attachTo: document.body,
    });

    (wrapper.find('button').element as HTMLElement).focus();
    await wrapper.find('button').trigger('click');
    await wrapper.setProps({ status: 'uploading' });
    await wrapper.vm.$nextTick();

    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Cancel upload of a.crt',
    );
    wrapper.unmount();
  });

  it('does nothing on the busy button', async () => {
    const wrapper = mount(CUploadItem, {
      props: { name: 'a.crt', status: 'deleting' },
    });

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('remove')).toBeUndefined();
  });
});

describe('CUploadItem in a locale', () => {
  it('takes its words from the locale it stands in', () => {
    const locale = extendLocale(en, {
      uploadItem: { remove: (name: string) => `Take off ${name}` },
    });
    const root = mount(
      () =>
        h(CConfigProvider, { locale }, () => h(CUploadItem, { name: 'a.crt' })),
      { attachTo: document.body },
    );

    expect(root.get('button').attributes('aria-label')).toBe('Take off a.crt');
    root.unmount();
  });
});
