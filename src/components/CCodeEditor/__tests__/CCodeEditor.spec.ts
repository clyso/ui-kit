import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, reactive, ref } from 'vue';
import type { FormExpose } from '../../../types/form';
import CField from '../../CField/CField.vue';
import CForm from '../../CForm/CForm.vue';
import CCodeEditor from '../CCodeEditor.vue';

enableAutoUnmount(afterEach);

const SPEC = 'pool: rbd\nquota:\n  max: 1';

// Bound as `v-model` binds it: the editor puts back a value its parent
// does not take.
function editor(
  props: Record<string, unknown> = {},
  attrs: Record<string, unknown> = {},
  options: { attachTo?: HTMLElement } = {},
) {
  const wrapper = mount(CCodeEditor, {
    props: {
      modelValue: SPEC,
      ...props,
      'onUpdate:modelValue': (value: string) =>
        wrapper.setProps({ modelValue: value }),
    },
    attrs,
    ...options,
  });

  return wrapper;
}

function rows(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper
    .findAll('.c-code-editor__code')
    .map((row) => row.element.textContent ?? '');
}

async function key(
  wrapper: ReturnType<typeof mount>,
  name: string,
  options: { shiftKey?: boolean; start?: number; end?: number } = {},
): Promise<KeyboardEvent> {
  const field = wrapper.find('textarea').element;

  if (options.start !== undefined) {
    field.setSelectionRange(options.start, options.end ?? options.start);
  }

  const event = new KeyboardEvent('keydown', {
    key: name,
    shiftKey: options.shiftKey,
    bubbles: true,
    cancelable: true,
  });

  field.dispatchEvent(event);
  await nextTick();

  return event;
}

