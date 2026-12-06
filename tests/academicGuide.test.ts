import { describe, expect, it } from 'vitest';
import { mockStudentData } from '../src/data/mockStudentProvider';
import { AcademicGuide } from '../src/services/assistantProvider';

describe('AcademicGuide', () => {
  const guide = new AcademicGuide();
  it('answers a subject-specific attendance question from records', () => { const result = guide.answer('What is my Physics attendance?', mockStudentData); expect(result.answer).toContain('76.3%'); expect(result.evidence).toContain('29 attended'); });
  it('uses a deterministic target-mark calculation', () => { const result = guide.answer('What do I need for 80% in Linear Algebra?', mockStudentData); expect(result.answer).toContain('/ 25'); expect(result.evidence).toContain('Recorded score'); });
  it('uses the requested attendance target', () => {
    const result = guide.answer('Can I reach 90% attendance in Linear Algebra?', mockStudentData);
    expect(result.answer).toContain('30 consecutive classes');
  });
  it('asks for a course when the subject is unknown', () => {
    expect(guide.answer('What is my biology attendance?', mockStudentData).title).toBe('Choose a subject');
  });
  it('can summarize a snapshot with no attendance records', () => {
    expect(guide.answer('Summary', { ...mockStudentData, attendance: [] }).answer).toContain('No attendance');
  });
  it('does not fabricate unknown information', () => { const result = guide.answer('Tell me everything', mockStudentData); expect(result.title).toBe('Academic snapshot'); expect(result.evidence).toContain('subjects'); });
});
