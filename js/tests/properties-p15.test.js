// Feature: personal-dashboard, Property 15: URL scheme normalisation prepends https:// for schemeless URLs

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { normaliseUrl } from '../../js/script.js';

/**
 * Property 15: URL scheme normalisation prepends https:// for schemeless URLs
 * For any string that does not already begin with http:// or https://,
 * normaliseUrl() returns a string beginning with "https://" followed by the original input.
 * Also asserts that strings already starting with http:// or https:// are returned unchanged.
 * Validates: Requirements 6.5
 */
describe('normaliseUrl — Property 15: URL scheme normalisation prepends https:// for schemeless URLs', () => {
  it('prepends https:// to any string that does not already start with http:// or https://', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !/^https?:\/\//i.test(s)),
        (s) => {
          const result = normaliseUrl(s);
          return result === 'https://' + s;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('returns http:// URLs unchanged', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).map(s => 'http://' + s),
        (s) => normaliseUrl(s) === s,
      ),
      { numRuns: 100 },
    );
  });

  it('returns https:// URLs unchanged', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).map(s => 'https://' + s),
        (s) => normaliseUrl(s) === s,
      ),
      { numRuns: 100 },
    );
  });
});
