import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/src/services/authProvider';
import { Screen } from '@/src/ui/components';
import { useTheme } from '@/src/ui/theme';
import { mockStudentData } from '@/src/data/mockStudentProvider';
import { campusSignInAvailable } from '@/src/services/campusAccount';
import { PortalButton } from '@/src/ui/PortalButton';

export default function LoginScreen() {
  const { colors, scheme } = useTheme();
  const { ready, busy, locked, enter, enterCampus, error } = useAuth();
  const disabled = busy || !ready;
  return <Screen><ScrollView contentContainerStyle={s.page}>
    <Text style={[s.brand, { color: colors.accent }]}>KARUNYA ONE</Text>
    <View style={s.intro}>
      <Text accessibilityRole="header" style={[s.heading, { color: colors.text }]}>
        Welcome to Karunya One
      </Text>
      <Text style={[s.body, { color: colors.muted }]}>Choose how you want to access your workspace.</Text>
    </View>
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text accessibilityRole="header" style={[s.name, { color: colors.text }]}>University account</Text>
      <Text style={[s.body, { color: colors.muted }]}>
        {campusSignInAvailable ? 'Verify your college Google account to open your campus profile.' :
          'Sign in to EduServe in your browser for your own attendance, marks and fees.'}
      </Text>
      {campusSignInAvailable && <Pressable accessibilityRole="button" accessibilityState={{ disabled, busy }} disabled={disabled}
        onPress={() => void enterCampus()} style={({ pressed }) => [s.primary, { backgroundColor: colors.accent, opacity: pressed || disabled ? 0.7 : 1 }]}>
        <Text style={[s.action, { color: scheme === 'dark' ? colors.bg : '#fff' }]}>Sign in with Google</Text>
      </Pressable>}
      <PortalButton />
    </View>
    {!!error && <Text accessibilityRole="alert" style={[s.body, { color: colors.danger }]}>{error}</Text>}
    <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text accessibilityRole="header" style={[s.name, { color: colors.text }]}>Explore the demo</Text>
      <Text style={[s.body, { color: colors.muted }]}>Try the timetable and attendance tools with a fictional student profile for {mockStudentData.profile.name}.</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled, busy }} disabled={disabled} onPress={() => void enter()}
        style={({ pressed }) => [s.primary, { backgroundColor: colors.accent, opacity: pressed || disabled ? 0.7 : 1 }]}>
        {disabled ? <ActivityIndicator accessibilityLabel="Preparing workspace" color={scheme === 'dark' ? colors.bg : '#fff'} /> :
          <Text style={[s.action, { color: scheme === 'dark' ? colors.bg : '#fff' }]}>{locked ? 'Unlock workspace' : 'Open demo workspace'}</Text>}
      </Pressable>
      {!locked && Platform.OS !== 'web' && <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void enter(true)} style={s.secondary}>
        <Text style={[s.action, { color: colors.accent }]}>Enable device unlock</Text>
      </Pressable>}
    </View>
  </ScrollView></Screen>;
}
const s = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 36, gap: 24 },
  brand: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  intro: { marginTop: 28, gap: 10 },
  heading: { fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  body: { fontSize: 15, lineHeight: 22 },
  card: { borderWidth: 1, borderRadius: 18, padding: 20, gap: 8 },
  name: { fontSize: 23, fontWeight: '700', marginTop: 6 },
  primary: { minHeight: 52, marginTop: 16, padding: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  secondary: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  action: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
