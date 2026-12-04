// Smoke test — verifies the test infrastructure is wired up correctly.
// This file is NOT part of the property or unit test suites; it only
// confirms that vitest + jsdom + the localStorage mock all load cleanly.

import { describe, it, expect } from 'vitest';

describe('Test infrastructure smoke test', () => {
  it('localStorage mock is available and functional', () => {
    expect(localStorage).toBeDefined();

    localStorage.setItem('smoke', 'ok');
    expect(localStorage.getItem('smoke')).toBe('ok');
    expect(localStorage.length).toBe(1);

    localStorage.removeItem('smoke');
    expect(localStorage.getItem('smoke')).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('localStorage mock clears between tests (this test should see empty storage)', () => {
    expect(localStorage.length).toBe(0);
  });

  it('localStorage.key() returns correct key by index', () => {
    localStorage.setItem('a', '1');
    localStorage.setItem('b', '2');
    expect(localStorage.key(0)).toBe('a');
    expect(localStorage.key(1)).toBe('b');
    expect(localStorage.key(99)).toBeNull();
  });

  it('localStorage.clear() empties the store', () => {
    localStorage.setItem('x', 'y');
    localStorage.clear();
    expect(localStorage.length).toBe(0);
  });

  it('JSON round-trip through localStorage preserves data', () => {
    const obj = [{ text: 'task', done: false }];
    localStorage.setItem('todos', JSON.stringify(obj));
    const parsed = JSON.parse(localStorage.getItem('todos'));
    expect(parsed).toEqual(obj);
  });
});
