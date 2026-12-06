import { describe, expect, it } from 'vitest';
import { attendancePercentage, attendanceSignal, classesCanMiss, classesToReach, markNeeded, markTarget } from '../src/domain/academic';
describe('academic calculations', () => {
  const attendance = { courseId: 'math', present: 33, total: 40, trend: [] };
  it('compares exact attendance before rounding the visible percentage', () => {
    const record = { ...attendance, present: 1499, total: 1999 };
    expect(attendancePercentage(record.present, record.total)).toBe(75);
    expect(attendanceSignal(record, 75).status).toBe('ATTENTION');
    expect(classesToReach(record, 75)).toBe(1);
  });
  it('distinguishes a fresh record from an unreachable perfect attendance target', () => {
    expect(classesToReach({ ...attendance, present: 0, total: 0 }, 80)).toBe(1);
    expect(classesToReach(attendance, 100)).toBe(Infinity);
  });
  it('calculates attendance accurately', () => expect(attendancePercentage(33, 40)).toBe(82.5));
  it('calculates permitted absences', () => expect(classesCanMiss(attendance, 75)).toBe(4));
  it('calculates classes required to recover', () => expect(classesToReach({ ...attendance, present: 29, total: 40 }, 80)).toBe(15));
  it('caps a required mark at assessment maximum', () => expect(markNeeded(60, 80, 25, 80)).toBe(24));
  it('makes an unreachable target explicit instead of presenting a fabricated mark', () => expect(markTarget(30, 100, 25, 90)).toEqual({ needed: 25, achievable: false, rawNeeded: 83 }));
  it('treats an already-met target as achievable with no additional marks required', () => expect(markTarget(85, 100, 25, 65)).toEqual({ needed: 0, achievable: true, rawNeeded: 0 }));
});
