// Feature: personal-dashboard, Property 11: Committing a valid edit updates and persists the task text

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadTodos, saveTodos } from '../../js/script.js';

/**
 * Property 11: Committing a valid edit updates and persists the task text
 * For a task and a non-empty non-whitespace newText (different from original),
 * after replacing the task's text with trim(newText) and saving:
 *   - loadTodos()[0].text === newText.trim()
 * Validates: Requirements 5.6
 */
describe('edit commit — Property 11: Committing a valid edit updates and persists the task text', () => {
  const taskArb = fc.record({
    text: fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0),
    done: fc.boolean(),
  });

  const newTextArb = fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0);

  it('committing a valid edit stores the trimmed newText and loadTodos reflects it', () => {
    fc.assert(
      fc.property(
        taskArb,
        newTextArb,
        (task, newText) => {
          // 1. Persist the initial task
          saveTodos([task]);

          // 2. Simulate the edit-commit logic (pure, no DOM)
          const todos = loadTodos();
          const trimmed = newText.trim();
          if (trimmed !== '') {
            todos[0].text = trimmed;
          }
          saveTodos(todos);

          // 3. Reload and assert the stored text equals trimmed newText
          const persisted = loadTodos();
          return persisted[0].text === trimmed;
        },
      ),
      { numRuns: 100 },
    );
  });
});
