import { describe, expect, it } from 'vitest';
import { API, defaultState } from '../api';
import { buildSnippet } from '../snippet';

function playground(
  name: string,
  state: Record<string, unknown>,
  names?: Record<string, string>,
): string {
  const api = API[name];

  return buildSnippet({
    name,
    props: api.props,
    state: { ...defaultState(name), ...state },
    names,
    models: api.events
      .map((event) => event.name.match(/^update:(\w+)$/)?.[1])
      .filter((prop): prop is string => prop !== undefined),
  });
}

describe('playground code', () => {
  it('binds the model with v-model, never as a fixed value', () => {
    const code = playground('CSegmented', { modelValue: '24h' });

    expect(code).toContain('v-model="value"');
    expect(code).not.toMatch(/modelValue/);
  });

  it('binds the model even while it is empty', () => {
    expect(playground('CInput', {})).toBe(
      [
        '<script setup lang="ts">',
        "  import { ref } from 'vue';",
        '',
        `  const value = ref('');`,
        '</script>',
        '',
        '<template>',
        '  <CInput v-model="value" />',
        '</template>',
      ].join('\n'),
    );
  });

  it('declares nothing twice that the demo’s own script declares', () => {
    const code = buildSnippet({
      name: 'CSwitch',
      props: API.CSwitch.props,
      state: { ...defaultState('CSwitch'), modelValue: true },
      models: ['modelValue'],
      script: "import { ref } from 'vue';\n\nconst checked = ref(false);",
    });

    expect(code.match(/import \{ ref \}/g)).toHaveLength(1);
    expect(code.match(/const checked/g)).toHaveLength(1);
    expect(code).toContain('v-model="checked"');
  });

  it('names a yes-or-no model `checked`', () => {
    expect(playground('CSwitch', { modelValue: true })).toBe(
      [
        '<script setup lang="ts">',
        "  import { ref } from 'vue';",
        '',
        `  const checked = ref(true);`,
        '</script>',
        '',
        '<template>',
        '  <CSwitch v-model="checked" />',
        '</template>',
      ].join('\n'),
    );
  });

  it('binds another two-way prop with v-model:<name> once it is set', () => {
    expect(playground('CPagination', { page: 2 })).toContain(
      'v-model:page="page"',
    );
    expect(playground('CLogViewer', { filter: 'error' })).toContain(
      'v-model:filter="filter"',
    );
    expect(playground('CModal', {})).not.toContain('v-model:show');
  });

  it('binds to the name the demo gives the data', () => {
    expect(
      playground(
        'CColumnPicker',
        { columns: [{ key: 'a' }] },
        {
          columns: 'columns',
        },
      ),
    ).toContain('v-model:columns="columns"');
  });

  it('leaves a picker that sets the page unbound, as the card does', () => {
    expect(playground('CThemePicker', {})).toBe('<CThemePicker />');
    expect(playground('CThemePicker', { modelValue: 'dark' })).toBe(
      [
        '<script setup lang="ts">',
        "  import { ref } from 'vue';",
        '',
        `  const value = ref('dark');`,
        '</script>',
        '',
        '<template>',
        '  <CThemePicker v-model="value" />',
        '</template>',
      ].join('\n'),
    );
  });

  it('writes a prop of two words as the demos do, hyphenated', () => {
    const code = playground(
      'CTree',
      { virtualScroll: true, expandedKeys: ['a'] },
      { data: 'buckets' },
    );

    expect(code).toContain('  virtual-scroll\n');
    expect(code).toContain('v-model:expanded-keys="expandedKeys"');
    expect(code).toContain('const expandedKeys = ref');
    expect(
      playground(
        'CDataTable',
        { rowKey: 'id', rowContextMenu: 'set' },
        { rowContextMenu: 'menuOf' },
      ),
    ).toContain('row-key="id"\n  :row-context-menu="menuOf"');
  });

  it('writes null as a value, not as text', () => {
    expect(playground('CBooleanIndicator', { value: null })).toBe(
      '<CBooleanIndicator :value="null" />',
    );
  });

  it('says the value a model holds, so the code matches the preview', () => {
    expect(playground('CTabs', { modelValue: 'pools' })).toContain(
      "const value = ref('pools');",
    );
    expect(playground('CPagination', { page: 2 })).toContain(
      'const page = ref(2);',
    );
  });
});