describe('CCodeEditor', () => {
  it('binds the code with v-model and draws it line by line', async () => {
    const wrapper = editor();
    const field = wrapper.find('textarea');

    expect(field.element.value).toBe(SPEC);
    expect(rows(wrapper)).toEqual(SPEC.split('\n'));

    await field.setValue('size: 3\n');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['size: 3\n']);
    // A line after the final break, as the field has.
    expect(rows(wrapper)).toEqual(['size: 3', '']);
  });

  it('draws one line when empty, and shows the placeholder', () => {
    const wrapper = mount(CCodeEditor, {
      props: { placeholder: 'pool: rbd' },
    });

    expect(rows(wrapper)).toEqual(['']);
    expect(wrapper.find('textarea').attributes('placeholder')).toBe(
      'pool: rbd',
    );
  });

  it('colours YAML by default and the language it is given', async () => {
    const wrapper = editor();

    expect(wrapper.find('.c-code-editor__lines').classes()).toContain('c-hl');
    expect(wrapper.find('.hljs-attr').text()).toBe('pool:');

    await wrapper.setProps({ modelValue: '{ "pool": 3 }', language: 'json' });

    expect(wrapper.find('.hljs-number').text()).toBe('3');

    await wrapper.setProps({ language: 'text' });

    expect(
      wrapper.find('.c-code-editor__lines span[class^="hljs"]').exists(),
    ).toBe(false);
  });

  it('keeps the drawing out of the accessibility tree', () => {
    const wrapper = editor();
    const drawing = wrapper.find('.c-code-editor__lines');

    expect(drawing.attributes('aria-hidden')).toBe('true');
    expect(drawing.attributes('translate')).toBe('no');
  });

  it('numbers the lines, or not', async () => {
    const wrapper = editor();

    expect(
      wrapper.findAll('.c-code-editor__number').map((number) => number.text()),
    ).toEqual(['1', '2', '3']);

    await wrapper.setProps({ showLineNumbers: false });

    expect(wrapper.find('.c-code-editor__number').exists()).toBe(false);
  });

  it('scrolls long lines sideways, or wraps them', async () => {
    const wrapper = mount(CCodeEditor);

    expect(wrapper.find('textarea').attributes('wrap')).toBe('off');

    await wrapper.setProps({ wrap: true });

    expect(wrapper.find('textarea').attributes('wrap')).toBe('soft');
    expect(wrapper.classes()).toContain('c-code-editor--wrap');
  });

  it('sizes its box in lines, the most never under the least', () => {
    const style = mount(CCodeEditor, {
      props: { rows: 8, maxRows: 4, tabSize: 4 },
    }).attributes('style');

    expect(style).toContain('--_rows: 8');
    expect(style).toContain('--_max-rows: 8');
    expect(style).toContain('--_tab: 4');
  });

  it('adds spaces to the next stop with Tab at a caret', async () => {
    const wrapper = editor();
    const field = wrapper.find('textarea').element;
    const event = await key(wrapper, 'Tab', { start: 4 });

    expect(event.defaultPrevented).toBe(true);
    expect(field.value).toBe('pool  : rbd\nquota:\n  max: 1');
    expect(field.selectionStart).toBe(6);
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([field.value]);
  });

  it('indents each selected line a step with Tab', async () => {
    const wrapper = editor();
    const field = wrapper.find('textarea').element;

    await key(wrapper, 'Tab', { start: 10, end: SPEC.length });

    expect(field.value).toBe('pool: rbd\n  quota:\n    max: 1');
    expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe(
      '  quota:\n    max: 1',
    );
    expect(rows(wrapper)).toEqual(['pool: rbd', '  quota:', '    max: 1']);
  });

  it('outdents the selected lines with Shift+Tab', async () => {
    const wrapper = editor();
    const field = wrapper.find('textarea').element;

    await key(wrapper, 'Tab', { shiftKey: true, start: 20 });

    expect(field.value).toBe('pool: rbd\nquota:\nmax: 1');
    expect(field.selectionStart).toBe(18);
  });

  it('takes the indent count from tabSize', async () => {
    const wrapper = editor({
      modelValue: '{\n"a": 1\n}',
      tabSize: 4,
      language: 'json',
    });

    await key(wrapper, 'Tab', { start: 2, end: 8 });

    expect(wrapper.find('textarea').element.value).toBe('{\n    "a": 1\n}');
  });

  it('indents a makefile with tab characters, and others with spaces', async () => {
    const recipe = 'all:\n\tmake';
    const makefile = editor({ modelValue: recipe, language: 'makefile' });
    const field = makefile.find('textarea').element;

    await key(makefile, 'Tab', { start: recipe.length });
    expect(field.value).toBe(`${recipe}\t`);

    await key(makefile, 'Enter', { start: field.value.length });
    expect(field.value).toBe(`${recipe}\t\n\t`);

    await key(makefile, 'Tab', { start: 0, end: 4, shiftKey: false });
    expect(field.value).toBe(`\t${recipe}\t\n\t`);

    await key(makefile, 'Tab', { start: 0, end: 4, shiftKey: true });
    expect(field.value).toBe(`${recipe}\t\n\t`);

    await makefile.setProps({ indentWithTabs: false });
    await key(makefile, 'Tab', { start: 0 });
    expect(field.value).toBe(`  ${recipe}\t\n\t`);

    const yaml = editor({ indentWithTabs: true });

    await key(yaml, 'Tab', { start: 0 });
    expect(yaml.find('textarea').element.value).toBe(`\t${SPEC}`);
  });

  it('leaves out an indent that does not fit maxlength, never the end of the code', async () => {
    const wrapper = editor({}, { maxlength: SPEC.length + 2 });
    const field = wrapper.find('textarea').element;

    // Three lines would take six spaces, two fit: the code stays whole.
    expect(
      (await key(wrapper, 'Tab', { start: 0, end: SPEC.length }))
        .defaultPrevented,
    ).toBe(true);
    expect(field.value).toBe(SPEC);

    // No room for the indent: Enter is the browser's own line break.
    expect(
      (await key(wrapper, 'Enter', { start: SPEC.length })).defaultPrevented,
    ).toBe(false);
    expect(field.value).toBe(SPEC);

    // What fits goes in.
    await key(wrapper, 'Tab', { start: 0 });

    expect(field.value).toBe(`  ${SPEC}`);
  });

  it('counts a tab character as one against maxlength', async () => {
    const wrapper = editor(
      { indentWithTabs: true },
      { maxlength: SPEC.length + 3 },
    );
    const field = wrapper.find('textarea').element;

    // Three lines, a tab each: three characters, which fit.
    await key(wrapper, 'Tab', { start: 0, end: SPEC.length });

    expect(field.value).toBe('\tpool: rbd\n\tquota:\n\t  max: 1');
  });

  it('types a short change, and puts a long shifted block in at once', async () => {
    const lines = Array.from(
      { length: 150 },
      (_, index) => `key${index}: <${index}> & more`,
    );
    const code = lines.join('\n');
    const indented = lines.map((line) => `  ${line}`).join('\n');
    const wrapper = editor({ modelValue: code });
    const field = wrapper.find('textarea').element;
    const commands: string[] = [];
    const history: string[] = [];
    let markupAsText = false;

    // The browser's editing, as far as the editor uses it: jsdom has none.
    function put(text: string): boolean {
      history.push(field.value);
      field.setRangeText(text, field.selectionStart, field.selectionEnd, 'end');
      field.dispatchEvent(new Event('input', { bubbles: true }));

      return true;
    }

    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: (command: string, _ui?: boolean, value = '') => {
        commands.push(command);

        if (command === 'insertText') {
          return put(value);
        }

        if (command === 'insertHTML') {
          return put(
            markupAsText
              ? value
              : value
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&amp;/g, '&'),
          );
        }

        if (command === 'undo') {
          field.value = history.pop() ?? field.value;
          field.dispatchEvent(new Event('input', { bubbles: true }));

          return true;
        }

        return false;
      },
    });

    try {
      await key(wrapper, 'Tab', { start: 0 });

      expect(commands).toEqual(['insertText']);

      await key(wrapper, 'Tab', { shiftKey: true, start: 0 });
      commands.length = 0;
      await key(wrapper, 'Tab', { start: 0, end: code.length });

      expect(field.value).toBe(indented);
      expect(commands).toEqual(['insertHTML']);
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([indented]);

      // A browser that takes the markup as text: taken back, typed instead.
      markupAsText = true;
      commands.length = 0;
      await key(wrapper, 'Tab', {
        shiftKey: true,
        start: 0,
        end: field.value.length,
      });

      expect(field.value).toBe(code);
      expect(commands).toEqual(['insertHTML', 'undo', 'insertText']);
    } finally {
      Reflect.deleteProperty(document, 'execCommand');
    }
  });

  it('starts a new line at the indent of the last one', async () => {
    const wrapper = editor();
    const event = await key(wrapper, 'Enter', { start: SPEC.length });

    expect(event.defaultPrevented).toBe(true);
    expect(wrapper.find('textarea').element.value).toBe(`${SPEC}\n  `);
  });

  it('lets Tab leave after Esc, and keeps a first Esc from a dialog', async () => {
    const wrapper = editor();

    expect((await key(wrapper, 'Escape')).defaultPrevented).toBe(true);
    // A second Esc reaches what is around the editor.
    expect((await key(wrapper, 'Escape')).defaultPrevented).toBe(false);
    expect((await key(wrapper, 'Shift')).defaultPrevented).toBe(false);

    const leave = await key(wrapper, 'Tab', { shiftKey: true });

    expect(leave.defaultPrevented).toBe(false);
    expect(wrapper.find('textarea').element.value).toBe(SPEC);

    // Any other key in between, and Tab indents again.
    await key(wrapper, 'Escape');
    await key(wrapper, 'ArrowDown');

    expect((await key(wrapper, 'Tab')).defaultPrevented).toBe(true);

    // So does a press that moves the caret.
    await key(wrapper, 'Escape');
    await wrapper.find('textarea').trigger('pointerdown');

    expect((await key(wrapper, 'Tab')).defaultPrevented).toBe(true);
  });

  it('says how to leave to a screen reader while Tab indents', async () => {
    const wrapper = editor({}, { 'aria-describedby': 'own-note' });
    const field = wrapper.find('textarea');
    const [hint, own] = (field.attributes('aria-describedby') ?? '').split(' ');

    expect(wrapper.find(`#${hint}`).text()).toContain('Esc, then Tab');
    expect(own).toBe('own-note');

    await wrapper.setProps({ readonly: true });

    expect(field.attributes('aria-describedby')).toBe('own-note');
    expect((await key(wrapper, 'Tab')).defaultPrevented).toBe(false);
  });

  it('shows the keys that leave while it has the focus', async () => {
    const wrapper = editor();
    const field = wrapper.find('textarea');

    expect(wrapper.find('.c-leave-hint').exists()).toBe(false);

    await field.trigger('focus');

    expect(wrapper.find('.c-leave-hint').attributes('aria-hidden')).toBe(
      'true',
    );

    await field.trigger('blur');

    expect(wrapper.find('.c-leave-hint').exists()).toBe(false);

    await field.trigger('focus');
    await wrapper.setProps({ readonly: true });

    expect(wrapper.find('.c-leave-hint').exists()).toBe(false);
  });

  it('keeps room under the code for the keys in every state, and a press there types', async () => {
    const wrapper = editor({}, {}, { attachTo: document.body });
    const editable = wrapper.classes();

    // The room is the frame's own in every state: read-only or disabled
    // adds only its own class, so the same `rows` keeps its height.
    await wrapper.setProps({ disabled: true });
    expect(wrapper.classes()).toEqual([...editable, 'c-code-editor--disabled']);
    await wrapper.setProps({ disabled: false, readonly: true });
    expect(wrapper.classes()).toEqual([...editable, 'c-code-editor--readonly']);
    await wrapper.setProps({ readonly: false });

    // The room is the frame's own: a press on it puts the caret in.
    await wrapper.trigger('pointerdown');
    expect(document.activeElement).toBe(wrapper.find('textarea').element);
  });

  it('is readonly and disabled natively, and plain when disabled', async () => {
    const wrapper = editor({ readonly: true });

    expect(wrapper.find('textarea').attributes('readonly')).toBeDefined();
    expect((await key(wrapper, 'Enter')).defaultPrevented).toBe(false);

    await wrapper.setProps({ readonly: false, disabled: true });

    expect(wrapper.find('textarea').attributes('disabled')).toBeDefined();
    expect(wrapper.find('.c-code-editor__lines').classes()).not.toContain(
      'c-hl',
    );
  });

  it('turns off what changes code as it is typed', () => {
    const field = mount(CCodeEditor).find('textarea');

    expect(field.attributes('spellcheck')).toBe('false');
    expect(field.attributes('autocapitalize')).toBe('off');
    expect(field.attributes('autocomplete')).toBe('off');
  });

  it('puts attributes on the field, the class and style on the frame', () => {
    const wrapper = mount(CCodeEditor, {
      props: { ariaLabel: 'Pool spec', invalid: true },
      attrs: { name: 'spec', class: 'spec-editor', style: 'width: 300px' },
    });
    const field = wrapper.find('textarea');

    expect(field.attributes('name')).toBe('spec');
    expect(field.attributes('aria-label')).toBe('Pool spec');
    expect(field.attributes('aria-invalid')).toBe('true');
    expect(field.classes()).not.toContain('spec-editor');
    expect(wrapper.classes()).toContain('spec-editor');
    expect(wrapper.attributes('style')).toContain('width: 300px');
  });

  it('draws a word as it is composed, and sends it once composed', async () => {
    const wrapper = mount(CCodeEditor);
    const field = wrapper.find('textarea');

    await field.trigger('compositionstart');
    field.element.value = 'po';
    await field.trigger('input');

    expect(rows(wrapper)).toEqual(['po']);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    // No highlights to mark it with here: the field shows the word itself.
    expect(wrapper.classes()).toContain('c-code-editor--composing-text');

    field.element.value = 'pool';
    await field.trigger('compositionend');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['pool']);
    expect(wrapper.classes()).not.toContain('c-code-editor--composing-text');
  });

  it('leaves the Enter that ends a composed word to the IME', async () => {
    const wrapper = editor({ modelValue: 'pool' });
    const field = wrapper.find('textarea');

    field.element.setSelectionRange(4, 4);

    // Chrome marks it composing; Safari ends the composition first and
    // sends the key as 229.
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...init,
      });

      field.element.dispatchEvent(event);
      await nextTick();

      expect(event.defaultPrevented).toBe(false);
      expect(field.element.value).toBe('pool');
    }
  });

  it('follows a value set from outside', async () => {
    const wrapper = editor();

    await wrapper.setProps({ modelValue: 'size: 3' });

    expect(wrapper.find('textarea').element.value).toBe('size: 3');
    expect(rows(wrapper)).toEqual(['size: 3']);
  });

  it('is named, described and marked wrong by its field', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          const error = ref<string | undefined>(undefined);

          return { error };
        },
        render() {
          return h(
            CField,
            { label: 'Pool spec', hint: 'YAML.', error: this.error },
            () => h(CCodeEditor, { modelValue: SPEC }),
          );
        },
      }),
    );
    const field = wrapper.find('textarea');
    const label = wrapper.find('label');

    expect(label.attributes('for')).toBe(field.attributes('id'));
    expect(field.attributes('aria-label')).toBeUndefined();

    const described = (field.attributes('aria-describedby') ?? '').split(' ');

    expect(wrapper.find(`#${described[0]}`).text()).toBe('YAML.');
    expect(wrapper.find(`#${described[1]}`).text()).toContain('Esc');

    (wrapper.vm as unknown as { error: string }).error = 'Line 2: bad indent.';
    await nextTick();

    expect(field.attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('.c-code-editor').classes()).toContain(
      'c-code-editor--invalid',
    );
  });

  it('is checked by the rules of a form', async () => {
    const model = reactive({ spec: 'pool:\trbd' });
    const form = ref<FormExpose | null>(null);
    const wrapper = mount(
      defineComponent({
        render() {
          return h(
            CForm,
            {
              ref: form,
              model,
              rules: {
                spec: {
                  validator: (value: unknown) =>
                    String(value).includes('\t') ? 'Line 1: a tab.' : undefined,
                },
              },
            },
            () =>
              h(CField, { name: 'spec', label: 'Pool spec' }, () =>
                h(CCodeEditor, {
                  modelValue: model.spec,
                  'onUpdate:modelValue': (value: string) => {
                    model.spec = value;
                  },
                }),
              ),
          );
        },
      }),
    );

    expect(await form.value!.validate()).toBe(false);
    await flushPromises();

    expect(wrapper.text()).toContain('Line 1: a tab.');
    expect(wrapper.find('textarea').attributes('aria-invalid')).toBe('true');

    await wrapper.find('textarea').setValue('pool: rbd');

    expect(await form.value!.validate()).toBe(true);
  });

  it('is disabled and read-only with its form', () => {
    const wrapper = mount(CForm, {
      props: { model: {}, disabled: true },
      slots: { default: () => h(CCodeEditor) },
    });

    expect(wrapper.find('textarea').attributes('disabled')).toBeDefined();
  });

  it('puts the caret in the field, and selects the code', () => {
    const wrapper = mount(CCodeEditor, {
      props: { modelValue: SPEC },
      attachTo: document.body,
    });
    const exposed = wrapper.vm as unknown as {
      focus: () => void;
      select: () => void;
    };

    exposed.focus();

    expect(document.activeElement).toBe(wrapper.find('textarea').element);

    exposed.select();

    expect(wrapper.find('textarea').element.selectionEnd).toBe(SPEC.length);
  });
});
