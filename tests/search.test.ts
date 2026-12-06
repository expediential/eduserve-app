import { describe, expect, it } from 'vitest';
import { mockStudentData } from '../src/data/mockStudentProvider';
import { searchStudentData } from '../src/services/unifiedSearch';

describe('global search', () => {
  it('requires whole query terms to match and tolerates extra spaces', () => {
    expect(searchStudentData(mockStudentData, '  monday   MA101  ')[0]?.kind).toBe('Class');
    expect(searchStudentData(mockStudentData, 'aaaaz')).toEqual([]);
    expect(searchStudentData(mockStudentData, '  ')).toEqual([]);
  });
  it('can search for an examination by seat without course metadata', () => {
    const results = searchStudentData({ ...mockStudentData, courses: [] }, 'A-14');
    expect(results[0]).toMatchObject({ kind: 'Exam', title: 'math' });
  });
  it('finds campus events as a typed result', () => {
    const result = searchStudentData(mockStudentData, 'induction');
    expect(result).toContainEqual(expect.objectContaining({ kind: 'Event', title: 'Cyber Security Club induction' }));
  });

  it('finds timetable entries using room information', () => {
    expect(searchStudentData(mockStudentData, 'CSE Block').some((item) => item.kind === 'Class')).toBe(true);
  });
});
