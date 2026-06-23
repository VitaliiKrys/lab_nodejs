import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,

    include: ['tests/**/*.test.js'],

    setupFiles: ['./tests/setup.js'],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',

      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
});
