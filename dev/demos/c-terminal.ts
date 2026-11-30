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
    'A terminal on the page, in three ways. To show output: pass `lines` (commands and what they printed, ANSI colours and progress bars as a CLI prints them); add lines at the end as they arrive. To let the user type commands: `interactive` and a `run` handler that returns each command’s output (or a promise of it); the terminal has a shell’s keys — history on ↑ ↓, Ctrl+C, Ctrl+L, Tab through `complete`. To open a real shell on a server: `connection` (a WebSocket wrapped in `send` and `subscribe`). It grows with its output up to `maxRows`, or keeps `rows`. Tools in the bar, each on its own: `searchable`, `copyable`, `downloadable`, `clearable`. For a snippet to copy, `CCodeBlock`; for structured logs, `CLogViewer`.',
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
        '`interactive` with a `run` handler: whatever it returns is printed, then the prompt comes back. Type `help`. A long command prints as it goes through `context.write`; Ctrl+C aborts `context.signal` (try `ceph -w`). Tab completes through `complete`, so [[esc]] then [[tab]] leaves the terminal (shown in its corner while the keyboard is in); ↑ and ↓ go through history, Ctrl+L or `clear` clears; Ctrl+R searches back through history. Keys typed while a command runs wait for the next prompt. `lines` is shown before the first prompt. The bar’s tools are switched on one by one: `searchable` (and Ctrl+F), `copyable`, `clearable`.',
      items: [],
      live: { component: TerminalShell, source: terminalShellSource },
    },
    {
      title: 'A job’s output, as it arrives',
      description:
        'Add lines to `lines` as they come; the terminal stays on the newest unless the user scrolls up. It grows with the output up to `maxRows`, then scrolls; scrolled up, Latest brings the newest back. `downloadable` saves the output under the name given.',
      items: [],
      live: { component: TerminalRun, source: terminalRunSource },
    },
    {
      title: 'A shell on a server',
      description:
        '`connection` hands every key to the server and prints all it sends back — its prompt and the echo of the keys too — so full-screen programs work. Wrap a WebSocket in `send` and `subscribe`; `resize` tells the server the screen’s size. `rows` keeps the height fixed. Tab goes to the shell: [[esc]] then [[tab]] leaves the terminal.',
      items: [],
      live: { component: TerminalServer, source: terminalServerSource },
    },
    {
      title: 'Output only',
      description:
        'Without `interactive` the terminal only shows `lines`: ANSI colours shown in the kit’s colours, a whole line coloured by `tone`. Without a `title` there is no bar.',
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
