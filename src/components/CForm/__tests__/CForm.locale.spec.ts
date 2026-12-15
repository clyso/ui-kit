import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, reactive } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CField from '../../CField/CField.vue';
import CInput from '../../CInput/CInput.vue';
import CForm from '../CForm.vue';

const words = extendLocale(en, {
  form: {
    required: (label?: string) => `${label ?? 'This'} cannot stay empty.`,
  },
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CForm in a locale', () => {
  it('takes the messages of its checks from the locale', async () => {
    const model = reactive({ bucket: '' });
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CForm, { model, rules: { bucket: { required: true } } }, () =>
            h(CField, { name: 'bucket', label: 'Bucket' }, () =>
              h(CInput, { modelValue: model.bucket }),
            ),
          ),
        ),
      { attachTo: document.body },
    );

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Bucket cannot stay empty.');
  });
});
