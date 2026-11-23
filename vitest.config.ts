import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

// Standalone rather than merged with vite.config.ts: that one is a function
// config (it branches on `command`), and mergeConfig cannot merge a function.
// The test run needs none of the library-build options anyway.
export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    include: ['src/**/__tests__/**/*.spec.ts', 'dev/**/__tests__/**/*.spec.ts'],
  },
});
