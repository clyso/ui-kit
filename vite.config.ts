import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import path from 'node:path';
import { libInjectCss } from 'vite-plugin-lib-inject-css';
import { dropTtfFacesPlugin } from './scripts/drop-ttf-faces.mjs';
import pkg from './package.json' with { type: 'json' };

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
            entry: path.resolve(import.meta.dirname, 'src/index.ts'),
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
    ...(command === 'serve' ? [vueDevTools()] : []),
    ...(mode === 'playground' ? [] : [libInjectCss()]),
  ],
  css: {
    devSourcemap: true,
    postcss: {
      plugins: [dropTtfFacesPlugin()],
    },
  },
}));
