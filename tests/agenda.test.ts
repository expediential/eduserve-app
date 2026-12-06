import { expect, it } from 'vitest';
import { mockStudentData } from '../src/data/mockStudentProvider';
import { semesterAgenda } from '../src/domain/agenda';
it('interleaves exams, assignments and events by their real dates', () => {
  const items = semesterAgenda(mockStudentData);
  expect(items.map(item => item.date)).toEqual(items.map(item => item.date).sort());
  expect(new Set(items.map(item => item.kind)).size).toBe(3);
});
