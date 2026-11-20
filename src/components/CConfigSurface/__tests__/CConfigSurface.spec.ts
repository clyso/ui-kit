import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CAlert from '../../CAlert/CAlert.vue';
import CCollapseTransition from '../../CCollapseTransition/CCollapseTransition.vue';
import CConfigSurface from '../CConfigSurface.vue';

const APPLIED = 'mode: async\ninterval: 60s\nretries: 5\n';
const CHANGED = 'mode: async\ninterval: 15s\nretries: 5\n';
const DRIFT = [{ key: 'spec.interval', git: '60s', live: '30s' }];

describe('CConfigSurface', () => {
  it('shows no apply bar while nothing changed', () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: APPLIED, applied: APPLIED },
    });

    expect(wrapper.find('.c-config__apply').exists()).toBe(false);
  });

  it('sums a change up as the key, from and to', () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: CHANGED, applied: APPLIED },
    });
    const summary = wrapper.get('.c-config__summary');

    expect(summary.text()).toContain('1 change pending');
    expect(summary.get('code').text()).toBe('interval 60s → 15s');
  });

  it('pairs changes on adjacent lines, each key once', () => {
    const wrapper = mount(CConfigSurface, {
      props: {
        yaml: 'interval: 15s\nbatch: 1GiB\n',
        applied: 'interval: 60s\nbatch: 512MiB\n',
      },
    });
    const summary = wrapper.get('.c-config__summary');

    expect(summary.text()).toContain('2 changes pending');
    expect(summary.findAll('code').map((code) => code.text())).toEqual([
      'interval 60s → 15s',
      'batch 512MiB → 1GiB',
    ]);
  });

  it('names nested keys and list items by their path', () => {
    const wrapper = mount(CConfigSurface, {
      props: {
        yaml: 'a:\n  x: 2\nb:\n  x: 1\nlist:\n  - a\n  - c\n',
        applied: 'a:\n  x: 1\nb:\n  x: 1\nlist:\n  - a\n  - b\n',
      },
    });
    const summary = wrapper.get('.c-config__summary');

    expect(summary.text()).toContain('2 changes pending');
    expect(summary.findAll('code').map((code) => code.text())).toEqual([
      'a.x 1 → 2',
      'list[1] b → c',
    ]);
  });

  it('counts an added and a removed key', () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: 'a: 1\nc: 3\n', applied: 'a: 1\nb: 2\n' },
    });

    expect(
      wrapper
        .get('.c-config__summary')
        .findAll('code')
        .map((code) => code.text()),
    ).toEqual(['c + 3', 'b − 2']);
  });

  function changesBetween(applied: string, yaml: string): string[] {
    return mount(CConfigSurface, { props: { yaml, applied } })
      .get('.c-config__summary')
      .findAll('code')
      .map((code) => code.text());
  }

  it('reads a list at the indent of its key, as kubectl writes it', () => {
    expect(changesBetween('a:\n- x\n- y\n', 'a:\n- x\n- z\n')).toEqual([
      'a[1] y → z',
    ]);
    expect(
      changesBetween(
        'spec:\n  targets:\n  - x\n',
        'spec:\n  targets:\n  - w\n',
      ),
    ).toEqual(['spec.targets[0] x → w']);
    expect(
      changesBetween('a:\n- 1\nb:\n- 2\n', 'a:\n- 1\n- 9\nb:\n- 2\n'),
    ).toEqual(['a[1] + 9']);
  });

  it('takes a block as one value, comments and blank lines included', () => {
    const before = 'run: |\n  #!/bin/sh\n  echo "a: b"\n\n  - x\nnext: 1\n';

    const [change] = changesBetween(before, before.replace('/sh', '/bash'));

    expect(change.startsWith('run |')).toBe(true);
    expect(change).toBe('run | … → | …');
    expect(changesBetween(before, before.replace('/sh', '/bash'))).toHaveLength(
      1,
    );
    expect(
      changesBetween(before, before.replace('\n\n  - x', '\n  - x')),
    ).toHaveLength(1);
    expect(
      changesBetween(before, before.replace('next: 1', 'next: 2')),
    ).toEqual(['next 1 → 2']);
  });

  it('counts a key added with no value', () => {
    expect(changesBetween('a: 1\n', 'a: 1\nb:\n')).toEqual(['b +']);
  });

  it('keeps a quoted item with a colon as a value', () => {
    expect(changesBetween('l:\n  - "a: b"\n', 'l:\n  - "a: c"\n')).toEqual([
      'l[0] "a: b" → "a: c"',
    ]);
  });

  it('reads quoted keys, block items and documents', () => {
    expect(
      changesBetween('spec:\n  "a key": 1\n', 'spec:\n  "a key": 2\n'),
    ).toEqual(['spec."a key" 1 → 2']);
    expect(
      changesBetween(
        'args:\n- |\n  set -e\n  echo "url: a"\n',
        'args:\n- |\n  set -e\n  echo "url: b"\n',
      ),
    ).toEqual(['args[0] | … → | …']);
    expect(changesBetween('a: 1\n---\na: 2\n', 'a: 3\n---\na: 2\n')).toEqual([
      'a 1 → 3',
    ]);
    expect(changesBetween('a: 1\n---\na: 2\n', 'a: 1\n---\na: 4\n')).toEqual([
      '[doc 1].a 2 → 4',
    ]);
  });

  it('cuts a long value, the whole of it in the title', () => {
    const long = 'x'.repeat(100);
    const wrapper = mount(CConfigSurface, {
      props: { yaml: `a: ${long}\n`, applied: 'a: 1\n' },
    });
    const code = wrapper.get('.c-config__change');

    expect(code.text()).toBe(`a 1 → ${'x'.repeat(39)}…`);
    expect(code.attributes('title')).toBe(`a 1 → ${long}`);
  });

  it('makes the form read-only while Apply runs', () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: 'a: 1\n', applied: 'a: 1\n', loading: true },
      slots: {
        form: `<template #form="{ readonly }"><i>{{ readonly }}</i></template>`,
      },
    });

    expect(wrapper.get('i').text()).toBe('true');
  });

  it('offers Apply for an edit the summary cannot name', () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: 'a: 1\n', applied: 'a:  1\n' },
    });

    expect(wrapper.find('.c-config__apply').exists()).toBe(true);
    expect(wrapper.text()).toContain('1 change pending');
  });

  it('emits apply with the YAML', async () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: CHANGED, applied: APPLIED },
    });
    const apply = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Apply');

    await apply?.trigger('click');

    expect(wrapper.emitted('apply')?.[0]).toEqual([CHANGED]);
  });

  it('opens the diff from the apply bar', async () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: CHANGED, applied: APPLIED },
    });
    const show = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Show diff');

    await show?.trigger('click');

    expect(wrapper.emitted('update:view')?.[0]).toEqual(['diff']);
  });

  it('passes readonly to the form while there is drift, and holds Apply', () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: CHANGED, applied: APPLIED, drift: DRIFT },
      slots: {
        form: `<template #form="{ readonly }"><i>{{ readonly }}</i></template>`,
      },
    });
    const apply = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Apply');

    expect(wrapper.get('i').text()).toBe('true');
    expect(apply?.attributes('disabled')).toBeDefined();
    expect(wrapper.text()).toContain('1 key has drifted from Git');
    expect(wrapper.get('tbody th').text()).toBe('spec.interval');
  });

  it('emits adopt and reconcile', async () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: APPLIED, applied: APPLIED, drift: DRIFT },
    });
    const buttons = wrapper.findAll('.c-config__drift button');

    await buttons.find((b) => b.text().startsWith('Adopt'))?.trigger('click');
    await buttons
      .find((b) => b.text().startsWith('Reconcile'))
      ?.trigger('click');

    expect(wrapper.emitted('adopt')).toHaveLength(1);
    expect(wrapper.emitted('reconcile')).toHaveLength(1);
  });

  it('shows the YAML in its view, and takes translated words', () => {
    const wrapper = mount(CConfigSurface, {
      props: {
        yaml: CHANGED,
        applied: APPLIED,
        view: 'yaml',
        labels: { apply: 'Anwenden', pending: (n: number) => `${n} offen` },
      },
    });

    expect(wrapper.get('pre').text()).toContain('interval: 15s');
    expect(wrapper.text()).toContain('1 offen');
    expect(wrapper.text()).toContain('Anwenden');
  });

  it('slides the apply bar in and out, not a jump', async () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: APPLIED, applied: APPLIED },
    });
    // The last one: the alert has its own inside.
    const collapse = () =>
      wrapper.findAllComponents(CCollapseTransition).at(-1);

    expect(collapse()?.props('show')).toBe(false);

    await wrapper.setProps({ yaml: CHANGED });

    expect(collapse()?.props('show')).toBe(true);
    expect(collapse()?.find('.c-config__apply').exists()).toBe(true);
  });

  it('folds the drift alert away whole once the drift is gone', async () => {
    const wrapper = mount(CConfigSurface, {
      props: { yaml: APPLIED, applied: APPLIED, drift: DRIFT },
    });

    expect(wrapper.getComponent(CAlert).props('show')).toBe(true);

    await wrapper.setProps({ drift: [] });

    const alert = wrapper.getComponent(CAlert);

    expect(alert.props('show')).toBe(false);
    expect(alert.props('title')).toBe('1 key has drifted from Git');
  });
});
