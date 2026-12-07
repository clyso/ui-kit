// The kit's types as an app gets them, in an app that checks its templates
// with `vueCompilerOptions.strictTemplates`, as COMPONENTS.md advises. The
// declarations are emitted as `yarn build` emits them, but into a scratch
// app's node_modules (the shared `dist/` stays as it is), and the templates
// of `test-types/*.vue` are checked against them with vue-tsc: the native
// attributes and listeners each component takes must pass (`id`, `aria-*`,
// `data-*`, `@focus`), and what is no prop, or a prop of the wrong type,
// must still fail, which their `@vue-expect-error` lines hold.
//
// Each component whose props take native attributes must also carry them
// into its emitted declaration, or an app would never see them. And no
// declaration imports a stylesheet, which an app without Vite's client
// types could not resolve.
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vueTsc = createRequire(import.meta.url).resolve('vue-tsc/bin/vue-tsc.js');
const app = mkdtempSync(join(tmpdir(), 'ui-kit-app-types-'));
const kitDir = join(app, 'node_modules/@clyso/ui-kit');
const typesDir = join(kitDir, 'dist/types');

function run(args, cwd) {
  try {
    execFileSync(process.execPath, [vueTsc, ...args], {
      cwd,
      encoding: 'utf8',
      stdio: 'pipe',
    });

    return '';
  } catch (error) {
    return `${error.stdout ?? ''}${error.stderr ?? ''}` || String(error);
  }
}

let failed = '';

try {
  // The package as installed: its package.json, and the declarations its
  // `exports` point at.
  mkdirSync(kitDir, { recursive: true });
  copyFileSync(join(root, 'package.json'), join(kitDir, 'package.json'));
  failed = run(['-p', 'tsconfig.json', '--declarationDir', typesDir], root);

  if (!failed) {
    // Beside it, what the kit depends on, as check-ssr.mjs links them.
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

    for (const name of [...Object.keys(pkg.dependencies ?? {}), 'vue']) {
      mkdirSync(dirname(join(app, 'node_modules', name)), { recursive: true });
      symlinkSync(
        join(root, 'node_modules', name),
        join(app, 'node_modules', name),
        'dir',
      );
    }

    mkdirSync(join(app, 'src'));

    for (const file of readdirSync(join(root, 'test-types'))) {
      copyFileSync(join(root, 'test-types', file), join(app, 'src', file));
    }

    // No `declare module '*.css'` as Vite's client types would give: the
    // declarations must import no stylesheet, for an app without them.
    writeFileSync(
      join(app, 'tsconfig.json'),
      JSON.stringify(
        {
          compilerOptions: {
            target: 'esnext',
            module: 'esnext',
            moduleResolution: 'bundler',
            strict: true,
            noEmit: true,
            lib: ['esnext', 'dom'],
            types: [],
            // The kit's declarations are checked too.
            skipLibCheck: false,
          },
          vueCompilerOptions: {
            strictTemplates: true,
            dataAttributes: ['data-*'],
          },
          include: ['src'],
        },
        null,
        2,
      ),
    );

    failed = run(['-p', 'tsconfig.json'], app);
  }

  if (!failed) {
    // Every component whose props take native attributes (the type after
    // `/* @vue-ignore */`, which keeps them out of the runtime props) names
    // that type in its declaration.
    const nativeTypes = (source) =>
      [...source.matchAll(/@vue-ignore \*\/([^{]*)/g)].flatMap(
        ([, after]) =>
          after.match(/\b\w*(?:HTML|SVG|Input)Attributes\b/g) ?? [],
      );
    const missing = readdirSync(join(root, 'src/components'))
      .filter((name) => /^C[A-Z]/.test(name))
      .filter((name) => {
        const source = join(root, 'src/components', name, `${name}.vue`);
        const types = existsSync(source)
          ? nativeTypes(readFileSync(source, 'utf8'))
          : [];

        if (!types.length) {
          return false;
        }

        const declaration = readFileSync(
          join(typesDir, 'components', name, `${name}.vue.d.ts`),
          'utf8',
        );

        return types.some((type) => !declaration.includes(type));
      });

    if (missing.length) {
      failed = `Declarations without their native attributes: ${missing.join(', ')}\n`;
    }

    // No declaration imports a stylesheet, those the app above does not
    // reach included.
    const withCss = readdirSync(typesDir, { recursive: true })
      .filter((file) => file.endsWith('.d.ts'))
      .filter((file) =>
        /^import\s+['"][^'"]+\.css['"]/m.test(
          readFileSync(join(typesDir, file), 'utf8'),
        ),
      );

    if (withCss.length) {
      failed += `Declarations that import CSS: ${withCss.join(', ')}\n`;
    }
  }
} finally {
  rmSync(app, { recursive: true, force: true });
}

if (failed) {
  process.stderr.write(
    `app-types: an app checking its templates strictly fails on the kit's types:\n${failed}`,
  );
  process.exit(1);
}

process.stdout.write(
  'app-types: the built types pass strictTemplates, native attributes included\n',
);
