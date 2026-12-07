import { expect, it } from 'vitest';
import { initials } from '../src/domain/profile';

it('uses the first and last name despite extra whitespace', () => {
  expect(initials('  Anna   Mary Joseph ')).toBe('AJ');
});
it('handles a single name and an empty display name', () => {
  expect(initials('élise')).toBe('É');
  expect(initials('  ')).toBe('•');
});
