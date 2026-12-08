import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/src/services/authProvider';
import { ThemeProvider, useTheme } from '@/src/ui/theme';
import { StudentSnapshotProvider } from '@/src/ui/useStudentData';

function RootNavigator() {
  const { scheme, colors } = useTheme();
  const { session } = useAuth();
  return <StudentSnapshotProvider>
    <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    <Stack screenOptions={({ route }) => ({
      headerShown: !['login', 'campus', '(tabs)'].includes(route.name),
      headerTitle: '', headerBackButtonDisplayMode: 'minimal',
      headerTintColor: colors.accent, headerStyle: { backgroundColor: colors.bg }, headerShadowVisible: false,
      contentStyle: { backgroundColor: colors.bg },
    })}>
      <Stack.Protected guard={!session}><Stack.Screen name="login" /></Stack.Protected>
      <Stack.Protected guard={session?.mode === 'campus' || session?.mode === 'offline'}><Stack.Screen name="campus" /></Stack.Protected>
      <Stack.Protected guard={session?.mode === 'demo'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="assistant" />
        <Stack.Screen name="assignments" />
        <Stack.Screen name="attendance" />
        <Stack.Screen name="calendar" />
        <Stack.Screen name="courses" />
        <Stack.Screen name="events" />
        <Stack.Screen name="exams" />
        <Stack.Screen name="fees" />
        <Stack.Screen name="marks" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="results" />
        <Stack.Screen name="search" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="student-id" />
      </Stack.Protected>
      <Stack.Screen name="planner" />
    </Stack>
  </StudentSnapshotProvider>;
}

export default function RootLayout() {
  return <SafeAreaProvider><ThemeProvider><AuthProvider><RootNavigator /></AuthProvider></ThemeProvider></SafeAreaProvider>;
}

/** A release fallback so an unexpected screen error is actionable, not a black screen. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return <View style={styles.errorScreen}>
    <Text style={styles.errorTitle}>Karunya One needs to restart</Text>
    <Text style={styles.errorBody}>We couldn’t open this screen. Try again; no student data has been sent or changed.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Try opening Karunya One again" onPress={retry} style={styles.errorButton}>
      <Text style={styles.errorButtonText}>Try again</Text>
    </Pressable>
    {__DEV__ && <Text selectable style={styles.debug}>{error.message}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  errorScreen: { flex: 1, backgroundColor: '#10141D', alignItems: 'center', justifyContent: 'center', padding: 28 },
  errorTitle: { color: '#F3F6FC', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  errorBody: { color: '#A4AEC0', textAlign: 'center', lineHeight: 21, marginTop: 10 },
  errorButton: { backgroundColor: '#9AAFFF', borderRadius: 12, minHeight: 48, paddingHorizontal: 20, justifyContent: 'center', marginTop: 22 },
  errorButtonText: { color: '#10141D', fontWeight: '900' },
  debug: { color: '#A4AEC0', fontSize: 11, marginTop: 20, textAlign: 'center' },
});
