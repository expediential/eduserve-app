import { expect, it } from 'vitest';
import { attendancePlan } from '../src/domain/studentPlanner';

it('waits for complete input and catches invalid attendance counts', () => {
  expect(attendancePlan('', '20', '75')).toBe('');
  expect(attendancePlan('20', '19', '75')).toMatch(/cannot exceed/);
  expect(attendancePlan('1.5', '20', '75')).toMatch(/whole numbers/);
});

it('distinguishes recovery, safe absences and an unreachable target', () => {
  expect(attendancePlan('7', '10', '75')).toMatch(/next 2 classes/);
  expect(attendancePlan('9', '10', '75')).toMatch(/miss 2 more classes/);
  expect(attendancePlan('7', '10', '100')).toMatch(/out of reach/);
  expect(attendancePlan('0', '0', '75')).toMatch(/next 1 class/);
});
