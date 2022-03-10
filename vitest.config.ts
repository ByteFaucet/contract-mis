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
      '~/server/*': path.resolve(__dirname, 'src', 'server'),
      '~/client/*': path.resolve(__dirname, 'src', 'client'),
      '~/shared/*': path.resolve(__dirname, 'src', 'shared'),
      '~/assets/*': path.resolve(__dirname, 'public', 'assets'),
    },
  },
});
