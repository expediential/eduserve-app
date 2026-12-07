import { Platform } from 'react-native';

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const backend = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, '');

export const campusSignInAvailable = Boolean(webClientId && (!backend || backend.startsWith('https://')) &&
  (Platform.OS === 'android' || (Platform.OS === 'ios' && iosClientId)));

export type CampusSession = { mode: 'campus'; subject: string; email: string; expiresAt: number };

export async function signInToCampus(): Promise<CampusSession | null> {
  if (!campusSignInAvailable) throw new Error('Campus account setup is incomplete.');
  // Loading the native module on demand keeps the portal and demo available in Expo Go.
  const { GoogleSignin, isSuccessResponse } = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId, iosClientId });
  if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await GoogleSignin.signIn();
  if (!isSuccessResponse(result)) return null;
  try {
    if (!result.data.idToken) throw new Error('Google could not verify this account.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      if (!backend) {
        const { googleCertificates, verifyGoogleIdentity } = await import('./googleIdentity');
        const certificates = await googleCertificates(controller.signal);
        const identity = verifyGoogleIdentity(result.data.idToken, certificates, webClientId!, result.data.user.id);
        return { mode: 'campus', subject: result.data.user.id, ...identity };
      }
      const response = await fetch(backend + '/api/auth/me', {
        headers: { Authorization: 'Bearer ' + result.data.idToken },
        signal: controller.signal,
      });
      if (response.status === 403) throw new Error('Choose your university-managed Google account.');
      if (!response.ok) throw new Error('Campus verification is unavailable. Try again shortly.');
      const identity = await response.json();
      if (typeof identity.email !== 'string' || !identity.email || !Number.isSafeInteger(identity.expiresAt) ||
        identity.expiresAt * 1000 <= Date.now()) throw new Error('Sign in again to verify your account.');
      return { mode: 'campus', subject: result.data.user.id, email: identity.email, expiresAt: identity.expiresAt * 1000 };
    } finally {
      clearTimeout(timeout);
    }
  } finally {
    // The app only needs this identity check. Release the local SDK account selection.
    await GoogleSignin.signOut().catch(() => {});
  }
}
