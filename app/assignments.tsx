import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Badge, Card, EmptyState, ErrorState, LoadingState, Screen, styles } from '@/src/ui/components';
import { daysUntil, formatDate, formatDueDate } from '@/src/domain/dates';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export default function Assignments() {
  const { data, error, loading, reload } = useStudentData(); const { colors } = useTheme();
  const [submitted, setSubmitted] = useState(false);
  if (loading) return <LoadingState />; if (error || !data) return <ErrorState onRetry={() => void reload()} />;
  const assignments = data.assignments.filter((item) => item.status === (submitted ? 'submitted' : 'pending')).sort((a, b) => a.due.localeCompare(b.due));
  return <Screen><ScrollView contentContainerStyle={styles.content}><Text style={[title, { color: colors.text }]}>Assignments</Text><Text style={{ color: colors.muted }}>Deadlines from your current demo snapshot.</Text><Pressable accessibilityRole="switch" accessibilityLabel="Show submitted assignments" accessibilityState={{checked: submitted}} onPress={() => setSubmitted(!submitted)} style={{paddingVertical:14}}><Text style={{color:colors.accent}}>{submitted ? 'Showing submitted · View pending' : 'Showing pending · View submitted'}</Text></Pressable>{assignments.length ? assignments.map((item) => { const course = data.courses.find((value) => value.id === item.courseId); return <Card key={item.id} style={{ marginTop: 14 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>{item.title}</Text><Text style={{ color: colors.muted, marginTop: 5 }}>{course?.name ?? item.courseId}</Text></View><Badge label={!submitted && daysUntil(item.due) < 0 ? 'OVERDUE' : item.status.toUpperCase()} tone={submitted ? 'good' : daysUntil(item.due) < 0 ? 'danger' : 'warning'} /></View><Text style={{ color: colors.muted, marginTop: 15 }}>{submitted ? 'Deadline · ' + formatDate(item.due) : formatDueDate(item.due) + (daysUntil(item.due) < 0 ? ' · ' + formatDate(item.due) : '')}</Text></Card>; }) : <EmptyState title={submitted ? "No submitted assignments" : "No pending assignments"} detail="No coursework with this status in your snapshot." />}</ScrollView></Screen>;
}
const title = { fontSize: 30, fontWeight: '900' as const, letterSpacing: -.8, paddingTop: 19 };
