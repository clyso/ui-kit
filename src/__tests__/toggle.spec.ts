import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import CInput from '../components/CInput/CInput.vue';

describe('dev page pattern', () => {
  it('toggles password visibility', async () => {
    const visible = ref(false);
    const wrapper = mount({
      components: { CInput },
      setup: () => ({ visible }),
      template: `
        <CInput
          model-value="hunter2"
          label="Secret"
          :type="visible ? 'text' : 'password'"
          :suffix-label="visible ? 'Hide' : 'Show'"
          @suffix-click="visible = !visible"
        >
          <template #suffix>eye</template>
        </CInput>`,
    });

    expect(wrapper.find('input').attributes('type')).toBe('password');
    await wrapper.find('button').trigger('click');
    expect(wrapper.find('input').attributes('type')).toBe('text');
  });
});
