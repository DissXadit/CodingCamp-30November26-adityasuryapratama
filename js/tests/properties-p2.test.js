// Feature: personal-dashboard, Property 2: Timer tick decrements remaining by exactly one

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { createTimerState } from '../../js/script.js';

/**
 * Validates: Requirements 2.2
 *
 * Property 2: Timer tick decrements remaining by exactly one
 * For any integer r in [1, 1500], calling tick() once must reduce
 * getRemaining() from r to exactly r - 1.
 */
describe('createTimerState tick — Property 2: Timer tick decrements remaining by exactly one', () => {
  it('reduces remaining by exactly 1 after a single tick', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1500 }),
        (r) => {
          const timer = createTimerState();
          timer.setRemaining(r);
          timer.tick();
          return timer.getRemaining() === r - 1;
        },
      ),
      { numRuns: 100 },
    );
  });
});
