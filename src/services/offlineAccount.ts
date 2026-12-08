import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { CampusSession } from './campusAccount';

const key = 'karunya.offline.profile.v1';
const marker = 'karunya.offline.enabled.v1';
const options = {
  requireAuthentication: true,
  keychainService: 'karunya.offline.records',
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  authenticationPrompt: 'Unlock saved campus records',
};
export type OfflineSession = { mode: 'offline'; email: string; subject: string; expiresAt: number };

export async function hasOfflineAccount() {
  return Platform.OS !== 'web' && (await SecureStore.getItemAsync(marker)) === 'on';
}

export async function enableOfflineAccount(session: CampusSession) {
  if (!SecureStore.canUseBiometricAuthentication()) throw new Error('Set up biometrics on this phone first.');
  await SecureStore.setItemAsync(key, JSON.stringify({subject:session.subject,email:session.email}), options);
  await SecureStore.setItemAsync(marker,'on');
}

export async function disableOfflineAccount() {
  await SecureStore.deleteItemAsync(key,options);
  await SecureStore.deleteItemAsync(marker);
}

export async function openOfflineAccount(): Promise<OfflineSession> {
  if (!await hasOfflineAccount()) throw new Error('Offline access is unavailable.');
  const raw = await SecureStore.getItemAsync(key,options);
  if (!raw) throw new Error('Sign in online to enable offline access again.');
  const value = JSON.parse(raw);
  if (typeof value.subject !== 'string' || !value.subject || typeof value.email !== 'string' || !value.email) throw new Error('Invalid offline profile.');
  return {mode:'offline',subject:value.subject,email:value.email,expiresAt:Date.now()+15*60*1000};
}

