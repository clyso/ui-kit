import type {
  TerminalConnection,
  TerminalLine,
  TerminalRunContext,
} from '../../src';

// A pretend Ceph CLI for the terminal's demos: any command gets an answer,
// none of it real.

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('interrupted'));
    });
  });

const STATUS = [
  '  cluster:',
  '    id:     5c1f3e2a-8d47-4b8e-9a51-0f6d2c7e9b13',
  '    health: \u001b[33mHEALTH_WARN\u001b[0m',
  '            1 nearfull osd(s)',
  '',
  '  services:',
  '    mon: 3 daemons, quorum stockholm-a,stockholm-b,stockholm-c (age 4d)',
  '    osd: 36 osds: \u001b[32m36 up\u001b[0m (since 4d), \u001b[32m36 in\u001b[0m (since 9w)',
  '',
  '  data:',
  '    pools:   7 pools, 1312 pgs',
  '    usage:   847 TiB used, 475 TiB / 1.3 PiB avail',
];

const TREE = [
  'ID  CLASS  WEIGHT    TYPE NAME            STATUS',
  '-1         1322.00   root default',
  '-3          440.66       host fra-01',
  ' 0    hdd    36.72           osd.0          \u001b[32mup\u001b[0m',
  ' 1    hdd    36.72           osd.1          \u001b[32mup\u001b[0m',
  '12    hdd    36.72           osd.12         \u001b[31mdown\u001b[0m',
];

const HELP = [
  'Try:',
  '  ceph -s                 cluster status',
  '  ceph osd tree           the OSDs by host',
  '  ceph osd pool ls        the pools',
  '  ceph -w                 watch the cluster (Ctrl+C to stop)',
  '  ceph osd out <id>       take an OSD out',
  '  clear                   clear the screen (or Ctrl+L)',
  'Tab completes, ↑ and ↓ go through what you ran.',
];

/** The commands Tab completes. */
export const CEPH_COMMANDS = [
  'ceph -s',
  'ceph -w',
  'ceph df',
  'ceph health detail',
  'ceph osd tree',
  'ceph osd pool ls',
  'ceph osd out',
  'help',
  'clear',
];

export function completeCeph(input: string): string[] {
  return CEPH_COMMANDS.filter((command) => command.startsWith(input));
}

/** Answers any command, as a cluster's CLI would. */
export async function runCeph(
  command: string,
  { signal, write }: TerminalRunContext,
): Promise<string | (string | TerminalLine)[]> {
  const [name, ...args] = command.split(/\s+/);

  if (name === 'help') {
    return HELP;
  }

  if (name !== 'ceph') {
    return [{ text: `${name}: command not found`, tone: 'error' }];
  }

  const rest = args.join(' ');

  await wait(250, signal);

  if (rest === '-s' || rest === 'status') {
    return STATUS;
  }

  if (rest === 'osd tree') {
    return TREE;
  }

  if (rest === 'osd pool ls') {
    return ['.mgr', 'photos-frankfurt', 'backups-stockholm', 'rbd-ssd'];
  }

  if (rest === 'df') {
    return [
      '--- RAW STORAGE ---',
      'CLASS     SIZE    AVAIL     USED  RAW USED  %RAW USED',
      'hdd    1.3 PiB  475 TiB  847 TiB   847 TiB      64.07',
    ];
  }

  if (rest === 'health detail') {
    return [
      { text: 'HEALTH_WARN 1 nearfull osd(s)', tone: 'warn' },
      '[WRN] OSD_NEARFULL: 1 nearfull osd(s)',
      '    osd.7 is near full at 86%',
    ];
  }

  const out = rest.match(/^osd out (\d+)$/);

  if (out) {
    write('\u001b[2mmarking out…\u001b[0m\n');
    await wait(900, signal);

    return [{ text: `marked out osd.${out[1]}.`, tone: 'ok' }];
  }

  // Runs until Ctrl+C, a line every second.
  if (rest === '-w') {
    for (let tick = 0; ; tick += 1) {
      write(
        `2026-11-24T14:${String(tick % 60).padStart(2, '0')}:00 mon.stockholm-a [INF] pgmap: 1312 pgs: 1312 active+clean; 847 TiB data\n`,
      );
      await wait(1000, signal);
    }
  }

  return [
    {
      text: `Error EINVAL: unrecognized command "${rest}". Type help.`,
      tone: 'error',
    },
  ];
}

/**
 * A pretend shell on a server, for the `connection` demo: it echoes the
 * keys, as a real one does, and answers a line on Enter.
 */
export function fakeShell(): TerminalConnection {
  let line = '';
  let write: (data: string) => void = () => undefined;
  const PROMPT =
    '\u001b[32mroot@mon-stockholm-a\u001b[0m:\u001b[34m~\u001b[0m# ';

  return {
    send(data) {
      for (const char of data) {
        if (char === '\r') {
          const command = line.trim();

          line = '';
          write('\r\n');

          if (command === 'uptime') {
            write(
              ' 14:20:11 up 41 days,  3:02,  1 user,  load average: 0.41, 0.38, 0.35\r\n',
            );
          } else if (command) {
            write(`${command.split(' ')[0]}: answered by the server\r\n`);
          }

          write(PROMPT);
        } else if (char === '\u007f') {
          if (line) {
            line = line.slice(0, -1);
            write('\b \b');
          }
        } else if (char === '\u0003') {
          line = '';
          write(`^C\r\n${PROMPT}`);
        } else if (char >= ' ') {
          line += char;
          write(char);
        }
      }
    },
    subscribe(writer) {
      write = writer;
      write(`Welcome to Ubuntu 24.04 LTS · ceph 19.2.1\r\n${PROMPT}`);

      return () => {
        write = () => undefined;
      };
    },
  };
}
