// Feature: personal-dashboard, Property 18: Invalid JSON in localStorage is recovered gracefully

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadTodos, loadLinks } from '../../js/script.js';

/**
 * Property 18: Invalid JSON in localStorage is recovered gracefully
 * For any string that is not valid JSON stored under "dashboard_todos" or
 * "dashboard_links", loadTodos() and loadLinks() each return [] without
 * throwing any exception.
 * Validates: Requirements 8.5, 8.6
 */
describe('loadTodos / loadLinks — Property 18: Invalid JSON in localStorage is recovered gracefully', () => {
  const invalidJsonArb = fc
    .string()
    .filter((s) => {
      try {
        JSON.parse(s);
        return false;
      } catch {
        return true;
      }
    });

  it('loadTodos() returns [] and does not throw when localStorage contains invalid JSON', () => {
    fc.assert(
      fc.property(invalidJsonArb, (invalidJson) => {
        localStorage.setItem('dashboard_todos', invalidJson);
        let result;
        let threw = false;
        try {
          result = loadTodos();
        } catch {
          threw = true;
        }
        return !threw && Array.isArray(result) && result.length === 0;
      }),
      { numRuns: 100 },
    );
  });

  it('loadLinks() returns [] and does not throw when localStorage contains invalid JSON', () => {
    fc.assert(
      fc.property(invalidJsonArb, (invalidJson) => {
        localStorage.setItem('dashboard_links', invalidJson);
        let result;
        let threw = false;
        try {
          result = loadLinks();
        } catch {
          threw = true;
        }
        return !threw && Array.isArray(result) && result.length === 0;
      }),
      { numRuns: 100 },
    );
  });
});
