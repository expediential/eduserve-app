import { expect, it } from 'vitest';
import { signInMessage } from '../src/services/signInMessage';

it.each([
  [{ code: '10' }, 'registration'],
  [{ code: 'PLAY_SERVICES_NOT_AVAILABLE' }, 'Play services'],
  [new Error('Network request failed'), 'connection'],
  [new Error('Choose your university-managed Google account.'), 'account picker'],
  [new Error('admin_policy_enforced'), 'administrator'],
])('gives actionable sign-in feedback for %o', (error, action) => {
  expect(signInMessage(error)).toContain(action);
});

it('keeps provider details out of unknown errors', () => {
  expect(signInMessage(new Error('provider diagnostic: PRIVATE'))).not.toContain('PRIVATE');
});
