import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { attendancePlan } from '@/src/domain/studentPlanner';
import { Card, Screen } from '@/src/ui/components';
import { useTheme } from '@/src/ui/theme';

function NumberField({ label, value, change }: { label: string; value: string; change: (v: string) => void }) {
  const { colors } = useTheme();
  return <View style={{ gap: 4 }}>
    <Text style={{ color: colors.muted }}>{label}</Text>
    <TextInput accessibilityLabel={label} keyboardType="number-pad" value={value} onChangeText={change}
      style={[s.input, { color: colors.text, backgroundColor: colors.elevated }]} />
  </View>;
}

export default function Planner() {
  const { colors } = useTheme();
  const [present, setPresent] = useState('');
  const [total, setTotal] = useState('');
  const [target, setTarget] = useState('75');
  const plan = attendancePlan(present, total, target);
  return <Screen><ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={s.page}>
    <Text accessibilityRole="header" style={[s.title, { color: colors.text }]}>Student planner</Text>
    <Text style={{ color: colors.muted, lineHeight: 22 }}>Use the figures from your student portal. Your entries stay on this screen.</Text>
    <Card style={s.card}>
      <Text accessibilityRole="header" style={[s.heading, { color: colors.text }]}>Attendance target</Text>
      <NumberField label="Classes attended" value={present} change={setPresent} />
      <NumberField label="Classes held" value={total} change={setTotal} />
      <NumberField label="Your target (%)" value={target} change={setTarget} />
      {!!plan && <Text accessibilityLiveRegion="polite" style={[s.result, { color: colors.text }]}>{plan}</Text>}
    </Card>
  </ScrollView></Screen>;
}

const s = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingBottom: 32, gap: 14, width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: { fontSize: 32, fontWeight: '800' }, heading: { fontSize: 20, fontWeight: '700' },
  card: { gap: 12 }, input: { minHeight: 46, paddingHorizontal: 12, borderRadius: 10, fontSize: 18 },
  result: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
});
