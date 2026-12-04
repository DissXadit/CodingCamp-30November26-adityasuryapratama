// Feature: personal-dashboard, Property 10: Deleting a task removes exactly that task

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadTodos, saveTodos, deleteTask } from '../../js/script.js';

/**
 * Property 10: Deleting a task removes exactly that task
 * For any non-empty array of tasks and a valid index, after deleteTask(i):
 *   - The list length decreases by 1
 *   - The deleted task is no longer present (checked by text/done values)
 *   - All other tasks remain in their original order
 *   - loadTodos() subsequently reflects the updated state
 * Validates: Requirements 4.4, 4.5
 */
describe('deleteTask — Property 10: Deleting a task removes exactly that task', () => {
  const taskArb = fc.record({
    text: fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0),
    done: fc.boolean(),
  });

  it('deleteTask(i) removes exactly that task and persists the result', () => {
    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 1 }),
        fc.nat(),
        (tasks, rawIndex) => {
          const index = rawIndex % tasks.length;

          // Work on a deep copy so the original is not mutated between checks
          const before = tasks.map(t => ({ text: t.text, done: t.done }));
          const deleted = before[index];

          // deleteTask accepts an optional todos override; we pass a copy
          const after = deleteTask(index, before.map(t => ({ ...t })));

          // 1. Length decreases by 1
          if (after.length !== tasks.length - 1) return false;

          // 2. All tasks that were before the deleted index remain in order
          const expectedRemaining = [
            ...tasks.slice(0, index),
            ...tasks.slice(index + 1),
          ];

          for (let i = 0; i < expectedRemaining.length; i++) {
            if (after[i].text !== expectedRemaining[i].text) return false;
            if (after[i].done !== expectedRemaining[i].done) return false;
          }

          // 3. loadTodos() reflects the updated state (deleteTask calls saveTodos internally)
          const persisted = loadTodos();
          if (persisted.length !== after.length) return false;
          for (let i = 0; i < persisted.length; i++) {
            if (persisted[i].text !== after[i].text) return false;
            if (persisted[i].done !== after[i].done) return false;
          }

          // 4. The deleted task's text is not present among the remaining items
          //    (only meaningful when texts are unique; we verify the slot is gone)
          const deletedTextCount = after.filter(t => t.text === deleted.text).length;
          const originalCountBeforeDelete = tasks.filter(t => t.text === deleted.text).length;
          if (deletedTextCount !== originalCountBeforeDelete - 1) return false;

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
