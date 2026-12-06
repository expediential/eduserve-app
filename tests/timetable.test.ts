import { expect, it } from 'vitest';
import { nextClass } from '../src/domain/timetable';
import { mockStudentData } from '../src/data/mockStudentProvider';
const monday = mockStudentData.timetable[0];

it('looks ahead to Monday on Sunday even when the first class starts early', () => {
  expect(nextClass([monday], new Date(2026, 11, 6, 22))).toEqual({ entry: monday, offset: 1 });
});
it('can wrap a whole week after the final class', () => {
  expect(nextClass([monday], new Date(2026, 11, 7, 22))?.offset).toBe(7);
});
