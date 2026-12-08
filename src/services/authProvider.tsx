import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { mockStudentData } from '../data/mockStudentProvider';
import { CampusSession, signInToCampus } from './campusAccount';
import { signInMessage } from './signInMessage';

import { hasOfflineAccount, openOfflineAccount, type OfflineSession } from './offlineAccount';

type Session = { email: string; mode: 'demo' } | CampusSession | OfflineSession;
type AuthState = {
  session: Session | null;
  ready: boolean;
  locked: boolean;
  busy: boolean;
  error: string;
  enter: (enableLock?: boolean) => Promise<void>;
  enterCampus: () => Promise<void>;
  enterOffline: () => Promise<void>;
  offlineAvailable: boolean;
  refreshOffline: () => Promise<void>;
  signOut: () => void;
};
const Context = createContext<AuthState | null>(null);
const preferenceKey = 'karunya.demo.device-lock.v1';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [offlineAvailable,setOfflineAvailable] = useState(false);
  async function refreshOffline() {
    setOfflineAvailable(await hasOfflineAccount().catch(() => false));
  }
  useEffect(() => { void refreshOffline(); }, []);
  const pending = useRef(false);

  useEffect(() => {
    if (!session || session.mode === 'demo') return;
    function expire() {
      setSession(current => current && current.mode !== 'demo' && current.expiresAt <= Date.now() ? null : current);
    }
    const timer = setTimeout(expire, Math.max(0, session.expiresAt - Date.now()));
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') expire(); });
    return () => { clearTimeout(timer); subscription.remove(); };
  }, [session]);

  async function enterOffline() {
    if (!ready || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try { setSession(await openOfflineAccount()); }
    catch { setError('Offline unlock did not finish. Try again or sign in with Google.'); }
    finally { pending.current = false; setBusy(false); }
  }

  async function enterCampus() {
    if (!ready || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const identity = await signInToCampus();
      if (identity) setSession(identity);
      else setError('Sign-in closed before an account was selected. You can try again.');
    } catch (cause) {
      setError(signInMessage(cause));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const enabled = __DEV__ && Platform.OS !== 'web' && await SecureStore.getItemAsync(preferenceKey) === 'on';
        if (active) setLocked(enabled);
      } catch {
        if (active) {
          setLocked(true);
          setError('Could not read the device preference. Unlock to continue.');
        }
      } finally {
        if (active) setReady(true);
      }
    }
    void restore();
    return () => { active = false; };
  }, []);

  async function enter(enableLock = false) {
    if (!__DEV__ || pending.current || !ready) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      if (locked || enableLock) {
        if (await LocalAuthentication.getEnrolledLevelAsync() === LocalAuthentication.SecurityLevel.NONE) {
          setError('Set up a screen lock or biometrics on this phone first.');
          return;
        }
        const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Karunya One' });
        if (!result.success) {
          setError('Unlock did not finish. You can try again.');
          return;
        }
        if (enableLock) {
          await SecureStore.setItemAsync(preferenceKey, 'on');
          setLocked(true);
        }
      }
      setSession({ email: mockStudentData.profile.email, mode: 'demo' });
    } catch {
      setError('Device unlock is unavailable right now. Please try again.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <Context.Provider value={{ session, ready, locked, busy, error, enter, enterCampus, enterOffline, offlineAvailable, refreshOffline, signOut: () => setSession(null) }}>
    {children}
  </Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('AuthProvider is required');
  return value;
}
