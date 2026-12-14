import { mount } from '@vue/test-utils';
import { h, nextTick, reactive } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CButton from '../../CButton/CButton.vue';
import CField from '../../CField/CField.vue';
import CForm from '../../CForm/CForm.vue';
import CInput from '../../CInput/CInput.vue';
import CSignInPage from '../CSignInPage.vue';

async function resizeTo(width: number): Promise<void> {
  window.innerWidth = width;
  window.dispatchEvent(new Event('resize'));
  await vi.runAllTimersAsync();
  await nextTick();
}

describe('CSignInPage', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.innerWidth = 1280;
    document.body.innerHTML = '';
  });

  it('is a page: the banner, the main region with the form, the footer', () => {
    const wrapper = mount(CSignInPage, {
      attachTo: document.body,
      slots: { default: () => h('form', { class: 'form' }) },
    });

    expect(wrapper.find('header').exists()).toBe(true);
    expect(wrapper.find('main .form').exists()).toBe(true);
    expect(wrapper.find('footer').exists()).toBe(true);
    // A keyboard user can jump over the header to the form.
    expect(wrapper.find('a[href^="#"]').text()).toBe('Skip to content');
  });

  it('gives the title as the page’s one h1, the description under it', () => {
    const wrapper = mount(CSignInPage, {
      props: { title: 'Sign in', description: 'to CLYSO Enterprise Storage' },
    });

    const headings = wrapper.findAll('h1');

    expect(headings).toHaveLength(1);
    expect(headings[0].text()).toBe('Sign in');
    expect(wrapper.find('.c-sign-in-page__head p').text()).toBe(
      'to CLYSO Enterprise Storage',
    );
  });

  it('draws no heading without a title or a description', () => {
    const wrapper = mount(CSignInPage);

    expect(wrapper.find('.c-sign-in-page__head').exists()).toBe(false);
    expect(wrapper.find('h1').exists()).toBe(false);
  });

  it('puts the CLYSO wordmark in the header and in the brand half by default', () => {
    const wrapper = mount(CSignInPage);

    expect(
      wrapper.find('header [role="img"][aria-label="CLYSO"]').exists(),
    ).toBe(true);
    expect(
      wrapper
        .find('.c-sign-in-page__brand [role="img"][aria-label="CLYSO"]')
        .exists(),
    ).toBe(true);
  });

  it('takes the header’s brand and end, the logo and the footer from its slots', () => {
    const wrapper = mount(CSignInPage, {
      slots: {
        brand: () => h('span', { class: 'own-brand' }, 'CES'),
        end: ({ mobile }: { mobile: boolean }) =>
          h('button', { class: 'theme', 'data-mobile': String(mobile) }),
        logo: () => h('span', { class: 'product' }, 'Clyso Enterprise Storage'),
        footer: () => h('footer', { class: 'own-footer' }),
      },
    });

    expect(wrapper.find('header .own-brand').exists()).toBe(true);
    expect(wrapper.find('header [aria-label="CLYSO"]').exists()).toBe(false);
    expect(
      wrapper.find('.c-header__end .theme').attributes('data-mobile'),
    ).toBe('false');
    expect(wrapper.find('.c-sign-in-page__brand .product').exists()).toBe(true);
    expect(wrapper.find('.c-footer').exists()).toBe(false);
    expect(wrapper.find('.own-footer').exists()).toBe(true);
  });

  it('leaves the header’s end out when nothing is given for it', () => {
    const wrapper = mount(CSignInPage);

    expect(wrapper.find('.c-header__end').exists()).toBe(false);
  });

  it('draws the waves behind the page, hidden from a screen reader, a light following the pointer', async () => {
    const wrapper = mount(CSignInPage, { attachTo: document.body });
    const stage = wrapper.find<HTMLElement>('.wave-stage');

    expect(stage.attributes('aria-hidden')).toBe('true');
    expect(stage.findAll('.wave-stage__wave')).toHaveLength(4);
    expect(stage.findAll('.wave-stage__outline')).toHaveLength(4);

    // Each wave is filled by its own gradient, defined in the drawing.
    for (const wave of stage.findAll('.wave-stage__wave')) {
      const id = /url\(#(.+)\)/.exec(wave.attributes('fill') ?? '')?.[1];

      expect(stage.find(`linearGradient[id="${id}"]`).exists()).toBe(true);
    }

    vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 800,
    } as DOMRect);
    document.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 250, clientY: 400 }),
    );

    expect(stage.element.style.getPropertyValue('--_x')).toBe('25%');
    expect(stage.element.style.getPropertyValue('--_y')).toBe('50%');

    wrapper.unmount();
  });

  it('keeps the light still under reduced motion', () => {
    const matchMedia = window.matchMedia;

    window.matchMedia = ((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    })) as typeof window.matchMedia;

    const wrapper = mount(CSignInPage, { attachTo: document.body });
    const stage = wrapper.find<HTMLElement>('.wave-stage');

    vi.spyOn(stage.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 800,
    } as DOMRect);
    document.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 250, clientY: 400 }),
    );

    expect(stage.element.style.getPropertyValue('--_x')).toBe('');
    expect(stage.element.style.getPropertyValue('--_y')).toBe('');

    wrapper.unmount();
    window.matchMedia = matchMedia;
  });

  it('tells the header’s end it is on a phone below the breakpoint', async () => {
    vi.useFakeTimers();
    await resizeTo(700);
    const wrapper = mount(CSignInPage, {
      props: { breakpoint: 600 },
      slots: {
        end: ({ mobile }: { mobile: boolean }) =>
          h('button', { class: 'theme', 'data-mobile': String(mobile) }),
      },
    });

    expect(wrapper.find('.theme').attributes('data-mobile')).toBe('false');

    await resizeTo(500);

    expect(wrapper.find('.theme').attributes('data-mobile')).toBe('true');
  });

  // Enter in a field and a press of the button both submit the form
  // natively (checked in the browser); jsdom only fires the event.
  it('keeps the form in its slot a real form, its submit button inside it', async () => {
    const model = reactive({ email: 'anna@example.com' });
    const onSubmit = vi.fn();
    const wrapper = mount(CSignInPage, {
      attachTo: document.body,
      props: { title: 'Sign in' },
      slots: {
        default: () =>
          h(
            CForm,
            { model, onSubmit },
            {
              default: () =>
                h(CField, { name: 'email', label: 'Email' }, () =>
                  h(CInput, {
                    modelValue: model.email,
                    'onUpdate:modelValue': (value: string) => {
                      model.email = value;
                    },
                  }),
                ),
              actions: () =>
                h(
                  CButton,
                  { type: 'submit', variant: 'solid', block: true },
                  () => 'Sign in',
                ),
            },
          ),
      },
    });

    const form = wrapper.get('main form');

    expect(form.find('input').exists()).toBe(true);
    expect(form.find('button[type="submit"]').text()).toBe('Sign in');

    await form.trigger('submit');
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith(model));
  });
});
