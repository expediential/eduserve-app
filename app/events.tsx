import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Badge, Card, EmptyState, ErrorState, LoadingState, Screen, styles } from '@/src/ui/components';
import { formatDate } from '@/src/domain/dates';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export default function Events() {
  const { data, error, loading, reload } = useStudentData(); const { colors } = useTheme();
  const [category, setCategory] = useState('All');
  if (loading) return <LoadingState />; if (error || !data) return <ErrorState onRetry={() => void reload()} />;
  const events = data.events.filter(event => category === 'All' || event.category === category);
  return <Screen><ScrollView contentContainerStyle={styles.content}><Text style={[title, { color: colors.text }]}>Events</Text><Text style={{ color: colors.muted }}>Campus dates included in the demo data.</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{['All', 'Academic', 'Campus'].map(item =>
    <Pressable key={item} accessibilityRole="button" accessibilityState={{selected: item === category}} onPress={() => setCategory(item)} style={{padding:12, backgroundColor:item === category ? colors.accentSoft : colors.surface}}>
      <Text style={{color:colors.text}}>{item}</Text></Pressable>)}</View>{events.length ? [...events].sort((a, b) => a.date.localeCompare(b.date)).map((event) => <Card key={event.id} style={{ marginTop: 14 }}><Badge label={event.category.toUpperCase()} /><Text style={{ color: colors.text, fontSize: 16, fontWeight: '900', marginTop: 13 }}>{event.title}</Text><Text style={{ color: colors.muted, marginTop: 6 }}>{formatDate(event.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · {event.time}</Text><Text style={{ color: colors.muted, marginTop: 3 }}>{event.venue}</Text></Card>) : <EmptyState title="No matching events" detail="Try another category or check back for new events." />}</ScrollView></Screen>;
}
const title = { fontSize: 30, fontWeight: '900' as const, letterSpacing: -.8, paddingTop: 19 };
