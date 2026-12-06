import { afterEach, describe, expect, it, vi } from 'vitest';
import { examCountdown, formatDueDate } from '../src/domain/dates';

describe('calendar day labels', () => {
  afterEach(() => vi.useRealTimers());
  it('counts calendar days across a year boundary', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    expect(examCountdown('2026-12-31')).toBe('Today');
    expect(examCountdown('2027-01-01')).toBe('Tomorrow');
    expect(examCountdown('2027-01-02')).toBe('2 days remaining');
    expect(formatDueDate('2026-12-30')).toBe('1 day overdue');
  });
});
