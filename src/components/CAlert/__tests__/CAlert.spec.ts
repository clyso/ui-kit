import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CIcon from '../../CIcon/CIcon.vue';
import CAlert from '../CAlert.vue';

describe('CAlert', () => {
  it('is an info status with its icon by default', () => {
    const wrapper = mount(CAlert, { props: { title: 'Read-only mode' } });
    const alert = wrapper.get('.c-alert');

    expect(alert.classes()).toContain('c-alert--info');
    expect(alert.attributes('role')).toBe('status');
    expect(wrapper.find('.c-alert__icon').exists()).toBe(true);
    expect(wrapper.get('.c-alert__title').text()).toBe('Read-only mode');
  });

  it('announces a warning or an error as it appears', () => {
    for (const color of ['warning', 'error'] as const) {
      const wrapper = mount(CAlert, { props: { color, title: 'Failed' } });

      expect(wrapper.get('.c-alert').attributes('role')).toBe('alert');
    }
  });

  it('shows only the parts it is given', () => {
    const wrapper = mount(CAlert, {
      props: { icon: false },
      slots: { default: 'Writes are failing.' },
    });

    expect(wrapper.find('.c-alert__icon').exists()).toBe(false);
    expect(wrapper.find('.c-alert__title').exists()).toBe(false);
    expect(wrapper.find('.c-alert__actions').exists()).toBe(false);
    expect(wrapper.get('.c-alert__text').text()).toBe('Writes are failing.');
  });

  it('takes the title and actions as slots', () => {
    const wrapper = mount(CAlert, {
      slots: {
        title: 'Backup is <b>2 days</b> behind',
        actions: '<button>View metrics</button>',
      },
    });

    expect(wrapper.get('.c-alert__title b').text()).toBe('2 days');
    expect(wrapper.get('.c-alert__actions button').text()).toBe('View metrics');
  });

  it('folds away and emits close when dismissed', async () => {
    const wrapper = mount(CAlert, {
      props: { title: 'Saved', closable: true, closeLabel: 'Hide' },
      global: { stubs: { transition: false } },
    });
    const button = wrapper.get('.c-alert__close');

    expect(button.attributes('aria-label')).toBe('Hide');

    await button.trigger('click');

    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(wrapper.find('.c-alert').exists()).toBe(false);
  });

  it('hands the focus on to the next control when closed', async () => {
    const host = document.createElement('div');

    document.body.append(host);
    const after = document.createElement('button');

    document.body.append(after);
    const wrapper = mount(CAlert, {
      props: { title: 'Saved', closable: true },
      global: { stubs: { transition: false } },
      attachTo: host,
    });
    const button = wrapper.get<HTMLButtonElement>('.c-alert__close');

    button.element.focus();
    await button.trigger('click');

    expect(document.activeElement).toBe(after);
    wrapper.unmount();
    after.remove();
  });

  it('has no close button unless closable', () => {
    const wrapper = mount(CAlert, { props: { title: 'Saved' } });

    expect(wrapper.find('.c-alert__close').exists()).toBe(false);
  });

  it('comes back when show is set again', async () => {
    const wrapper = mount(CAlert, {
      props: { title: 'Saved', closable: true, show: true },
      global: { stubs: { transition: false } },
    });

    await wrapper.get('.c-alert__close').trigger('click');
    expect(wrapper.emitted('update:show')).toEqual([[false]]);

    await wrapper.setProps({ show: false });
    expect(wrapper.find('.c-alert').exists()).toBe(false);

    await wrapper.setProps({ show: true, title: 'New error' });
    expect(wrapper.get('.c-alert__title').text()).toBe('New error');
  });

  it('puts attributes on the alert, a class on the block that folds', () => {
    const wrapper = mount(CAlert, {
      props: { title: 'Saved' },
      attrs: { id: 'saved', 'data-testid': 'saved', class: 'spaced' },
    });
    const alert = wrapper.get('.c-alert');

    expect(alert.attributes('id')).toBe('saved');
    expect(alert.attributes('data-testid')).toBe('saved');
    expect(wrapper.get('.c-collapse-transition').classes()).toContain('spaced');
    expect(alert.classes()).not.toContain('spaced');
  });

  it('rings a bell for primary, takes another icon, or none', () => {
    const icon = (props: Record<string, unknown>) =>
      mount(CAlert, {
        props: { title: 'Version 2.4 is out', ...props },
      }).findComponent<typeof CIcon>('.c-alert__icon');

    expect(icon({ color: 'primary' }).props('name')).toBe('bell');
    expect(icon({ color: 'error', icon: 'lock' }).props('name')).toBe('lock');
    expect(icon({ icon: false }).exists()).toBe(false);
  });
});
