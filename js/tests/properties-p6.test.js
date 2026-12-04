// Feature: personal-dashboard, Property 6: Adding a valid task grows the list by one

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadTodos, saveTodos } from '../../js/script.js';

/**
 * Property 6: Adding a valid task grows the list by one
 * Validates: Requirements 3.2
 */
describe('loadTodos / saveTodos — Property 6: Adding a valid task grows the list by one', () => {
  const taskArb = fc.record({
    text: fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0),
    done: fc.boolean(),
  });

  const validTextArb = fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0);

  it('appends exactly one task with the correct shape after a valid add-task operation', () => {
    fc.assert(
      fc.property(fc.array(taskArb), validTextArb, (initialList, rawText) => {
        const trimmed = rawText.trim();

        // Set up initial state
        saveTodos(initialList);

        // Simulate the add-task operation
        const todos = loadTodos();
        todos.push({ text: trimmed, done: false });
        saveTodos(todos);

        // Verify the post-add state
        const result = loadTodos();

        return (
          result.length === initialList.length + 1 &&
          result[result.length - 1].text === trimmed &&
          result[result.length - 1].done === false
        );
      }),
      { numRuns: 100 },
    );
  });
});
