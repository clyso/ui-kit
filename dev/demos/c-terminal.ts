import { CTerminal } from '../../src';
import { runCeph } from './terminal-data';
import TerminalRun from './live/TerminalRun.vue';
import terminalRunSource from './live/TerminalRun.vue?raw';
import TerminalScene from './live/TerminalScene.vue';
import TerminalServer from './live/TerminalServer.vue';
import terminalServerSource from './live/TerminalServer.vue?raw';
import TerminalShell from './live/TerminalShell.vue';
import terminalShellSource from './live/TerminalShell.vue?raw';
import type { ComponentDemo } from '../types';

const SESSION = [
  { type: 'command', text: 'ceph osd pool ls detail | grep photos' },
  "pool 7 'photos-frankfurt' replicated size 3 min_size 2 pg_num 256",
  { type: 'command', text: 'ceph osd pool set photos-frankfurt pg_num 512' },
  { text: 'set pool 7 pg_num to 512', tone: 'ok' },
  {
    text: 'HEALTH_WARN: 12 pgs backfilling; it may take some minutes',
    tone: 'warn',
  },
];

const STATUS = [
  { type: 'command', text: 'ceph -s' },
  '  cluster:',
  '    id:     5c1f3e2a-8d47-4b8e-9a51-0f6d2c7e9b13',
  '    health: \u001b[33mHEALTH_WARN\u001b[0m',
  '            1 nearfull osd(s)',
  '',
  '  services:',
  '    mon: 3 daemons, quorum stockholm-a,stockholm-b,stockholm-c (age 4d)',
  '    osd: 36 osds: \u001b[32m36 up\u001b[0m (since 4d), \u001b[32m36 in\u001b[0m (since 9w)',
];

export const cTerminalDemo: ComponentDemo = {
  name: 'CTerminal',
  summary:
    'A terminal shows command-line output on the page, and can also let the user type commands. Use it in one of three ways. To show output, pass the commands and what they printed in `lines`; ANSI colours and progress bars look as they do in a real terminal, and lines you add at the end appear as they arrive. To let the user type commands, set `interactive` and pass a `run` handler that returns each command’s output (or a promise of it); the usual shell keys work, such as ↑ and ↓ for history, Ctrl+C, Ctrl+L, and Tab for completion through `complete`. To open a real shell on a server, pass a `connection`: a WebSocket wrapped in `send` and `subscribe`. The terminal grows with its output up to `maxRows` lines, or keeps a fixed height of `rows` lines. The bar’s tools are switched on one by one: `searchable`, `copyable`, `downloadable` and `clearable`. For a code snippet to copy, use `CCodeBlock`; for structured logs, use `CLogViewer`.',
  component: CTerminal,
  scene: TerminalScene,
  playgroundStyle: 'width: min(640px, 100%)',
  playgroundProps: {
    lines: SESSION,
    title: 'ceph · stockholm-1',
    interactive: true,
    run: runCeph,
  },
  playgroundNames: { lines: 'session', run: 'run' },
  playgroundScript: `import { CTerminal, type TerminalRunContext } from '@clyso/ui-kit';

const session = [/* the output so far */];

// Each command typed: call the API or the CLI and return what it printed.
async function run(command: string, { signal, write }: TerminalRunContext) {
  const response = await fetch('/api/ceph', {
    method: 'POST',
    body: command,
    signal,
  });

  return response.text();
}`,
  examples: [
    {
      title: 'A console to type in',
      description:
        'Set `interactive` and pass a `run` handler. Whatever the handler returns is printed, and then the prompt comes back. Type `help` to see the commands. A long command can print output while it runs through `context.write`, and Ctrl+C aborts `context.signal` (try `ceph -w`). Tab completes commands through `complete`, so the user leaves the terminal with [[esc]] and then [[tab]]; this hint is shown in the corner while the terminal has the keyboard focus. ↑ and ↓ go through the history, Ctrl+R searches back through it, and Ctrl+L or the `clear` command clears the screen. Keys typed while a command runs wait for the next prompt. The `lines` are shown before the first prompt. Here the bar has three tools: `searchable` (also opened with Ctrl+F), `copyable` and `clearable`.',
      items: [],
      live: { component: TerminalShell, source: terminalShellSource },
    },
    {
      title: 'A job’s output, as it arrives',
      description:
        'Add lines to `lines` as they arrive. The terminal stays on the newest line unless the user scrolls up. It grows with the output up to `maxRows` lines and then scrolls. When the user has scrolled up, the Latest button brings back the newest line. `downloadable` adds a button that saves the output to a file with the given name.',
      items: [],
      live: { component: TerminalRun, source: terminalRunSource },
    },
    {
      title: 'A shell on a server',
      description:
        'With a `connection`, every key goes to the server, and the terminal prints everything the server sends back, including its prompt and the echo of the keys. Because of this, full-screen programs work too. Wrap a WebSocket in `send` and `subscribe`, and use `resize` to tell the server the screen’s size. `rows` keeps the height fixed. Tab goes to the shell, so the user leaves the terminal with [[esc]] and then [[tab]].',
      items: [],
      live: { component: TerminalServer, source: terminalServerSource },
    },
    {
      title: 'Output only',
      description:
        'Without `interactive`, the terminal only shows `lines`. ANSI colours are shown in the kit’s colours, and a line’s `tone` colours the whole line. Without a `title` and without tools, there is no bar.',
      alignTop: true,
      items: [
        {
          props: { lines: STATUS },
          context: { style: 'width: 560px; max-width: 100%' },
        },
      ],
    },
  ],
};
