// The built package on a server, as an app gets it: installed in its
// node_modules and loaded through Vite's server rendering with
// `ssr.noExternal`, the setting the README asks for (each component imports
// its own CSS, which Node alone cannot load). Every component that renders
// without props must render to a string; the terminal and the code block,
// the two with heavy libraries, render too. Run after `yarn build`.
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const app = mkdtempSync(join(tmpdir(), 'ui-kit-ssr-'));

// An app with the kit installed: the package as npm publishes it, unpacked
// into node_modules (a link to this folder would be taken for source and
// hide what an app meets), and beside it what the kit depends on.
const kitDir = join(app, 'node_modules/@clyso/ui-kit');
const tarball = execFileSync(
  'npm',
  ['pack', '--ignore-scripts', '--silent', '--pack-destination', app],
  { cwd: root, encoding: 'utf8' },
).trim();

mkdirSync(kitDir, { recursive: true });
execFileSync('tar', [
  '-xzf',
  join(app, tarball),
  '-C',
  kitDir,
  '--strip-components=1',
]);

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

for (const name of [...Object.keys(pkg.dependencies ?? {}), 'vue']) {
  mkdirSync(dirname(join(app, 'node_modules', name)), { recursive: true });
  symlinkSync(
    join(root, 'node_modules', name),
    join(app, 'node_modules', name),
    'dir',
  );
}
writeFileSync(
  join(app, 'render.js'),
  `import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import * as kit from '@clyso/ui-kit';

export async function render() {
  // Components rendered without their required props warn: not checked.
  console.warn = () => {};
  const rendered = [];

  for (const [name, component] of Object.entries(kit)) {
    if (!/^C[A-Z]/.test(name) || typeof component !== 'object') continue;

    try {
      await renderToString(createSSRApp({ render: () => h(component, null, { default: () => 'x' }) }));
      rendered.push(name);
    } catch {
      // A required prop left out: not what is checked here.
    }
  }

  const heavy = await renderToString(
    createSSRApp({
      render: () => [
        h(kit.CTerminal, { lines: ['ceph -s'] }),
        h(kit.CCodeBlock, { code: 'size: 3', language: 'yaml' }),
      ],
    }),
  );

  // What opens over the page, rendered open: drawn on the server, opened
  // in the browser, with nothing left running that needs a page.
  await renderToString(
    createSSRApp({
      render: () => [
        h(kit.CModal, { show: true, title: 'x' }),
        h(kit.CDrawer, { show: true, title: 'x' }),
        h(kit.CCommandPalette, { show: true, options: [] }),
      ],
    }),
  );

  return { rendered, heavy };
}
`,
);

const server = await createServer({
  root: app,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  ssr: { noExternal: ['@clyso/ui-kit'] },
});

let failed = false;

// A promise a component leaves failing on the server (it reached for the
// page after an await) would take an app's server down.
process.on('unhandledRejection', (error) => {
  failed = true;
  process.stderr.write(`ssr: a component fails after rendering:\n${error}\n`);
});

try {
  const { render } = await server.ssrLoadModule('/render.js');
  const { rendered, heavy } = await render();

  // What a component started while rendering settles first.
  await new Promise((settled) => setTimeout(settled, 50));

  if (rendered.length < 60) {
    failed = true;
    process.stderr.write(`ssr: only ${rendered.length} components rendered\n`);
  }

  if (!heavy.includes('c-terminal') || !heavy.includes('c-code-block')) {
    failed = true;
    process.stderr.write(
      'ssr: the terminal or the code block did not render\n',
    );
  }

  if (!failed) {
    process.stdout.write(
      `ssr: the built package renders on a server, ${rendered.length} components\n`,
    );
  }
} catch (error) {
  failed = true;
  process.stderr.write(`ssr: the built package fails on a server:\n${error}\n`);
} finally {
  await server.close();
  rmSync(app, { recursive: true, force: true });
}

process.exit(failed ? 1 : 0);
