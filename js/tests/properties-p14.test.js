// Feature: personal-dashboard, Property 14: Adding a valid link grows the list by one and persists

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { loadLinks, saveLinks, normaliseUrl } from '../../js/script.js';

/**
 * Property 14: Adding a valid link grows the list by one and persists
 * Validates: Requirements 6.2, 6.3
 */
describe('loadLinks / saveLinks — Property 14: Adding a valid link grows the list by one and persists', () => {
  const linkArb = fc.record({
    name: fc.string({ minLength: 1, maxLength: 30 }),
    url: fc.webUrl(),
  });

  it('appends exactly one link with the correct shape after a valid add-link operation', () => {
    fc.assert(
      fc.property(
        fc.array(linkArb),
        fc.string({ minLength: 1, maxLength: 30 }),
        fc.webUrl(),
        (initialList, rawName, rawUrl) => {
          const trimmedName = rawName.trim();
          // Skip if trimmed name is empty (mimics UI guard)
          if (trimmedName.length === 0) return true;

          const normalised = normaliseUrl(rawUrl);
          // Validate the URL is parseable (mirrors the add-link guard)
          try {
            new URL(normalised);
          } catch {
            return true; // skip invalid URLs
          }

          // 1. Set up initial state
          saveLinks(initialList);

          // 2. Simulate the add-link operation
          const links = loadLinks();
          links.push({ name: trimmedName, url: normalised });
          saveLinks(links);

          // 3. Assert list grew by exactly one
          const result = loadLinks();
          if (result.length !== initialList.length + 1) return false;

          // 4. Assert the new entry has the correct name and URL
          const added = result[result.length - 1];
          return added.name === trimmedName && added.url === normalised;
        },
      ),
      { numRuns: 100 },
    );
  });
});
