// Feature: personal-dashboard, Property 4: Date formatting round-trip preserves date components
import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { formatDate } from '../../js/script.js';

// **Validates: Requirements 1.1**

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

describe('Property 4: Date formatting round-trip preserves date components', () => {
  it('formatDate output contains correct day name, month name, day number, and year', () => {
    fc.assert(
      fc.property(fc.date(), (date) => {
        const result = formatDate(date);

        const expectedDayName = DAYS[date.getDay()];
        const expectedMonthName = MONTHS[date.getMonth()];
        const expectedDayNumber = String(date.getDate());
        const expectedYear = String(date.getFullYear());

        return (
          result.includes(expectedDayName) &&
          result.includes(expectedMonthName) &&
          result.includes(expectedDayNumber) &&
          result.includes(expectedYear)
        );
      }),
      { numRuns: 100 }
    );
  });
});
