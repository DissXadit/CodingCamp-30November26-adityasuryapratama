// Feature: personal-dashboard, Property 1: Time formatting produces valid MM:SS output

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { formatTime } from '../../js/script.js';

/**
 * Validates: Requirements 2.3
 *
 * Property 1: Time formatting produces valid MM:SS output
 * For any integer in [0, 1500], formatTime must return a string matching
 * /^\d{2}:\d{2}$/ and satisfy MM * 60 + SS === secs.
 */
describe('formatTime — Property 1: Time formatting produces valid MM:SS output', () => {
  it('always returns MM:SS format where MM*60+SS equals the input', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1500 }),
        (secs) => {
          const result = formatTime(secs);

          // Must match the MM:SS pattern
          if (!/^\d{2}:\d{2}$/.test(result)) return false;

          const [mmStr, ssStr] = result.split(':');
          const MM = parseInt(mmStr, 10);
          const SS = parseInt(ssStr, 10);

          // Reconstructed total must equal the original input
          return MM * 60 + SS === secs;
        },
      ),
      { numRuns: 100 },
    );
  });
});
