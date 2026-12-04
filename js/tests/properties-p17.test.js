// Feature: personal-dashboard, Property 17: Removing a link removes exactly that link and persists

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadLinks, saveLinks, removeLink } from '../../js/script.js';

/**
 * Property 17: Removing a link removes exactly that link and persists
 * For any non-empty array of links and a valid index, after removeLink(i, links):
 *  - The returned list length decreases by 1
 *  - The removed link is gone while all others remain (in original order)
 *  - loadLinks() subsequently reflects the updated state
 * Validates: Requirements 7.2, 7.3
 */
describe('removeLink — Property 17: Removing a link removes exactly that link and persists', () => {
  const linkArb = fc.record({
    name: fc.string({ minLength: 1, maxLength: 30 }),
    url: fc.webUrl(),
  });

  it('removeLink(i) decreases length by 1, removes exactly that link, and persists', () => {
    fc.assert(
      fc.property(
        fc.array(linkArb, { minLength: 1 }),
        fc.nat(),
        (links, rawIndex) => {
          const index = rawIndex % links.length;

          // Keep a snapshot of the original list before mutation
          const original = links.map((l) => ({ name: l.name, url: l.url }));
          const removedLink = original[index];

          // Seed localStorage with the original list so loadLinks() works correctly
          saveLinks(original);

          // Call removeLink with a fresh copy to avoid mutating our snapshot
          const copy = original.map((l) => ({ name: l.name, url: l.url }));
          const updated = removeLink(index, copy);

          // 1. Length decreases by 1
          if (updated.length !== original.length - 1) return false;

          // 2. The removed link is absent from the result
          const stillPresent = updated.some(
            (l) => l.name === removedLink.name && l.url === removedLink.url,
          );
          if (stillPresent) return false;

          // 3. All other links remain, in original order
          const expectedOthers = original.filter((_, i) => i !== index);
          for (let i = 0; i < expectedOthers.length; i++) {
            if (updated[i].name !== expectedOthers[i].name) return false;
            if (updated[i].url !== expectedOthers[i].url) return false;
          }

          // 4. loadLinks() reflects the persisted updated state
          const persisted = loadLinks();
          if (persisted.length !== updated.length) return false;
          for (let i = 0; i < updated.length; i++) {
            if (persisted[i].name !== updated[i].name) return false;
            if (persisted[i].url !== updated[i].url) return false;
          }

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
