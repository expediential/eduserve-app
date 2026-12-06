import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from './theme';

const portal = 'https://studentportal.eduserve.app/';

export function PortalButton() {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);

  async function open() {
    setFailed(false);
    try { await Linking.openURL(portal); } catch { setFailed(true); }
  }

  return <View>
    <Pressable accessibilityRole="link" accessibilityHint="Opens the official EduServe website in your browser"
      onPress={open} style={({ pressed }) => [s.link, { backgroundColor: colors.accentSoft, opacity: pressed ? 0.75 : 1 }]}>
      <Text style={[s.label, { color: colors.accent }]}>Open student portal</Text>
      <Text accessible={false} style={{ color: colors.accent, fontSize: 20 }}>↗</Text>
    </Pressable>
    {failed && <Text accessibilityRole="alert" selectable style={{ color: colors.text, marginTop: 8 }}>
      Open {portal} in your browser to continue.
    </Text>}
  </View>;
}

const s = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 48, borderRadius: 12 },
  label: { flexShrink: 1, fontWeight: '700', fontSize: 16 },
});
