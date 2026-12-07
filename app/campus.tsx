import { Pressable, ScrollView, Text } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '@/src/services/authProvider';
import { Card, Screen, styles } from '@/src/ui/components';
import { PortalButton } from '@/src/ui/PortalButton';
import { StudyNote } from '@/src/ui/StudyNote';
import { useTheme } from '@/src/ui/theme';

export default function CampusAccount() {
  const { session, signOut } = useAuth();
  const { colors } = useTheme();
  if (session?.mode !== 'campus') return null;
  return <Screen><ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.content, { gap: 16 }]}>
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 32, fontWeight: '800' }}>Campus account</Text>
    <Card>
      <Text style={{ color: colors.positive, fontWeight: '700' }}>University email verified</Text>
      <Text selectable style={{ color: colors.text, fontSize: 20, marginTop: 8 }}>{session.email}</Text>
    </Card>
    <Text style={{ color: colors.muted, lineHeight: 22 }}>View your attendance, marks and fees in EduServe. The portal may ask you to sign in again.</Text>
    <PortalButton />
    <Link href="/planner" style={{ paddingVertical: 12, color: colors.accent, fontSize: 16, fontWeight: '700' }}>Open student planner</Link>
    <StudyNote key={session.subject} storageKey={'karunya.campus.note.' + session.subject} />
    <Pressable accessibilityRole="button" onPress={signOut} style={{ minHeight: 48, justifyContent: 'center' }}>
      <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '700' }}>Sign out of Karunya One</Text>
    </Pressable>
  </ScrollView></Screen>;
}
