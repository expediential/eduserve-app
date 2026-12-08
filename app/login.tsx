import { useState } from 'react';
import { Link } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/src/services/authProvider';
import { campusSignInAvailable } from '@/src/services/campusAccount';
import { Screen } from '@/src/ui/components';
import { PortalButton } from '@/src/ui/PortalButton';
import { useTheme } from '@/src/ui/theme';

export default function LoginScreen() {
  const { colors, scheme } = useTheme();
  const { ready, busy, locked, enter, enterCampus, enterOffline, offlineAvailable, error } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const disabled = !ready || busy;
  const foreground = scheme === 'light' ? '#fff' : colors.bg;
  return <Screen><ScrollView contentContainerStyle={s.page}>
    <Text style={[s.brand, { color: colors.accent }]}>Karunya One</Text>
    <View style={s.main}>
      <Text accessibilityRole="header" style={[s.title, { color: colors.text }]}>Campus sign-in</Text>
      <Text style={[s.body, { color: colors.muted }]}>Use your college Google account to open your saved records and study notes.</Text>
      {campusSignInAvailable && <Pressable accessibilityRole="button" accessibilityState={{ disabled, busy }} disabled={disabled}
        onPress={() => void enterCampus()} style={({ pressed }) => [s.primary, { backgroundColor: colors.accent, opacity: pressed || disabled ? 0.75 : 1 }]}>
        {busy && !showDemo && <ActivityIndicator color={foreground} />}
        <Text style={[s.buttonText, { color: foreground }]}>Sign in with Google</Text>
      </Pressable>}
      {offlineAvailable && <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void enterOffline()} style={s.secondary}>
        <Text style={{color:colors.accent,fontWeight:'700'}}>Unlock saved records offline</Text>
      </Pressable>}
      {!!error && <Text selectable accessibilityRole="alert" accessibilityLiveRegion="polite" style={[s.body, { color: colors.danger }]}>{error}</Text>}
      <View style={[s.records, { borderColor: colors.border }]}>
        <Text style={[s.subtitle, { color: colors.text }]}>Student records</Text>
        <Text style={[s.body, { color: colors.muted }]}>After signing in, you can import a copy of your EduServe dashboard or fee receipts.</Text>
        <PortalButton />
        <Link href="/planner" style={[s.body, { color: colors.accent, paddingVertical: 12, fontWeight: '700' }]}>Open student planner</Link>
      </View>
    </View>
    {__DEV__ && <View style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: showDemo }} onPress={() => setShowDemo(!showDemo)} style={s.secondary}>
        <Text style={{ color: colors.muted, fontWeight: '600' }}>{showDemo ? 'Hide sample workspace' : 'Explore with sample data'}</Text>
      </Pressable>
      {showDemo && <View style={[s.sample, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[s.body, { color: colors.muted }]}>Preview the timetable and academic tools with fictional records.</Text>
        <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void enter()} style={s.secondary}>
          <Text style={{ color: colors.accent, fontWeight: '700' }}>{locked ? 'Unlock demo workspace' : 'Open demo workspace'}</Text>
        </Pressable>
        {!locked && Platform.OS !== 'web' && <Pressable accessibilityRole="button" disabled={disabled} onPress={() => void enter(true)} style={s.secondary}>
          <Text style={{ color: colors.accent }}>Enable device unlock for demo</Text>
        </Pressable>}
      </View>}
    </View>}
  </ScrollView></Screen>;
}
const s = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 26, paddingTop: 28, paddingBottom: 24, gap: 24, width: '100%', maxWidth: 500, alignSelf: 'center' },
  brand: { fontWeight: '800', fontSize: 20, letterSpacing: -0.6 },
  main: { flexGrow: 1, justifyContent: 'center', gap: 12 },
  title: { fontSize: 38, lineHeight: 46, fontWeight: '800', letterSpacing: -1.4 },
  subtitle: { fontWeight: '700', fontSize: 19 }, body: { fontSize: 15, lineHeight: 23 },
  records: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 16, paddingTop: 24, gap: 10 },
  primary: { minHeight: 54, marginTop: 8, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  buttonText: { fontSize: 16, fontWeight: '700' }, secondary: { minHeight: 44, justifyContent: 'center' },
  sample: { gap: 4, borderWidth: 1, padding: 16, borderRadius: 14 },
});
