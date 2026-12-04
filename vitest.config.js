import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Run tests in a browser-like environment so DOM APIs are available
    environment: 'jsdom',

    // Run the localStorage mock before every test file
    setupFiles: ['js/tests/setup.js'],

    // Only pick up test files inside js/tests/
    include: ['js/tests/*.test.js'],

    // Coverage via v8
    coverage: {
      provider: 'v8',
      include: ['js/**/*.js'],
      exclude: ['js/tests/**'],
    },
  },
});
