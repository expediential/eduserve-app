import { beforeEach, expect, it, vi } from 'vitest';
const secure = vi.hoisted(() => ({
  getItemAsync: vi.fn(), setItemAsync: vi.fn(), deleteItemAsync: vi.fn(),
  canUseBiometricAuthentication: vi.fn(), WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
}));
vi.mock('expo-secure-store', () => secure);
vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));
import { enableOfflineAccount, openOfflineAccount } from '../src/services/offlineAccount';

beforeEach(() => vi.resetAllMocks());
it('requires protected storage before enabling offline access', async () => {
  secure.canUseBiometricAuthentication.mockReturnValue(true);
  secure.setItemAsync.mockRejectedValueOnce(new Error('locked'));
  await expect(enableOfflineAccount({mode:'campus',subject:'id',email:'student@example.edu',expiresAt:1})).rejects.toThrow();
  expect(secure.setItemAsync).toHaveBeenCalledTimes(1);
  expect(secure.setItemAsync.mock.calls[0][2]).toMatchObject({requireAuthentication:true});
});
it('does not restore an offline identity from the unprotected flag alone', async () => {
  secure.getItemAsync.mockResolvedValueOnce('on').mockResolvedValueOnce(null);
  await expect(openOfflineAccount()).rejects.toThrow();
  expect(secure.getItemAsync.mock.calls[1][1]).toMatchObject({requireAuthentication:true});
});
it('grants a local-only session after unlocking the linked identity', async () => {
  secure.getItemAsync.mockResolvedValueOnce('on').mockResolvedValueOnce(JSON.stringify({subject:'one',email:'student@example.edu'}));
  expect(await openOfflineAccount()).toMatchObject({mode:'offline',subject:'one',email:'student@example.edu'});
});

