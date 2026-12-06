import { describe, expect, it } from 'vitest';
import { campusProfileEmail } from '../src/services/googleCampusProfile';

describe('Google campus profile', () => {
  const profile = { sub: '123', email: 'student@karunya.edu.in', email_verified: true, hd: 'karunya.edu.in' };
  it('displays the verified profile for the selected Google account', () => {
    expect(campusProfileEmail(profile, '123')).toBe(profile.email);
  });
  it.each([{ hd: '' }, { hd: 'other.example' }, { hd: 'karunya.edu.in.example' },
    { email_verified: false }, { sub: '456' }])('rejects an unverified campus identity %o', change => {
    expect(() => campusProfileEmail({ ...profile, ...change }, '123')).toThrow();
  });
});
