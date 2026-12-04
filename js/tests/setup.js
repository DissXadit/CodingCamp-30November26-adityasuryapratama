/**
 * Test setup: lightweight localStorage mock backed by a plain object.
 * This runs in Node.js via vitest's jsdom environment before every test file.
 * Even with jsdom, an explicit mock ensures consistent, resettable state.
 */

function createLocalStorageMock() {
  const store = new Map();

  return {
    get length() {
      return store.size;
    },

    getItem(key) {
      const k = String(key);
      return store.has(k) ? store.get(k) : null;
    },

    setItem(key, value) {
      store.set(String(key), String(value));
    },

    removeItem(key) {
      store.delete(String(key));
    },

    clear() {
      store.clear();
    },

    key(index) {
      const keys = Array.from(store.keys());
      return index >= 0 && index < keys.length ? keys[index] : null;
    },
  };
}

// Replace the global localStorage with the mock before each test,
// then restore/clear it after each test.
import { beforeEach, afterEach } from 'vitest';

let mockStorage;

beforeEach(() => {
  mockStorage = createLocalStorageMock();
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  mockStorage.clear();
});
