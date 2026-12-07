import { expect, it } from 'vitest';
import { feeDateKey, formatFeeDate } from '../src/domain/feeDates';

it('orders legacy month names and ISO receipts across year boundaries', () => {
  const dates = ['December 31, 2025', '2026-01-01', 'August 05, 2026'];
  expect(dates.map(feeDateKey)).toEqual(['2025-12-31', '2026-01-01', '2026-08-05']);
  expect(formatFeeDate(dates[2])).toBe(formatFeeDate('2026-08-05'));
});
it('preserves unrecognized receipt text and labels missing dates', () => {
  expect(formatFeeDate('Pending review')).toBe('Pending review');
  expect(formatFeeDate('')).toBe('Date pending');
});
