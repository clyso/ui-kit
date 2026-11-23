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
    expect(playground('CInput', {})).toBe('<CInput v-model="value" />');
  });

  it('names a yes-or-no model `checked`', () => {
    expect(playground('CSwitch', { modelValue: true })).toBe(
      '<CSwitch v-model="checked" />',
    );
  });

  it('binds another two-way prop with v-model:<name> once it is set', () => {
    expect(playground('CSteps', { current: 2 })).toContain(
      'v-model:current="current"',
    );
    expect(playground('CAnchor', { active: 'pg-overview' })).toContain(
      'v-model:active="active"',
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
      '<CThemePicker v-model="value" />',
    );
  });

  it('writes null as a value, not as text', () => {
    expect(playground('CBooleanIndicator', { value: null })).toBe(
      '<CBooleanIndicator :value="null" />',
    );
  });
});
