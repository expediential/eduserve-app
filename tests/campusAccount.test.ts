import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  configure: vi.fn(), hasPlayServices: vi.fn(), signIn: vi.fn(), signOut: vi.fn(),
}));
const identity = vi.hoisted(() => ({ googleCertificates: vi.fn(), verifyGoogleIdentity: vi.fn() }));
vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));
vi.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: sdk, isSuccessResponse: (value: { type: string }) => value.type === 'success',
}));
vi.mock('../src/services/googleIdentity', () => identity);

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.stubEnv('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID', 'test-audience');
  vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', '');
  sdk.signOut.mockResolvedValue(undefined);
  sdk.signIn.mockResolvedValue({ type: 'success', data: { idToken: 'test-identity', user: { id: 'student' } } });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('uses the token from the native picker and returns the verified account', async () => {
  const verified = { email: 'student@karunya.edu', expiresAt: Date.now() + 60000 };
  identity.googleCertificates.mockResolvedValue({ fixture: 'cert' });
  identity.verifyGoogleIdentity.mockReturnValue(verified);
  const { signInToCampus } = await import('../src/services/campusAccount');
  expect(await signInToCampus()).toEqual({ ...verified, mode: 'campus', subject: 'student' });
  expect(identity.verifyGoogleIdentity).toHaveBeenCalledWith('test-identity', { fixture: 'cert' }, 'test-audience', 'student');
  expect(sdk.signOut).toHaveBeenCalledOnce();
});

it('handles a closed picker without opening a workspace', async () => {
  sdk.signIn.mockResolvedValue({ type: 'cancelled' });
  const { signInToCampus } = await import('../src/services/campusAccount');
  expect(await signInToCampus()).toBeNull();
  expect(identity.googleCertificates).not.toHaveBeenCalled();
});

it('releases the account selection after a rejected identity check', async () => {
  identity.googleCertificates.mockRejectedValue(new Error('Offline'));
  const { signInToCampus } = await import('../src/services/campusAccount');
  await expect(signInToCampus()).rejects.toThrow('Offline');
  expect(sdk.signOut).toHaveBeenCalledOnce();
});

it('honors a backend rejection when server verification is configured', async () => {
  vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'https://backend.example.test');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }));
  const { signInToCampus } = await import('../src/services/campusAccount');
  await expect(signInToCampus()).rejects.toThrow('Choose your university');
  expect(identity.googleCertificates).not.toHaveBeenCalled();
  expect(sdk.signOut).toHaveBeenCalledOnce();
});
