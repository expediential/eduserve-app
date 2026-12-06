import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { assessmentPercentage, markTarget } from '@/src/domain/academic';
import { Card, EmptyState, ErrorState, LoadingState, Screen, SectionTitle, styles } from '@/src/ui/components';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export default function Marks() {
  const { data, error, loading, reload } = useStudentData();
  const { colors } = useTheme();
  const [target, setTarget] = useState('80');
  const [maximum, setMaximum] = useState('25');
  const [selection, setSelection] = useState('');
  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState onRetry={reload} />;
  const records = data.marks.filter(record => record.assessments.length > 0);
  const selected = records.find(record => record.courseId === selection) ?? records[0];
  const courseName = (id: string) => data.courses.find(course => course.id === id)?.name ?? id;
  const goal = Number(target);
  const future = Number(maximum);
  const valid = target.trim() !== '' && Number.isFinite(goal) && goal >= 0 && goal <= 100 &&
    Number.isSafeInteger(future) && future > 0;
  const result = selected && valid ? markTarget(
    selected.assessments.reduce((sum, item) => sum + item.score, 0),
    selected.assessments.reduce((sum, item) => sum + item.max, 0), future, goal
  ) : null;
  return <Screen><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 20 }}>Marks</Text>
    {!records.length && <EmptyState title="No assessments recorded" detail="Your scores will appear when a subject has graded work." />}
    {records.map(record => <Card key={record.courseId} style={{ marginTop: 14, gap: 8 }}>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 17 }}>{courseName(record.courseId)} · {assessmentPercentage(record.assessments)}%</Text>
      {record.assessments.map((item, index) => <View key={index} style={{ flexDirection: 'row', gap: 12 }}>
        <Text style={{ color: colors.muted, flex: 1 }}>{item.name}</Text>
        <Text style={{ color: colors.text }}>{item.score} / {item.max}</Text>
      </View>)}
    </Card>)}
    {selected && <><SectionTitle title="Target calculator" /><Card style={{ gap: 12 }}>
      <Text style={{ color: colors.text }}>Choose a subject</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {records.map(record => <Pressable key={record.courseId} accessibilityRole="button"
          accessibilityState={{ selected: selected.courseId === record.courseId }} onPress={() => setSelection(record.courseId)}
          style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: record.courseId === selected.courseId ? colors.accentSoft : colors.elevated }}>
          <Text style={{ color: colors.text }}>{courseName(record.courseId)}</Text>
        </Pressable>)}
      </View>
      {[{ label: 'Target percentage', value: target, change: setTarget }, { label: 'Next assessment maximum', value: maximum, change: setMaximum }].map(field =>
        <View key={field.label} style={{ gap: 4 }}>
          <Text style={{ color: colors.muted }}>{field.label}</Text>
          <TextInput accessibilityLabel={field.label} value={field.value} onChangeText={field.change} keyboardType="numeric"
            style={{ backgroundColor: colors.elevated, color: colors.text, padding: 12, borderRadius: 10, minHeight: 44 }} />
        </View>)}
      <Text accessibilityLiveRegion="polite" style={{ color: colors.text }}>
        {result ? result.achievable ? `Score ${result.needed} / ${future} on the next assessment to finish at or above ${goal}%.`
          : `A perfect score of ${future} / ${future} would still leave this subject below ${goal}%.`
          : 'Enter a percentage from 0 to 100 and a positive whole-number maximum.'}
      </Text>
    </Card></>}
  </ScrollView></Screen>;
}
