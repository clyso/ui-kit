import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import CInput from '../../CInput/CInput.vue';
import CField from '../CField.vue';

describe('CField with a hint that comes later', () => {
  it('shows it and ties it to the control', async () => {
    const withHint = ref(false);
    const wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(
            CField,
            { label: 'Name' },
            {
              default: () => h(CInput),
              ...(withHint.value ? { hint: () => 'Lowercase only' } : {}),
            },
          ),
      }),
    );

    withHint.value = true;
    await nextTick();
    await nextTick();

    const hint = wrapper.find('.c-field__hint');

    expect(hint.exists()).toBe(true);
    expect(wrapper.find('input').attributes('aria-describedby')).toContain(
      hint.attributes('id'),
    );
  });
});
