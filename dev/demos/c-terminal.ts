import { CTerminal } from '../../src';
import TerminalRun from './live/TerminalRun.vue';
import terminalRunSource from './live/TerminalRun.vue?raw';
import type { ComponentDemo } from '../types';

const SESSION = [
  { kind: 'command', text: 'ceph osd pool ls detail | grep photos' },
  "pool 7 'photos-frankfurt' replicated size 3 min_size 2 pg_num 256",
  { kind: 'command', text: 'ceph osd pool set photos-frankfurt pg_num 512' },
  { text: 'set pool 7 pg_num to 512', tone: 'ok' },
  {
    text: 'HEALTH_WARN: 12 pgs backfilling; it may take some minutes',
    tone: 'warn',
  },
];

const STATUS = [
  { kind: 'command', text: 'ceph -s' },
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
    'A shell session to read: the commands typed at the prompt and what they printed. In a tutorial, in a "what just happened" panel, under a job that runs a CLI. It wears the code block’s colours, warm paper on light and the console’s deep ground on dark; ANSI colour codes in the output are drawn in the design system’s. It shows output, it does not take input.',
  component: CTerminal,
  playgroundStyle: 'width: min(640px, 100%)',
  playgroundProps: {
    lines: SESSION,
    title: 'ceph · stockholm-1',
    cursor: true,
  },
  playgroundNames: { lines: 'session' },
  examples: [
    {
      title: 'A job’s output, as it arrives',
      description:
        'Add lines as they come; the body stays on the newest until the operator scrolls up to read, and `maxHeight` keeps it in its place on the page. `cursor` draws an empty prompt once the job is done.',
      items: [],
      live: { component: TerminalRun, source: terminalRunSource },
    },
    {
      title: 'ANSI colours and long lines',
      description:
        'Output as a CLI prints it: green reads as success, yellow a warning, red an error, cyan and blue a name, grey a quiet note. Long lines break; `:wrap="false"` scrolls them sideways. Without a `title` there is no bar.',
      alignTop: true,
      items: [
        {
          props: { lines: STATUS, wrap: false },
          context: { style: 'width: 480px' },
        },
      ],
    },
  ],
};
