import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import CTextarea from '../../CTextarea/CTextarea.vue';
import CInput from '../CInput.vue';

describe('a field whose value the app changes', () => {
  it.each([
    ['CInput', CInput, 'input'],
    ['CTextarea', CTextarea, 'textarea'],
  ])('%s shows the model, not what was typed', async (_, component, tag) => {
    const wrapper: VueWrapper = mount(component as never, {
      props: {
        modelValue: '12',
        'onUpdate:modelValue': (value: string) =>
          void wrapper.setProps({ modelValue: value.replace(/\D/g, '') }),
      } as never,
    });
    const field = wrapper.find(tag);

    await field.setValue('12a');
    await nextTick();
    await nextTick();
    expect((field.element as HTMLInputElement).value).toBe('12');
  });
});
