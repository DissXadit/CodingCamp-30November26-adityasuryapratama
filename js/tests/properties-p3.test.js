// Feature: personal-dashboard, Property 3: Greeting text covers all 24 hours without gaps or overlaps

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { getGreetingText } from '../../js/script.js';

/**
 * Property 3: Greeting text covers all 24 hours without gaps or overlaps
 * Validates: Requirements 1.4, 1.5, 1.6, 1.7
 */
describe('getGreetingText — Property 3: Greeting text covers all 24 hours without gaps or overlaps', () => {
  const VALID_GREETINGS = new Set([
    'Good morning! ☀️',
    'Good afternoon! 🌤️',
    'Good evening! 🌇',
    'Good night! 🌙',
  ]);

  it('returns exactly one of the four defined greeting strings for every valid hour (0–23)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const result = getGreetingText(hour);
        return VALID_GREETINGS.has(result);
      }),
      { numRuns: 100 },
    );
  });
});
