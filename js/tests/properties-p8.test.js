// Feature: personal-dashboard, Property 8: Task persistence round-trip

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadTodos, saveTodos } from '../../js/script.js';

/**
 * Property 8: Task persistence round-trip
 * For any array of tasks, loadTodos() after saveTodos(tasks) returns a
 * structurally equivalent array — same length, same text and done values
 * in the same order.
 * Validates: Requirements 3.3, 3.7, 8.1
 */
describe('loadTodos / saveTodos — Property 8: Task persistence round-trip', () => {
  const taskArb = fc.record({
    text: fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0),
    done: fc.boolean(),
  });

  it('loadTodos() after saveTodos(tasks) returns a structurally equivalent array', () => {
    fc.assert(
      fc.property(fc.array(taskArb), (tasks) => {
        saveTodos(tasks);
        const loaded = loadTodos();

        if (loaded.length !== tasks.length) return false;

        for (let i = 0; i < tasks.length; i++) {
          if (loaded[i].text !== tasks[i].text) return false;
          if (loaded[i].done !== tasks[i].done) return false;
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });
});
