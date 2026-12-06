import { expect, it } from 'vitest';
import { examSchedule } from '../src/domain/exams';
import { mockStudentData } from '../src/data/mockStudentProvider';

it('compares same-day exams by local start time and preserves the input', () => {
  const base = mockStudentData.exams[0];
  const exams = ['01:30 PM', '12:00 AM', '12:00 PM'].map(time => ({ ...base, time }));
  const { upcoming, past } = examSchedule(exams, new Date(2026, 9, 15, 12));
  expect(upcoming.map(e => e.time)).toEqual(['12:00 PM', '01:30 PM']);
  expect(past.map(e => e.time)).toEqual(['12:00 AM']);
  expect(exams[0].time).toBe('01:30 PM');
});
