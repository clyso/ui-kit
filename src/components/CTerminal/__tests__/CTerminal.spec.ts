import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CTerminal from '../CTerminal.vue';

// xterm.js draws on a real screen; here a stand-in keeps what is written
// and lets the test type. Hoisted: the mocks below are.
const { FakeTerminal, terms, CODES } = vi.hoisted(() => {
  // Colour and cursor codes, built from a string.
  const codes = new RegExp(
    `${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`,
    'g',
  );
  const made: Fake[] = [];

  class Fake {
    written = '';
    options: Record<string, unknown>;
    cols = 80;
    rows: number;
    textarea = document.createElement('textarea');
    buffer = {
      active: { baseY: 0, cursorY: 0, cursorX: 0, viewportY: 0, length: 0 },
    };
    private dataListeners: ((data: string) => void)[] = [];
    keyHandler?: (event: KeyboardEvent) => boolean;
    selection = '';

    constructor(options: Record<string, unknown>) {
      this.options = options;
      this.rows = options.rows as number;
      made.push(this);
    }

    open(): void {}
    loadAddon(): void {}
    attachCustomKeyEventHandler(handler: (event: KeyboardEvent) => boolean) {
      this.keyHandler = handler;
    }
    write(data: string, callback?: () => void): void {
      this.written += data;
      // The cursor's column: after the last line break.
      const last = this.written.split(/\r\n|\n/).at(-1) ?? '';

      this.buffer.active.cursorX = last.replace(CODES, '').length;
      callback?.();
    }
    onData(listener: (data: string) => void) {
      this.dataListeners.push(listener);

      return { dispose: () => undefined };
    }
    onWriteParsed() {
      return { dispose: () => undefined };
    }
    getLine() {
      return undefined;
    }
    onScroll() {
      return { dispose: () => undefined };
    }
    scrollToBottom(): void {}
    clearSelection(): void {}
    type(data: string): void {
      this.dataListeners.forEach((listener) => listener(data));
    }
    reset(): void {
      this.written = '';
    }
    clear(): void {
      this.written = '';
    }
    resize(cols: number, rows: number): void {
      this.cols = cols;
      this.rows = rows;
    }
    hasSelection(): boolean {
      return this.selection !== '';
    }
    getSelection(): string {
      return this.selection;
    }
    focus(): void {}
    dispose(): void {}
  }

  return { FakeTerminal: Fake, terms: made, CODES: codes };
});

type FakeTerminal = InstanceType<typeof FakeTerminal>;

vi.mock('@xterm/xterm', () => ({ Terminal: FakeTerminal }));
vi.mock('@xterm/addon-fit', () => ({
  FitAddon: class {
    proposeDimensions() {
      return { cols: 80, rows: 24 };
    }
  },
}));
vi.mock('@xterm/addon-web-links', () => ({ WebLinksAddon: class {} }));
vi.mock('@xterm/addon-search', () => ({
  SearchAddon: class {
    onDidChangeResults() {
      return { dispose: () => undefined };
    }
    clearDecorations(): void {}
  },
}));
vi.mock('@xterm/xterm/css/xterm.css', () => ({}));

// What the screen shows, without the colour and cursor codes.
const plain = (text: string) => text.replace(CODES, '').replace(/\r/g, '');

const last = () => terms[terms.length - 1];

// The terminal loads xterm once mounted, in the browser only: a mount is
// done when that has.
async function mountTerminal(options: Record<string, unknown> = {}) {
  const wrapper = mount(CTerminal, options as never);

  await flushPromises();

  return wrapper;
}

beforeEach(() => {
  terms.length = 0;
});

