import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { toDate } from '../../../helpers/time';
import CField from '../../CField/CField.vue';
import CLayout from '../../CLayout/CLayout.vue';
import CDateTimePicker from '../CDateTimePicker.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

let wrapper: VueWrapper | undefined;

function mountPicker(props: Record<string, unknown> = {}) {
  wrapper = mount(CDateTimePicker, {
    props: {
      ariaLabel: 'Date',
      modelValue: null,
      'onUpdate:modelValue': (value: unknown) =>
        wrapper!.setProps({ modelValue: value }),
      ...props,
    },
    attachTo: document.body,
  });

  return wrapper;
}

const model = () =>
  (wrapper!.props() as Record<string, unknown>).modelValue as string | null;
const input = () => wrapper!.get<HTMLInputElement>('input');
const panel = () => document.body.querySelector<HTMLElement>('.c-dtp__panel');

function button(name: string | RegExp): HTMLButtonElement {
  const found = [
    ...(panel()?.querySelectorAll<HTMLButtonElement>('button') ?? []),
  ].find((each) => {
    const label = each.getAttribute('aria-label') ?? each.textContent!.trim();

    return typeof name === 'string' ? label === name : name.test(label);
  });

  if (!found) {
    throw new Error(`No button ${String(name)}`);
  }

  return found;
}

async function press(key: string, target?: Element, init = {}) {
  (target ?? document.activeElement)!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
  );
  await flushPromises();
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.useRealTimers();
});

