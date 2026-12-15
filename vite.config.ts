import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import fs from 'node:fs';
import path from 'node:path';
import { libInjectCss } from 'vite-plugin-lib-inject-css';
import { dropUnshippedFacesPlugin } from './scripts/drop-unshipped-faces.mjs';
import pkg from './package.json' with { type: 'json' };
import { themeScript } from './src/helpers/themeScript';

// `vite build --mode playground` builds the docs site (index.html, dev/) for
// hosting, under PLAYGROUND_BASE (`/ui-kit/` on GitHub Pages); any other build
// is the library.
export default defineConfig(({ command, mode }) => ({
  base: mode === 'playground' ? (process.env.PLAYGROUND_BASE ?? '/') : '/',
  // The version comes from package.json, so `yarn version` is all a release
  // changes.
  define: { __UI_KIT_VERSION__: JSON.stringify(pkg.version) },
  esbuild: {
    supported: {
      'top-level-await': true,
    },
  },
  build:
    mode === 'playground'
      ? { outDir: 'dist-playground', emptyOutDir: true }
      : {
          lib: {
            // The kit, and each language a module of its own, which an app
            // imports by itself (`@clyso/ui-kit/i18n/de`).
            entry: [
              path.resolve(import.meta.dirname, 'src/index.ts'),
              ...fs
                .readdirSync(path.resolve(import.meta.dirname, 'src/i18n/lang'))
                .filter((file) => file.endsWith('.ts'))
                .map((file) =>
                  path.resolve(import.meta.dirname, 'src/i18n/lang', file),
                ),
            ],
            formats: ['es'],
          },
          rollupOptions: {
            // Dependencies are installed alongside the library, not bundled into it.
            external: ['vue', /^@floating-ui\//, /^@xterm\//, /^highlight\.js/],
            // One file per source module, each component importing its own
            // CSS, so an app gets only the components it imports.
            output: {
              preserveModules: true,
              preserveModulesRoot: 'src',
              entryFileNames: 'es/[name].js',
              assetFileNames: 'es/[name][extname]',
              hoistTransitiveImports: false,
              exports: 'named',
            },
          },
          emptyOutDir: true,
          commonjsOptions: {
            esmExternals: true,
          },
        },
  plugins: [
    vue(),
    // The playground's page gets the theme before the app runs, as an app's
    // would (docs/theming.md); the library's build has no page.
    {
      name: 'theme-script',
      transformIndexHtml: () => [
        { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
      ],
    },
    ...(command === 'serve' ? [vueDevTools()] : []),
    ...(mode === 'playground' ? [] : [libInjectCss()]),
  ],
  css: {
    devSourcemap: true,
    postcss: {
      plugins: [dropUnshippedFacesPlugin()],
    },
  },
}));
