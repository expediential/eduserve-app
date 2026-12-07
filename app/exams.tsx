import { Fragment } from 'react';
import { ScrollView, Text } from 'react-native';
import { examSchedule } from '@/src/domain/exams';
import { examCountdown, formatDate } from '@/src/domain/dates';
import { Card, EmptyState, ErrorState, LoadingState, Screen, SectionTitle, styles } from '@/src/ui/components';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export default function Exams() {
  const { data, loading, error, reload } = useStudentData();
  const { colors } = useTheme();
  if (loading) return <LoadingState label="Loading examinations…" />;
  if (!data || error) return <ErrorState onRetry={reload} />;
  const { upcoming, past } = examSchedule(data.exams);
  return <Screen><ScrollView contentContainerStyle={styles.content}>
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 20 }}>Examinations</Text>
    {['Upcoming', 'Past'].map(section => {
      const entries = section === 'Upcoming' ? upcoming : past;
      if (section === 'Past' && !entries.length) return null;
      return <Fragment key={section}><SectionTitle title={section} />{entries.length === 0 &&
          <EmptyState title="No upcoming exams" detail="Your recorded exam schedule is up to date with this snapshot." />}
          {entries.map(exam => {
            const course = data.courses.find(item => item.id === exam.courseId);
            return <Card key={exam.id} style={{ marginBottom: 12, gap: 6 }}>
            <Text style={{ color: colors.accent, fontWeight: '700' }}>{exam.type} · {section === 'Upcoming' ? examCountdown(exam.date) : formatDate(exam.date)}</Text>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{course?.name ?? exam.courseId}</Text>
            {!!course?.code && <Text selectable style={{ color: colors.muted }}>{course.code}</Text>}
            <Text style={{ color: colors.text }}>{section === 'Upcoming' ? formatDate(exam.date) + ' · ' : ''}{exam.time}</Text>
            <Text style={{ color: colors.muted }}>{exam.venue} · {exam.seat.trim() ? 'Seat ' + exam.seat : 'Seat pending'}</Text>
          </Card>; })}</Fragment>;
    })}
  </ScrollView></Screen>;
}
