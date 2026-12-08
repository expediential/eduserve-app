import { useState } from 'react';
import { disableOfflineAccount, enableOfflineAccount } from '@/src/services/offlineAccount';
import { Pressable, ScrollView, Text } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '@/src/services/authProvider';
import { Card, Screen, styles } from '@/src/ui/components';
import { CampusRecords } from '@/src/ui/CampusRecords';
import { PortalButton } from '@/src/ui/PortalButton';
import { StudyNote } from '@/src/ui/StudyNote';
import { useTheme } from '@/src/ui/theme';

export default function CampusAccount() {
  const { session, signOut, offlineAvailable, refreshOffline } = useAuth();
  const { colors } = useTheme();
  const [changing,setChanging] = useState(false);
  const [message,setMessage] = useState('');
  if (!session || session.mode === 'demo') return null;
  const offline = session.mode === 'offline';
  async function changeOfflineAccess(enable: boolean) {
    if (changing || session?.mode !== 'campus') return;
    setChanging(true);
    try {
      if (enable) await enableOfflineAccount(session);
      else await disableOfflineAccount();
      await refreshOffline();
      setMessage(enable ? 'This phone can now unlock your records offline.' : 'Offline unlock disabled.');
    } catch { setMessage('Could not change offline access. Check that biometrics are enabled on this phone.'); }
    finally { setChanging(false); }
  }
  return <Screen><ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.content, { gap: 16 }]}>
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 32, fontWeight: '800' }}>My campus</Text>
    <Card>
      <Text style={{ color: colors.positive, fontWeight: '700' }}>{offline ? 'Saved account · offline' : 'University email verified'}</Text>
      <Text selectable style={{ color: colors.text, fontSize: 20, marginTop: 8 }}>{session.email}</Text>
    </Card>
    <CampusRecords key={session.subject} subject={session.subject} email={session.email} readOnly={offline} />
    {!offline && <PortalButton />}
    <Link href="/planner" style={{ paddingVertical: 12, color: colors.accent, fontSize: 16, fontWeight: '700' }}>Open student planner</Link>
    {!offline && <StudyNote key={session.subject} storageKey={'karunya.campus.note.' + session.subject} />}
    {!offline && <Card>
      <Text style={{color:colors.text,fontWeight:'700'}}>Offline access</Text>
      <Text style={{color:colors.muted,marginVertical:8}}>Use this phone’s biometrics to reopen saved records without Google. One account can be linked at a time.</Text>
      <Pressable accessibilityRole="button" disabled={changing} onPress={()=>void changeOfflineAccess(true)} style={{paddingVertical:12}}>
        <Text style={{color:colors.accent}}>Enable for this account</Text>
      </Pressable>
      {offlineAvailable && <Pressable accessibilityRole="button" disabled={changing} onPress={()=>void changeOfflineAccess(false)} style={{paddingVertical:12}}>
        <Text style={{color:colors.accent}}>Disable offline unlock on this phone</Text>
      </Pressable>}
      {!!message && <Text accessibilityLiveRegion="polite" style={{color:colors.muted}}>{message}</Text>}
    </Card>}
    <Pressable accessibilityRole="button" onPress={signOut} style={{ minHeight: 48, justifyContent: 'center' }}>
      <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '700' }}>Sign out of Karunya One</Text>
    </Pressable>
  </ScrollView></Screen>;
}
