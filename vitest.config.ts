import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    threads: true,
    silent: false,
  },

  resolve: {
    alias: [
      {
        find: '~/server',
        replacement: path.resolve(__dirname, 'src', 'app', 'server'),
      },
      {
        find: '~/client',
        replacement: path.resolve(__dirname, 'src', 'app'),
      },
      {
        find: '~/shared',
        replacement: path.resolve(__dirname, 'src', 'app', 'shared'),
      },
      {
        find: '~/assets',
        replacement: path.resolve(__dirname, 'public', 'assets'),
      },
    ],
  },
});
