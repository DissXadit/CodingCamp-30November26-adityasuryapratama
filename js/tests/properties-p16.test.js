// Feature: personal-dashboard, Property 16: Link persistence round-trip

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadLinks, saveLinks } from '../../js/script.js';

/**
 * Property 16: Link persistence round-trip
 * For any array of link objects, loadLinks() after saveLinks(links) returns a
 * structurally equivalent array — same length, same name and url values in
 * the same order.
 * Validates: Requirements 6.9, 8.2
 */
describe('loadLinks / saveLinks — Property 16: Link persistence round-trip', () => {
  const linkArb = fc.record({
    name: fc.string({ minLength: 1, maxLength: 30 }),
    url: fc.webUrl(),
  });

  it('loadLinks() after saveLinks(links) returns a structurally equivalent array', () => {
    fc.assert(
      fc.property(fc.array(linkArb), (links) => {
        saveLinks(links);
        const loaded = loadLinks();

        if (loaded.length !== links.length) return false;

        for (let i = 0; i < links.length; i++) {
          if (loaded[i].name !== links[i].name) return false;
          if (loaded[i].url !== links[i].url) return false;
        }

        return true;
      }),
      { numRuns: 100 },
    );
  });
});
