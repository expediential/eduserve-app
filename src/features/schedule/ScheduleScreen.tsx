import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState, Screen, SectionTitle, styles } from '@/src/ui/components';
import { classesOnDay } from '@/src/domain/timetable';
import { dayName } from '@/src/domain/dates';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export function ScheduleScreen() {
  const { colors } = useTheme();
  const { data, loading, error, reload } = useStudentData();
  const today = new Date().getDay();
  const [day, setDay] = useState(today);
  if (loading) return <LoadingState label="Loading timetable…" />;
  if (error || !data) return <ErrorState onRetry={reload} />;
  const entries = classesOnDay(data.timetable, day);
  return <Screen><ScrollView contentContainerStyle={styles.content}>
    <Text accessibilityRole="header" style={[s.title, { color: colors.text }]}>Timetable</Text>
    <Text style={{ color: colors.muted }}>Weekly teaching schedule · Semester {data.profile.semester}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.days}>
      {[1, 2, 3, 4, 5, 6, 0].map(value => <Pressable key={value} onPress={() => setDay(value)} accessibilityRole="button"
        accessibilityLabel={dayName(value)} accessibilityState={{ selected: value === day }}
        style={[s.day, { backgroundColor: value === day ? colors.accentSoft : colors.surface, borderColor: value === day ? colors.accent : colors.border }]}>
        <Text style={{ color: value === day ? colors.accent : colors.text, fontWeight: '700' }}>{dayName(value).slice(0, 3)}</Text>
      </Pressable>)}
    </ScrollView>
    <SectionTitle title={dayName(day) + (day === today ? ' · Today' : '')} action={day !== today ? 'Today' : undefined} onAction={() => setDay(today)} />
    {entries.length > 0 && <Text style={{ color: colors.muted, marginBottom: 10 }}>{entries.length} {entries.length === 1 ? 'class' : 'classes'} scheduled</Text>}
    {entries.length === 0 && <EmptyState title="No classes scheduled" detail="Select another day to see its timetable." />}
    {entries.map(entry => {
      const course = data.courses.find(item => item.id === entry.courseId);
      return <Card key={entry.id} style={s.classCard}>
        <View style={[s.time, { borderLeftColor: colors.accent }]}>
          <Text style={{ color: colors.accent, fontWeight: '700' }}>{entry.start} – {entry.end} · {entry.type}</Text>
          <Text style={[s.subject, { color: colors.text }]}>{course?.name ?? entry.courseId}</Text>
          <Text style={{ color: colors.muted }}>{[course?.room, course?.faculty].filter(Boolean).join(' · ')}</Text>
        </View>
      </Card>;
    })}
  </ScrollView></Screen>;
}
const s = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '800', marginTop: 20, marginBottom: 6 },
  days: { gap: 8, paddingTop: 22 },
  day: { minHeight: 46, minWidth: 50, paddingHorizontal: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  classCard: { marginBottom: 10 },
  time: { paddingLeft: 12, borderLeftWidth: 3, gap: 5 },
  subject: { fontSize: 18, fontWeight: '700' },
});
