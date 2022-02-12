import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    threads: false,
  },

  resolve: {
    alias: {
      '~': path.resolve(__dirname, 'app'),
    },
  },
});