describe('CDateTimePicker', () => {
  it('opens on the value’s month and picks a day in one press', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    await input().trigger('click');

    expect(panel()?.querySelector('.c-dtp__title')?.textContent).toContain(
      'September',
    );
    expect(button(/September 24, 2026/).getAttribute('aria-pressed')).toBe(
      'true',
    );

    button(/September 25, 2026/).click();
    await flushPromises();

    expect(model()).toBe('2026-09-25');
    expect(panel()).toBeNull();
  });

  it('pages and picks with the keyboard', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    input().element.focus();
    await press('ArrowDown', input().element);

    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /September 24, 2026/,
    );

    await press('ArrowRight');
    await press('ArrowDown');
    await press('PageDown');

    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /November 2, 2026/,
    );

    await press('ArrowLeft');
    await press('Home');

    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /October 26, 2026/,
    );

    (document.activeElement as HTMLElement).click();
    await flushPromises();

    expect(model()).toBe('2026-10-26');
  });

  it('closes on Esc and gives the value back', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    input().element.focus();
    await press('ArrowDown', input().element);
    await press('ArrowRight');
    await press('Escape');

    expect(panel()).toBeNull();
    expect(model()).toBe('2026-09-24');
    expect(document.activeElement).toBe(input().element);
  });

  it('takes typed text that is a value, and marks text that is not', async () => {
    mountPicker();
    await input().setValue('2026-3-5');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-03-05');
    expect(input().element.value).toBe('2026-03-05');

    await input().setValue('2026-02-30');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-03-05');
    expect(input().attributes('aria-invalid')).toBe('true');

    await input().setValue('');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBeNull();
  });

  it('strikes and refuses days outside min, max and disabledDate', async () => {
    mountPicker({
      modelValue: '2026-09-24',
      min: '2026-09-10',
      disabledDate: (day: string) => day === '2026-09-25',
    });
    await input().trigger('click');

    expect(button(/September 9, 2026/).getAttribute('aria-disabled')).toBe(
      'true',
    );
    expect(button('Previous month').disabled).toBe(true);

    button(/September 25, 2026/).click();
    await flushPromises();

    expect(model()).toBe('2026-09-24');

    await input().setValue('2026-09-01');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-24');
  });

  it('opens the month and year pages from the head', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    await input().trigger('click');
    button(/Choose year/).click();
    await nextTick();

    expect(button(/Back to days/).textContent).toContain('2016 – 2027');

    button('Next 12 years').click();
    await nextTick();
    button('2030').click();
    await nextTick();
    button('March').click();
    await nextTick();

    expect(panel()?.querySelector('.c-dtp__title')?.textContent).toMatch(
      /March\s*2030/,
    );
  });

  it('picks a time in time mode', async () => {
    mountPicker({ type: 'time', modelValue: '14:00' });
    await input().trigger('click');

    expect(panel()?.querySelector('.c-dtp__head')).toBeNull();

    button('15:30').click();
    await flushPromises();

    expect(model()).toBe('15:30');
  });

  it('waits for Confirm in date and time mode', async () => {
    mountPicker({ type: 'datetime' });
    await input().trigger('click');

    expect(button('Confirm').disabled).toBe(true);

    panel()!
      .querySelector<HTMLButtonElement>(
        '.c-dtp__grid--days button:nth-child(10)',
      )!
      .click();
    await nextTick();
    button('09:00').click();
    await nextTick();

    expect(model()).toBeNull();

    button('Confirm').click();
    await flushPromises();

    expect(model()).toMatch(/^\d{4}-\d{2}-\d{2}T09:00Z$/);
    expect(input().element.value).toMatch(/ 09:00$/);
  });

  it('sets now in UTC', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-11T08:15:30Z'));
    mountPicker({ type: 'datetime' });
    await input().trigger('click');
    button('Now').click();
    await flushPromises();

    expect(model()).toBe('2026-11-11T08:15Z');
  });

  it('clears from the field only when clearable', async () => {
    mountPicker({ modelValue: '2026-09-24' });

    expect(wrapper!.find('[aria-label="Clear"]').exists()).toBe(false);

    await input().trigger('click');

    expect(() => button('Clear')).toThrow();

    wrapper!.unmount();
    mountPicker({ modelValue: '2026-09-24', clearable: true });
    await wrapper!.get('[aria-label="Clear"]').trigger('click');
    await flushPromises();

    expect(model()).toBeNull();
  });

  it('reads a bound in the type’s own form', async () => {
    mountPicker({
      modelValue: null,
      min: '2026-09-10T08:00',
      max: '9999-01-01',
    });
    await input().setValue('2026-09-10');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-10');

    wrapper!.unmount();
    mountPicker({ type: 'datetime', max: '2026-09-20' });
    await input().setValue('2026-09-20 18:00');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-20T18:00Z');

    wrapper!.unmount();
    mountPicker({ type: 'time', min: '9:00' });
    await input().setValue('14:00');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('14:00');
  });

  it('keeps Esc from the modal or drawer around it', async () => {
    const outside = vi.fn();

    document.addEventListener('keydown', outside);
    mountPicker({ modelValue: '2026-09-24' });
    input().element.focus();
    await press('ArrowDown', input().element);
    await press('Escape');
    await input().trigger('click');
    await input().trigger('keydown', { key: 'Escape' });
    document.removeEventListener('keydown', outside);

    expect(outside).not.toHaveBeenCalledWith(
      expect.objectContaining({ key: 'Escape' }),
    );
    expect(panel()).toBeNull();
  });

  it('goes back to the field when Tab leaves the panel', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    input().element.focus();
    await press('ArrowDown', input().element);
    button('Now').focus();
    await press('Tab');

    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(input().element);
  });

  it('reads a server’s value with seconds to the minute', () => {
    mountPicker({ type: 'datetime', modelValue: '2026-09-24T14:00:00' });

    expect(input().element.value).toBe('2026-09-24 14:00');
  });

  it('takes typed text as the field is left, before anything else runs', async () => {
    mountPicker();
    await input().setValue('2026-03-05');
    input().element.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    await nextTick();

    expect(model()).toBe('2026-03-05');
  });

  it('keeps Enter on text that is not a value from submitting the form', async () => {
    mountPicker();
    await input().setValue('2026-02-30');

    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });

    input().element.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('leaves the Enter that ends a composed word to the IME', async () => {
    mountPicker();
    await input().setValue('2026-3');

    // Chrome marks it composing; Safari ends the composition first and
    // sends the key as 229.
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...init,
      });

      input().element.dispatchEvent(event);
      await flushPromises();

      expect(event.defaultPrevented).toBe(false);
      expect(input().attributes('aria-invalid')).toBeUndefined();
      expect(input().element.value).toBe('2026-3');
    }
  });

  describe('a range', () => {
    const halves = () => wrapper!.findAll<HTMLInputElement>('input');
    const range = () =>
      (wrapper!.props() as Record<string, unknown>).modelValue as
        [string, string] | null;

    it('names its start by the app’s aria-labelledby over the field label', async () => {
      wrapper = mount(
        {
          render: () =>
            h(CField, { label: 'Window' }, () =>
              h(CDateTimePicker, {
                type: 'daterange',
                modelValue: null,
                'aria-labelledby': 'window-heading',
              }),
            ),
        },
        { attachTo: document.body },
      );
      await nextTick();

      expect(halves()[0]!.attributes('aria-labelledby')).toBe('window-heading');
    });

    it('leaves the keys of a word being composed to the IME', async () => {
      mountPicker({ type: 'daterange' });

      for (const half of halves()) {
        for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
          await half.trigger('keydown', { key: 'ArrowDown', ...init });

          expect(panel()).toBeNull();
        }
      }
    });

    it('sets the start, then the end, and closes', async () => {
      mountPicker({ type: 'daterange' });
      await halves()[0]!.trigger('click');

      expect(panel()?.querySelectorAll('.c-dtp__cal')).toHaveLength(2);
      expect(panel()?.querySelector('.c-dtp__note')?.textContent).toBe(
        'Pick a start date',
      );

      const [first, second] = [
        ...panel()!.querySelectorAll<HTMLButtonElement>('.c-dtp__cell'),
      ].slice(7, 9);

      first!.click();
      await nextTick();

      expect(panel()?.querySelector('.c-dtp__note')?.textContent).toBe(
        'Pick an end date',
      );
      expect(halves()[1]!.classes()).toContain('c-dtp__half--active');

      second!.click();
      await flushPromises();

      expect(range()).toHaveLength(2);
      expect(range()![0] < range()![1]).toBe(true);
      expect(panel()).toBeNull();
    });

    it('takes a press before the start as the new start', async () => {
      mountPicker({ type: 'daterange', modelValue: null });
      await halves()[0]!.trigger('click');
      button(/\b15, \d{4}$/).click();
      await nextTick();
      button(/\b10, \d{4}$/).click();
      await nextTick();

      expect(range()).toBeNull();
      // The half shows the start the panel now holds.
      expect(halves()[0]!.element.value).toMatch(/-10$/);
      expect(panel()?.querySelector('.c-dtp__note')?.textContent).toBe(
        'Pick an end date',
      );

      button(/\b12, \d{4}$/).click();
      await flushPromises();

      expect(range()![0].slice(8)).toBe('10');
      expect(range()![1].slice(8)).toBe('12');
    });

    it('counts the days, ends included', async () => {
      mountPicker({
        type: 'daterange',
        modelValue: ['2026-09-08', '2026-09-15'],
      });
      await halves()[0]!.trigger('click');

      expect(panel()?.querySelector('.c-dtp__note')?.textContent).toBe(
        '8 days',
      );
      expect(panel()!.querySelectorAll('.c-dtp__cell--in-range').length).toBe(
        6,
      );
    });

    it('takes typed halves, and refuses an end before the start', async () => {
      mountPicker({ type: 'daterange' });
      await halves()[0]!.setValue('2026-09-08');
      await halves()[1]!.setValue('2026-09-15');
      await halves()[1]!.trigger('keydown', { key: 'Enter' });

      expect(range()).toEqual(['2026-09-08', '2026-09-15']);

      await halves()[1]!.setValue('2026-09-01');
      await halves()[1]!.trigger('keydown', { key: 'Enter' });

      expect(range()).toEqual(['2026-09-08', '2026-09-15']);
      expect(halves()[0]!.attributes('aria-invalid')).toBe('true');
    });

    it('with times, commits on Confirm and fills missing times', async () => {
      mountPicker({
        type: 'datetimerange',
        modelValue: ['2026-09-08T14:00', '2026-09-15T16:30'],
      });

      expect(halves()[0]!.element.value).toBe('2026-09-08 14:00');

      await halves()[0]!.trigger('click');

      const times = panel()!.querySelectorAll<HTMLInputElement>(
        '.c-dtp__times input',
      );

      expect(times[0]!.value).toBe('14:00');

      times[1]!.value = '';
      times[1]!.dispatchEvent(new Event('input'));
      await nextTick();
      button('Confirm').click();
      await flushPromises();

      expect(range()).toEqual(['2026-09-08T14:00Z', '2026-09-15T23:59Z']);
    });

    it('starts a new range on a press inside a whole one', async () => {
      mountPicker({
        type: 'daterange',
        modelValue: ['2026-09-08', '2026-09-15'],
      });
      await halves()[1]!.trigger('click');
      button(/September 10, 2026/).click();
      await nextTick();

      expect(range()).toEqual(['2026-09-08', '2026-09-15']);
      expect(panel()?.querySelector('.c-dtp__note')?.textContent).toBe(
        'Pick an end date',
      );
      expect(halves()[1]!.classes()).toContain('c-dtp__half--active');

      button(/September 12, 2026/).click();
      await flushPromises();

      expect(range()).toEqual(['2026-09-10', '2026-09-12']);
    });

    it('keeps the clear button’s room while empty', async () => {
      mountPicker({ type: 'daterange', clearable: true });

      const clearButton = wrapper!.get('.c-dtp__clear');

      expect(clearButton.classes()).toContain('c-dtp__clear--idle');
      expect(clearButton.attributes('tabindex')).toBe('-1');
    });
  });

  it('opens from a press on the icon', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    await wrapper!.get('.c-input__affix').trigger('click');

    expect(panel()).not.toBeNull();
    expect(document.activeElement).toBe(input().element);
  });

  it('shows and reads the value in its format, the model in ISO', async () => {
    mountPicker({
      modelValue: '2026-09-24',
      format: 'D MMM YYYY',
      locale: 'en-GB',
    });

    expect(input().element.value).toBe('24 Sept 2026');

    await input().setValue('5 oct 2026');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-10-05');
    expect(input().element.value).toBe('5 Oct 2026');

    await wrapper!.setProps({ format: 'locale', locale: 'en-CH' });

    expect(input().element.value).toBe('05.10.2026');
  });

  it('shows a typed day picked in the panel as soon as it is one', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    await input().setValue('2026-10-0');

    expect(panel()).not.toBeNull();
    expect(panel()?.querySelector('.c-dtp__cell--selected')).toBeNull();

    await input().setValue('2026-10-07');

    expect(
      panel()
        ?.querySelector('.c-dtp__cell--selected')
        ?.getAttribute('aria-label'),
    ).toMatch(/October 7, 2026/);
    expect(model()).toBe('2026-09-24');
  });

  it('fits typed digits to the format as a mask', async () => {
    mountPicker({ format: 'DD.MM.YYYY', locale: 'en-CH', mask: true });

    await input().setValue('2409');

    expect(input().element.value).toBe('24.09.');

    await input().setValue('24.09.2026x');

    expect(input().element.value).toBe('24.09.2026');

    await input().setValue('2026-10-05');

    expect(input().element.value).toBe('05.10.2026');
  });

  it('leaves a composed word to the browser and fits it once composed', async () => {
    mountPicker({ type: 'daterange', format: 'DD.MM.YYYY', mask: true });

    // In each half, the way Chrome composes: the browser writes the word
    // as it grows, and the field is fitted once it ends.
    for (const [index, half] of wrapper!
      .findAll<HTMLInputElement>('input')
      .entries()) {
      const field = half.element;

      await half.setValue('24');
      expect(field.value).toBe('24.');

      await half.trigger('compositionstart');

      for (const word of ['0', '09']) {
        const before = new InputEvent('beforeinput', {
          inputType: 'insertCompositionText',
          data: word,
          bubbles: true,
          cancelable: false,
        });

        field.dispatchEvent(before);
        field.value = `24.${word}`;
        field.dispatchEvent(
          new InputEvent('input', {
            inputType: 'insertCompositionText',
            data: word,
            isComposing: true,
            bubbles: true,
          }),
        );
        await flushPromises();

        expect(field.value).toBe(`24.${word}`);
      }

      // A render meanwhile leaves the word where it is.
      await wrapper!.setProps({ clearable: index === 0 });
      expect(field.value).toBe('24.09');

      await half.trigger('compositionend');

      expect(field.value).toBe('24.09.');
    }
  });

  it('leaves the edits that end a composition to the browser', async () => {
    mountPicker({ format: 'DD.MM.YYYY', mask: true });
    await input().setValue('2409');

    const field = input().element;

    field.setSelectionRange(6, 6);

    // Safari ends a composition by taking the composed word out and
    // putting it back in.
    for (const [inputType, cancelable] of [
      ['deleteCompositionText', false],
      ['insertFromComposition', true],
    ] as const) {
      const event = new InputEvent('beforeinput', {
        inputType,
        data: inputType === 'insertFromComposition' ? '20' : null,
        bubbles: true,
        cancelable,
      });

      field.dispatchEvent(event);
      await flushPromises();

      expect(event.defaultPrevented).toBe(false);
      expect(field.value).toBe('24.09.');
    }
  });

  it('closes a masked field on Enter, as an unmasked one', async () => {
    mountPicker({ mask: true });
    await input().setValue('2026-09-24');
    expect(panel()).not.toBeNull();

    // A browser follows Enter in a text field with an `insertLineBreak`.
    await press('Enter', input().element);
    input().element.dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'insertLineBreak',
        bubbles: true,
        cancelable: true,
      }),
    );
    await flushPromises();

    expect(model()).toBe('2026-09-24');
    expect(panel()).toBeNull();
  });

  it('takes no typing with inputReadOnly and opens on Enter', async () => {
    mountPicker({ modelValue: '2026-09-24', inputReadOnly: true });

    expect(input().attributes('readonly')).toBeDefined();

    await input().trigger('keydown', { key: 'Enter' });

    expect(panel()).not.toBeNull();
  });

  it('shows the rest of the pattern faintly while a masked field is typed', async () => {
    mountPicker({ mask: true });
    await input().trigger('focus');
    await input().setValue('2025');

    const ghost = wrapper!.find('.c-dtp__ghost');

    expect(ghost.text()).toBe('2025-MM-DD');
    expect(ghost.find('.c-dtp__ghost-typed').text()).toBe('2025-');
  });

  it('closes on Esc from the clear button, and stops there', async () => {
    const outside = vi.fn();

    mountPicker({ modelValue: '2026-09-24', clearable: true });
    await input().trigger('click');
    document.addEventListener('keydown', outside);
    await wrapper!.get('[aria-label="Clear"]').trigger('keydown', {
      key: 'Escape',
    });
    document.removeEventListener('keydown', outside);

    expect(panel()).toBeNull();
    expect(outside).not.toHaveBeenCalled();
  });

  it('opens a long range on its end with the keyboard', async () => {
    mountPicker({
      type: 'daterange',
      modelValue: ['2026-01-05', '2026-05-10'],
    });

    const end = wrapper!.findAll('input')[1]!;

    end.element.focus();
    await end.trigger('focus');
    await end.trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();

    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /May 10, 2026/,
    );
  });

  it('names a time panel as one', async () => {
    mountPicker({ type: 'time' });
    await input().trigger('click');

    expect(panel()?.getAttribute('aria-label')).toBe('Choose a time');
  });

  it('keeps the keyboard among the days min and max allow', async () => {
    mountPicker({ modelValue: '2026-09-24', min: '2026-09-20' });
    input().element.focus();
    await press('ArrowDown', input().element);
    await press('PageUp');

    expect(document.activeElement?.getAttribute('aria-label')).toMatch(
      /September 20, 2026/,
    );
  });

  it('drops a half-picked range when the field is left', async () => {
    mountPicker({
      type: 'daterange',
      modelValue: ['2026-09-08', '2026-09-15'],
    });

    const [start] = wrapper!.findAll('input');

    await start!.trigger('click');
    button(/September 10, 2026/).click();
    await nextTick();
    start!.element.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve));
    await flushPromises();

    expect(model()).toEqual(['2026-09-08', '2026-09-15']);
    expect(start!.element.value).toBe('2026-09-08');
    expect(start!.attributes('aria-invalid')).toBeUndefined();
  });

  it('starts over when a start is typed past the end', async () => {
    mountPicker({
      type: 'daterange',
      modelValue: ['2026-09-08', '2026-09-15'],
    });

    const [start] = wrapper!.findAll('input');

    await start!.setValue('2026-09-20');

    expect(panel()?.querySelector('.c-dtp__note')?.textContent).toBe(
      'Pick an end date',
    );
  });

  it('opens on a month min and max allow', async () => {
    mountPicker({ min: '2030-01-10', max: '2030-01-20' });
    await input().trigger('click');

    expect(panel()?.querySelector('.c-dtp__title')?.textContent).toMatch(
      /January\s*2030/,
    );
  });

  it('follows a value set from outside while open', async () => {
    mountPicker({ modelValue: '2026-09-24' });
    await input().trigger('click');
    await wrapper!.setProps({ modelValue: '2027-01-15' });

    expect(
      panel()
        ?.querySelector('.c-dtp__cell--selected')
        ?.getAttribute('aria-label'),
    ).toMatch(/January 15, 2027/);
  });

  it('takes panel picks made after typing on Enter', async () => {
    mountPicker({ type: 'datetime' });
    await input().setValue('2026-09-12 11:00');
    button(/September 20, 2026/).click();
    await nextTick();

    expect(input().element.value).toBe('2026-09-20 11:00');

    await input().trigger('keydown', { key: 'Enter' });
    await flushPromises();

    expect(model()).toBe('2026-09-20T11:00Z');
  });

  it('keeps a typed end when the start is pressed before it', async () => {
    mountPicker({ type: 'daterange' });

    const [, end] = wrapper!.findAll('input');

    end!.element.focus();
    await end!.trigger('focus');
    await end!.setValue('2026-09-20');
    button(/September 15, 2026/).click();
    await flushPromises();

    expect(model()).toEqual(['2026-09-15', '2026-09-20']);
  });

  it('shows a time changed in the foot in its half', async () => {
    mountPicker({
      type: 'datetimerange',
      modelValue: ['2026-09-01T10:00', '2026-09-05T12:00'],
    });

    const [start, end] = wrapper!.findAll('input');

    await start!.trigger('click');

    const to = panel()!.querySelectorAll<HTMLInputElement>(
      '.c-dtp__times input',
    )[1]!;

    to.value = '20:00';
    to.dispatchEvent(new Event('input'));
    await nextTick();

    expect(end!.element.value).toBe('2026-09-05 20:00');

    to.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await flushPromises();

    expect(model()).toEqual(['2026-09-01T10:00Z', '2026-09-05T20:00Z']);
  });
});

