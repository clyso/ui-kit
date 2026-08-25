import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import path from 'node:path';
import { libInjectCss } from 'vite-plugin-lib-inject-css';

export default defineConfig(({ command }) => ({
  esbuild: {
    supported: {
      'top-level-await': true,
    },
  },
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      name: 'clyso-ui-kit',
      formats: ['es'],
      fileName: (format) => `clyso-ui-kit.${format}.js`,
    },
    rollupOptions: {
      // external modules won't be bundled into the library
      external: ['vue'],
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
  },
}));
