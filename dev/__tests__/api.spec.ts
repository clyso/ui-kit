import { describe, expect, it } from 'vitest';
import { API, controlKind, type PropMeta } from '../api';

function prop(component: string, name: string): PropMeta {
  const found = API[component].props.find((each) => each.name === name);

  if (!found) {
    throw new Error(`${component}.${name} not in api.json`);
  }

  return found;
}

describe('playground props panel', () => {
  it.each([
    ['CForm', 'validateOn', ['submit', 'blur', 'change']],
    ['CTreeSelect', 'checkStrategy', ['parent', 'child', 'all']],
    ['CPopover', 'trigger', ['click', 'hover', 'focus', 'manual']],
    ['CLogViewer', 'filter', ['debug', 'info', 'warn', 'error', 'all']],
    [
      'CDateTimePicker',
      'type',
      ['date', 'time', 'datetime', 'daterange', 'datetimerange'],
    ],
  ])('offers the values of %s.%s, a named union, in a select', (c, p, v) => {
    expect(prop(c, p).values).toEqual(v);
    expect(controlKind(prop(c, p))).toBe('select');
  });

  it.each([
    ['CForm', 'model'],
    ['CForm', 'rules'],
    ['CForm', 'labels'],
    ['CThemePicker', 'labels'],
    ['CLedgerEntry', 'record'],
    ['CKeyValueInput', 'keyPattern'],
    ['CBarChart', 'format'],
  ])('offers no text field for %s.%s, an object or a function', (c, p) => {
    expect(controlKind(prop(c, p))).toBe('none');
  });

  it('offers null beside true and false for a boolean | null', () => {
    expect(controlKind(prop('CBooleanIndicator', 'value'))).toBe('tristate');
  });

  it('keeps left out a state of its own for a boolean left out on purpose', () => {
    expect(controlKind(prop('CCodeEditor', 'indentWithTabs'))).toBe('unset');
  });

  it('keeps a plain boolean a switch and a string a text field', () => {
    expect(controlKind(prop('CForm', 'disabled'))).toBe('switch');
    expect(controlKind(prop('CButton', 'to'))).toBe('text');
  });
});
