import { expect, it } from 'vitest';
import { mockStudentData } from '../src/data/mockStudentProvider';
import { searchStudentData } from '../src/services/unifiedSearch';

it('finds accented faculty names given an unaccented query', () => {
  const course = { ...mockStudentData.courses[0], faculty: 'Renée' };
  const results = searchStudentData({ ...mockStudentData, courses: [course] }, 'renee');
  expect(results.some(item => item.kind === 'Course' && item.title === course.name)).toBe(true);
});
