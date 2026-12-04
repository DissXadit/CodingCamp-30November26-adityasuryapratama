// Feature: personal-dashboard, Property 9: Toggle completion inverts done state and persists

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadTodos, saveTodos, toggleDone } from '../../js/script.js';

/**
 * Property 9: Toggle completion inverts done state and persists
 * For any non-empty array of tasks and a valid index, toggleDone(i, tasks)
 * flips exactly tasks[i].done and leaves all other items unchanged.
 * loadTodos() subsequently reflects the updated state.
 * Validates: Requirements 4.1, 4.2
 */
describe('toggleDone — Property 9: Toggle completion inverts done state and persists', () => {
  const taskArb = fc.record({
    text: fc.string({ minLength: 1, maxLength: 120 }).filter(s => s.trim().length > 0),
    done: fc.boolean(),
  });

  it('toggleDone(i) flips exactly tasks[i].done, all others unchanged, and persists', () => {
    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 1 }),
        fc.nat(),
        (tasks, rawIndex) => {
          const i = rawIndex % tasks.length;

          // Deep-copy the initial list so we can compare against originals
          const initial = tasks.map(t => ({ text: t.text, done: t.done }));
          const originalDone = initial[i].done;

          // Pass the array directly — toggleDone accepts (index, todos)
          const updated = toggleDone(i, initial);

          // 1. The toggled item must have its done state flipped
          if (updated[i].done !== !originalDone) return false;

          // 2. All other items must be unchanged
          for (let j = 0; j < tasks.length; j++) {
            if (j === i) continue;
            if (updated[j].done !== tasks[j].done) return false;
            if (updated[j].text !== tasks[j].text) return false;
          }

          // 3. loadTodos() must reflect the updated state (persistence check)
          const persisted = loadTodos();
          if (persisted.length !== updated.length) return false;
          for (let j = 0; j < updated.length; j++) {
            if (persisted[j].done !== updated[j].done) return false;
            if (persisted[j].text !== updated[j].text) return false;
          }

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