describe('CDateTimePicker readonly and attributes', () => {
  it('cannot be opened or typed in when readonly, still focusable', async () => {
    mountPicker({ readonly: true });

    await input().trigger('keydown', { key: 'ArrowDown' });
    await input().trigger('click');

    expect(panel()).toBeNull();
    expect(input().attributes('readonly')).toBeDefined();
    expect(input().attributes('disabled')).toBeUndefined();
  });

  it('puts id on its first field, named by a label written by hand', () => {
    wrapper = mount(
      {
        render: () => [
          h('label', { for: 'when' }, 'When'),
          h(CDateTimePicker, { id: 'when', modelValue: null, class: 'wide' }),
        ],
      },
      { attachTo: document.body },
    ) as unknown as VueWrapper;
    const field = wrapper.get<HTMLInputElement>('input');

    expect(field.attributes('id')).toBe('when');
    expect(field.attributes('aria-label')).toBeUndefined();
    expect(wrapper.get<HTMLLabelElement>('label').element.control).toBe(
      field.element,
    );
    expect(wrapper.get('.c-dtp').classes()).toContain('wide');
  });
});

describe('CDateTimePicker in UTC', () => {
  const range = () =>
    (wrapper!.props() as Record<string, unknown>).modelValue as
      [string, string] | null;
  // 24 September 2026, 14:00 UTC.
  const AT = Date.UTC(2026, 8, 24, 14, 0);

  it('writes a date with a time with Z, read as that UTC moment', async () => {
    mountPicker({ type: 'datetime' });
    await input().setValue('2026-09-24 14:00');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-24T14:00Z');
    expect(Date.parse(model()!)).toBe(AT);
    expect(new Date(model()!).toISOString()).toBe('2026-09-24T14:00:00.000Z');
    // What `CTime` reads a value with.
    expect(toDate(model()!)?.getTime()).toBe(AT);
  });

  it('writes both ends of a range with times with Z', async () => {
    mountPicker({ type: 'datetimerange' });

    const [start, end] = wrapper!.findAll<HTMLInputElement>('input');

    await start!.setValue('2026-09-08 14:00');
    await end!.setValue('2026-09-15 16:30');
    await end!.trigger('keydown', { key: 'Enter' });

    expect(range()).toEqual(['2026-09-08T14:00Z', '2026-09-15T16:30Z']);
    expect(range()!.map((each) => Date.parse(each))).toEqual([
      Date.UTC(2026, 8, 8, 14, 0),
      Date.UTC(2026, 8, 15, 16, 30),
    ]);
  });

  it('reads a value with Z', async () => {
    mountPicker({ type: 'datetime', modelValue: '2026-09-24T14:00Z' });

    expect(input().element.value).toBe('2026-09-24 14:00');

    await input().trigger('click');

    expect(button(/September 24, 2026/).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(button('14:00').getAttribute('aria-pressed')).toBe('true');

    wrapper!.unmount();
    mountPicker({ type: 'datetime', modelValue: '2026-09-24T14:00:00.000Z' });

    expect(input().element.value).toBe('2026-09-24 14:00');
  });

  it('reads a value without Z as UTC and writes it back with Z', async () => {
    mountPicker({ type: 'datetime', modelValue: '2026-09-24T14:00' });

    expect(input().element.value).toBe('2026-09-24 14:00');

    await input().trigger('click');
    button('Confirm').click();
    await flushPromises();

    expect(model()).toBe('2026-09-24T14:00Z');
    expect(Date.parse(model()!)).toBe(AT);
  });

  it('reads range ends with or without Z', async () => {
    mountPicker({
      type: 'datetimerange',
      modelValue: ['2026-09-08T14:00Z', '2026-09-15T16:30'],
    });

    const [start, end] = wrapper!.findAll<HTMLInputElement>('input');

    expect(start!.element.value).toBe('2026-09-08 14:00');
    expect(end!.element.value).toBe('2026-09-15 16:30');

    await start!.trigger('click');
    button('Confirm').click();
    await flushPromises();

    expect(range()).toEqual(['2026-09-08T14:00Z', '2026-09-15T16:30Z']);
  });

  it('reads min and max with Z', async () => {
    mountPicker({
      type: 'datetime',
      min: '2026-09-24T14:00Z',
      max: '2026-09-24T18:00Z',
    });
    await input().setValue('2026-09-24 13:30');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBeNull();
    expect(input().attributes('aria-invalid')).toBe('true');

    await input().setValue('2026-09-24 18:30');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBeNull();

    await input().setValue('2026-09-24 14:00');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-24T14:00Z');
  });

  it('keeps a day and a time of day without a zone', async () => {
    mountPicker();
    await input().setValue('2026-09-24');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-24');

    wrapper!.unmount();
    mountPicker({ type: 'time' });
    await input().setValue('14:00');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('14:00');
  });

  it('writes no zone with utc off', async () => {
    mountPicker({ type: 'datetime', utc: false });
    await input().setValue('2026-09-24 14:00');
    await input().trigger('keydown', { key: 'Enter' });

    expect(model()).toBe('2026-09-24T14:00');
  });
});

describe('CDateTimePicker on a phone', () => {
  // jsdom's window is 1,024 px wide: a phone under a layout whose
  // breakpoint is above it, not under the default 768.
  async function openRange(breakpoint?: number) {
    const picker = () =>
      h(CDateTimePicker, {
        type: 'daterange',
        ariaLabel: 'Dates',
        modelValue: null,
      });
    const root = mount(
      breakpoint === undefined
        ? { render: picker }
        : {
            render: () =>
              h(CLayout, { breakpoint }, { default: () => picker() }),
          },
      { attachTo: document.body },
    );

    await nextTick();
    await root.findAll('input')[0]!.trigger('click');
    await flushPromises();

    return root;
  }

  it('follows the breakpoint of the layout it is in: one month, the parts in a column', async () => {
    const root = await openRange(1200);

    expect(panel()?.querySelectorAll('.c-dtp__cal')).toHaveLength(1);
    expect(panel()?.classList).toContain('c-dtp__panel--narrow');
    root.unmount();
  });

  it('keeps two months beside each other on a wider window', async () => {
    const root = await openRange();

    expect(panel()?.querySelectorAll('.c-dtp__cal')).toHaveLength(2);
    expect(panel()?.classList).not.toContain('c-dtp__panel--narrow');
    root.unmount();
  });
});

describe('CDateTimePicker in a locale', () => {
  it('takes its words from the locale it stands in', () => {
    const locale = extendLocale(en, {
      dateTimePicker: { startDate: 'First day', endDate: 'Last day' },
    });
    const root = mount(
      () =>
        h(CConfigProvider, { locale }, () =>
          h(CDateTimePicker, { type: 'daterange', modelValue: null }),
        ),
      { attachTo: document.body },
    );
    const halves = root
      .findAll('input')
      .map((i) => i.attributes('placeholder'));

    expect(halves).toEqual(['First day', 'Last day']);
    root.unmount();
  });
});
