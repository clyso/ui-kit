import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import path from 'node:path';
import { libInjectCss } from 'vite-plugin-lib-inject-css';
import { dropTtfFacesPlugin } from './scripts/drop-ttf-faces.mjs';
import pkg from './package.json' with { type: 'json' };

export default defineConfig(({ command }) => ({
  // The version comes from package.json, so `yarn version` is all a release
  // changes.
  define: { __UI_KIT_VERSION__: JSON.stringify(pkg.version) },
  esbuild: {
    supported: {
      'top-level-await': true,
    },
  },
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      name: 'ui-kit',
      formats: ['es'],
      fileName: (format) => `ui-kit.${format}.js`,
    },
    rollupOptions: {
      // Dependencies are installed alongside the library, not bundled into it.
      external: ['vue', /^@floating-ui\//, /^@xterm\//, /^highlight\.js/],
      output: {
        exports: 'named',
        globals: {
          vue: 'Vue',
        },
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
    libInjectCss(),
  ],
  css: {
    devSourcemap: true,
    postcss: {
      plugins: [dropTtfFacesPlugin()],
    },
  },
}));
