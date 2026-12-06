import { Fragment } from 'react';
import { ScrollView, Text } from 'react-native';
import { semesterAgenda } from '@/src/domain/agenda';
import { formatDate } from '@/src/domain/dates';
import { Card, EmptyState, ErrorState, LoadingState, Screen, SectionTitle, styles } from '@/src/ui/components';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export default function Calendar() {
  const { data, error, loading, reload } = useStudentData();
  const { colors } = useTheme();
  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState onRetry={reload} />;
  const agenda = semesterAgenda(data);
  return <Screen><ScrollView contentContainerStyle={styles.content}>
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 20 }}>Academic calendar</Text>
    {!agenda.length && <EmptyState title="No dates recorded" detail="Scheduled exams, assignments and campus events appear here." />}
    {agenda.map((item, index) => <Fragment key={item.id}>
      {item.date.slice(0, 7) !== agenda[index - 1]?.date.slice(0, 7) &&
        <SectionTitle title={formatDate(item.date, { month: 'long', year: 'numeric' })} />}
      <Card style={{ gap: 5, marginBottom: 10 }}>
        <Text style={{ color: colors.accent, fontWeight: '700' }}>{formatDate(item.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {item.kind}</Text>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{item.title}</Text>
        <Text style={{ color: colors.muted }}>{item.detail}</Text>
      </Card>
    </Fragment>)}
  </ScrollView></Screen>;
}
