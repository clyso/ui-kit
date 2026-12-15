import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CCopyAs from '../CCopyAs.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

enableAutoUnmount(afterEach);

const FORMATS = [
  { key: 'cli', label: 'chorusctl', code: 'chorusctl node drain osd.7' },
  { key: 'curl', label: 'curl', code: 'curl -X POST /drain' },
];

function clipboard(refuse = false) {
  const writeText = refuse
    ? vi.fn().mockRejectedValue(new Error('denied'))
    : vi.fn().mockResolvedValue(undefined);

  Object.assign(navigator, { clipboard: { writeText } });

  return writeText;
}

async function settle() {
  await nextTick();
  await nextTick();
}

// Picking a format from the menu, as the user does.
async function pick(wrapper: ReturnType<typeof mount>, key: string) {
  wrapper.getComponent({ name: 'CDropdown' }).vm.$emit('select', key);
  await settle();
}

describe('CCopyAs', () => {
  it('is one button that says “Copy as” and opens the formats', () => {
    const wrapper = mount(CCopyAs, { props: { formats: FORMATS } });
    const button = wrapper.get('button');

    expect(button.text()).toBe('Copy as');
    expect(button.attributes('aria-expanded')).toBe('false');
    expect(
      wrapper.getComponent({ name: 'CDropdown' }).props('options'),
    ).toHaveLength(2);
  });

  it('copies the format picked and emits it', async () => {
    const writeText = clipboard();
    const wrapper = mount(CCopyAs, { props: { formats: FORMATS } });

    await pick(wrapper, 'curl');

    expect(writeText).toHaveBeenCalledWith('curl -X POST /drain');
    expect(wrapper.emitted('copy')?.[0]).toEqual([FORMATS[1]]);
  });

  it('says it copied in the status for a moment, the button unchanged', async () => {
    vi.useFakeTimers();
    clipboard();

    const wrapper = mount(CCopyAs, {
      props: { formats: FORMATS, copiedText: 'Copied to clipboard' },
    });

    await pick(wrapper, 'cli');
    await vi.waitFor(() =>
      expect(wrapper.get('[role="status"]').text()).toBe('Copied to clipboard'),
    );
    expect(wrapper.get('button').text()).toBe('Copy as');

    vi.advanceTimersByTime(2000);
    await settle();

    expect(wrapper.get('[role="status"]').text()).toBe('');
    vi.useRealTimers();
  });

  it('says so when the browser refuses the clipboard', async () => {
    clipboard(true);

    const wrapper = mount(CCopyAs, { props: { formats: FORMATS } });

    await pick(wrapper, 'cli');
    await vi.waitFor(() =>
      expect(wrapper.get('[role="status"]').text()).toBe('Couldn’t copy'),
    );
    expect(wrapper.emitted('copy')).toBeUndefined();
  });

  it('copies nothing while disabled', async () => {
    const writeText = clipboard();
    const wrapper = mount(CCopyAs, {
      props: { formats: FORMATS, disabled: true },
    });

    expect(wrapper.get('button').attributes('disabled')).toBeDefined();

    await pick(wrapper, 'cli');

    expect(writeText).not.toHaveBeenCalled();
  });

  it('ticks nothing in the menu: the formats are actions', async () => {
    clipboard();
    const wrapper = mount(CCopyAs, { props: { formats: FORMATS } });

    await pick(wrapper, 'curl');

    expect(
      wrapper.getComponent({ name: 'CDropdown' }).props('modelValue'),
    ).toBeUndefined();
    expect(wrapper.find('[role="menuitemradio"]').exists()).toBe(false);
  });
});

describe('CCopyAs locale', () => {
  it('writes its button in the provided locale’s word', () => {
    const words = extendLocale(en, { copyAs: { label: 'Copy for' } });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () =>
        h(CCopyAs, { formats: FORMATS }),
      ),
    );

    expect(wrapper.get('button').text()).toBe('Copy for');
  });
});