describe('CTerminal', () => {
  it('prints commands after the prompt and output as it is', async () => {
    await mountTerminal({
      props: {
        lines: [{ type: 'command', text: 'ceph -s' }, 'HEALTH_OK'],
        prompt: '#',
      },
    });

    expect(plain(last().written)).toBe('# ceph -s\nHEALTH_OK');
  });

  it('is read-only and shows no cursor unless interactive', async () => {
    await mountTerminal({ props: { lines: ['x'] } });

    expect(last().options.disableStdin).toBe(true);
    expect(last().written).toContain('\u001b[?25l');
  });

  it('shows the title bar only with a title, and names the terminal', async () => {
    const wrapper = await mountTerminal({ props: { lines: [] } });

    expect(wrapper.find('.c-terminal__head').exists()).toBe(false);
    expect(wrapper.attributes('aria-label')).toBe('Terminal');

    await wrapper.setProps({ title: 'ceph · stockholm-1' });

    expect(wrapper.get('.c-terminal__title').text()).toBe('ceph · stockholm-1');
    expect(wrapper.attributes('aria-label')).toBe('ceph · stockholm-1');
  });

  it('colours a whole line by its tone, over its own codes', async () => {
    await mountTerminal({
      props: { lines: [{ text: 'set \u001b[32mok\u001b[0m', tone: 'warn' }] },
    });

    expect(last().written).toContain('\u001b[0;33mset ok\u001b[0m');
  });

  it('prints only the lines added at the end', async () => {
    const wrapper = await mountTerminal({ props: { lines: ['one'] } });

    await wrapper.setProps({ lines: ['one', 'two'] });

    expect(plain(last().written)).toBe('one\ntwo');
  });

  it('prints all again when an earlier line changes', async () => {
    const wrapper = await mountTerminal({ props: { lines: ['10%'] } });

    await wrapper.setProps({ lines: ['20%'] });

    expect(plain(last().written)).toBe('20%');
  });

  it('runs a typed command and prints what it returns, then a prompt', async () => {
    const run = vi.fn(() => ['HEALTH_OK']);
    const wrapper = await mountTerminal({ props: { interactive: true, run } });

    last().type('ceph -s');
    last().type('\r');
    await flushPromises();

    expect(run).toHaveBeenCalledWith('ceph -s', expect.anything());
    expect(wrapper.emitted('command')).toEqual([['ceph -s']]);
    expect(plain(last().written)).toMatch(/\$ ceph -s\nHEALTH_OK\n\$ $/);
  });

  it('waits for a promise, printing what is written meanwhile', async () => {
    let finish: (value: string) => void = () => undefined;
    const wrapper = await mountTerminal({
      props: {
        interactive: true,
        run: (_command: string, context: { write(text: string): void }) => {
          context.write('working…\n');

          return new Promise<string>((resolve) => (finish = resolve));
        },
      },
    });

    last().type('ceph osd out 12\r');
    await flushPromises();

    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(plain(last().written)).toMatch(/working…\n$/);

    finish('marked out osd.12.');
    await flushPromises();

    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(plain(last().written)).toMatch(/marked out osd\.12\.\n\$ $/);
  });

  it('stops a running command on Ctrl+C and drops its late output', async () => {
    let signal: AbortSignal | undefined;
    let finish: (value: string) => void = () => undefined;
    const wrapper = await mountTerminal({
      props: {
        interactive: true,
        run: (_command: string, context: { signal: AbortSignal }) => {
          signal = context.signal;

          return new Promise<string>((resolve) => (finish = resolve));
        },
      },
    });

    last().type('ceph -w\r');
    await flushPromises();
    last().type('\u0003');
    await flushPromises();

    expect(signal?.aborted).toBe(true);
    expect(wrapper.emitted('interrupt')).toHaveLength(1);

    finish('late');
    await flushPromises();

    expect(plain(last().written)).not.toContain('late');
    expect(plain(last().written)).toMatch(/\^C\n\$ $/);
  });

  it('prints an error the handler throws, then a prompt', async () => {
    await mountTerminal({
      props: {
        interactive: true,
        run: () => Promise.reject(new Error('Error ENOENT: no such pool')),
      },
    });

    last().type('ceph osd pool get x size\r');
    await flushPromises();

    expect(plain(last().written)).toMatch(/Error ENOENT: no such pool\n\$ $/);
  });

  it('clears the screen on Ctrl+L and says so', async () => {
    const wrapper = await mountTerminal({
      props: { interactive: true, lines: ['old output'] },
    });

    last().type('\u000c');
    await nextTick();

    expect(wrapper.emitted('clear')).toHaveLength(1);
    expect(plain(last().written)).not.toContain('old output');
  });

  it('copies a selection on Ctrl+C instead of interrupting', async () => {
    const writeText = vi.fn(() => Promise.resolve());

    Object.assign(navigator, { clipboard: { writeText } });

    const wrapper = await mountTerminal({ props: { interactive: true } });

    last().selection = 'HEALTH_OK';

    const handled = last().keyHandler?.(
      new KeyboardEvent('keydown', { key: 'c', ctrlKey: true }),
    );

    expect(handled).toBe(false);
    expect(writeText).toHaveBeenCalledWith('HEALTH_OK');
    expect(wrapper.emitted('interrupt')).toBeUndefined();
  });

  it('lets Tab leave the terminal unless it completes', async () => {
    await mountTerminal({ props: { interactive: true } });

    const tab = new KeyboardEvent('keydown', { key: 'Tab' });

    expect(last().keyHandler?.(tab)).toBe(false);

    await mountTerminal({
      props: { interactive: true, complete: () => ['ceph -s'] },
    });

    expect(last().keyHandler?.(tab)).toBe(true);
  });

  it('lets Esc, then Tab, leave where Tab completes, and says so', async () => {
    const wrapper = await mountTerminal({
      props: { interactive: true, complete: () => ['ceph -s'] },
      attachTo: document.body,
    });
    const key = (name: string, shiftKey = false) =>
      last().keyHandler?.(
        new KeyboardEvent('keydown', { key: name, shiftKey }),
      );

    expect(key('Tab')).toBe(true);
    expect(key('Escape')).toBe(true);
    expect(key('Tab')).toBe(false);

    // Shift+Tab too: Shift alone does not cancel the way out.
    key('Escape');
    key('Shift', true);
    expect(key('Tab', true)).toBe(false);

    // Anything else in between, and Tab completes again.
    key('Escape');
    key('a');
    expect(key('Tab')).toBe(true);

    const hint = document.getElementById(
      last().textarea.getAttribute('aria-describedby')!,
    );

    expect(hint?.textContent).toBe('Esc, then Tab, leaves the terminal');

    await wrapper.trigger('focusin');
    expect(wrapper.find('.c-leave-hint').exists()).toBe(true);
    wrapper.unmount();
  });

  it('hands keys to a server session and prints what it sends', async () => {
    let write: (data: string) => void = () => undefined;
    const stop = vi.fn();
    const send = vi.fn();
    const wrapper = await mountTerminal({
      props: {
        connection: {
          send,
          subscribe: (writer: (data: string) => void) => {
            write = writer;

            return stop;
          },
        },
      },
    });

    write('root@mon-1:~# ');
    last().type('l');

    expect(last().written).toContain('root@mon-1:~# ');
    expect(send).toHaveBeenCalledWith('l');

    wrapper.unmount();

    expect(stop).toHaveBeenCalledOnce();
  });

  it('names the field the user types in', async () => {
    await mountTerminal({
      props: { interactive: true, inputLabel: 'Ceph command' },
    });

    expect(last().textarea.getAttribute('aria-label')).toBe('Ceph command');
  });

  it('has no tools unless asked for', async () => {
    const wrapper = await mountTerminal({ props: { lines: ['x'] } });

    expect(wrapper.find('.c-terminal__head').exists()).toBe(false);
  });

  it('draws a bar for the tools asked for, even without a title', async () => {
    const wrapper = await mountTerminal({
      props: { lines: ['x'], searchable: true, copyable: true },
    });
    const names = wrapper
      .findAll('.c-terminal__tools button')
      .map((button) => button.attributes('aria-label'));

    expect(wrapper.find('.c-terminal__dots').exists()).toBe(false);
    expect(names).toEqual(['Search the output', 'Copy the output']);
  });

  it('opens the search from its button, in the labels given', async () => {
    const wrapper = await mountTerminal({
      props: {
        lines: ['x'],
        searchable: true,
        labels: { search: 'Find in the output' },
      },
      global: { stubs: { transition: false } },
    });

    await wrapper.get('.c-terminal__tools button').trigger('click');

    expect(wrapper.find('.c-terminal__search input').exists()).toBe(true);
    expect(
      wrapper.get('.c-terminal__tools button').attributes('aria-label'),
    ).toBe('Find in the output');
  });

  it('clears the screen from the Clear button', async () => {
    const wrapper = await mountTerminal({
      props: { lines: ['old output'], clearable: true },
    });

    await wrapper.get('.c-terminal__tools button').trigger('click');

    expect(wrapper.emitted('clear')).toHaveLength(1);
    expect(plain(last().written)).not.toContain('old output');
  });

  it('saves the output under the name given', async () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    Object.assign(URL, {
      createObjectURL: vi.fn(() => 'blob:x'),
      revokeObjectURL: vi.fn(),
    });

    const wrapper = await mountTerminal({
      props: { lines: ['x'], downloadable: 'osd-tree.txt' },
    });

    await wrapper.get('.c-terminal__tools button').trigger('click');

    expect(click).toHaveBeenCalledOnce();
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe(
      'osd-tree.txt',
    );
    click.mockRestore();
  });

  it('takes its words from the locale', async () => {
    const locale = extendLocale(en, {
      terminal: {
        label: 'Shell',
        inputLabel: 'Shell input',
        search: 'Find in the output',
      },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale }, () =>
        h(CTerminal, { lines: ['x'], searchable: true }),
      ),
    );

    await flushPromises();

    expect(wrapper.get('.c-terminal').attributes('aria-label')).toBe('Shell');
    expect(last().textarea.getAttribute('aria-label')).toBe('Shell input');
    expect(
      wrapper.get('.c-terminal__tools button').attributes('aria-label'),
    ).toBe('Find in the output');
  });
});
