// Feature: personal-dashboard, Property 5: Time formatting preserves 12-hour clock components

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { formatTime12h } from '../../js/script.js';

/**
 * Property 5: Time formatting preserves 12-hour clock components
 * Validates: Requirements 1.2
 */
describe('formatTime12h — Property 5: Time formatting preserves 12-hour clock components', () => {
  it('formats any date into HH:MM:SS AM|PM with correct hour (1–12), padded minutes/seconds, and correct AM/PM', () => {
    fc.assert(
      fc.property(fc.date(), (date) => {
        const result = formatTime12h(date);

        // Result must match overall pattern
        if (!/^\d{2}:\d{2}:\d{2} (AM|PM)$/.test(result)) return false;

        const [timePart, ampm] = result.split(' ');
        const [hStr, mStr, sStr] = timePart.split(':');
        const hour = parseInt(hStr, 10);
        const minutes = parseInt(mStr, 10);
        const seconds = parseInt(sStr, 10);

        const rawHour = date.getHours();

        // Hour must be in range 1–12
        if (hour < 1 || hour > 12) return false;

        // Hour conversion: rawHour % 12 || 12
        const expectedHour = rawHour % 12 || 12;
        if (hour !== expectedHour) return false;

        // Minutes must match
        if (minutes !== date.getMinutes()) return false;

        // Seconds must match
        if (seconds !== date.getSeconds()) return false;

        // AM/PM: PM if rawHour >= 12, else AM
        const expectedAmPm = rawHour >= 12 ? 'PM' : 'AM';
        if (ampm !== expectedAmPm) return false;

        return true;
      }),
      { numRuns: 100 },
    );
  });
});
