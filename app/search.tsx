import { useMemo, useState } from 'react';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, TextInput } from 'react-native';
import { Badge, Card, EmptyState, ErrorState, ListRow, LoadingState, Screen, styles } from '@/src/ui/components';
import { searchStudentData, type SearchResult } from '@/src/services/unifiedSearch';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

const routes: Record<SearchResult['kind'], Href> = {
  Course: '/courses', Class: '/(tabs)/schedule', Exam: '/exams',
  Notice: '/(tabs)/notices', Assignment: '/assignments', Event: '/events',
};

export default function Search() {
  const { data, loading, error, reload } = useStudentData();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const results = useMemo(() => data ? searchStudentData(data, query) : [], [data, query]);
  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState onRetry={reload} />;
  return <Screen><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 20 }}>Search</Text>
    <TextInput value={query} onChangeText={setQuery} autoFocus autoCapitalize="none" autoCorrect={false} returnKeyType="search" accessibilityLabel="Search student workspace"
      placeholder="Search by course, room, notice or date" placeholderTextColor={colors.muted}
      style={{ minHeight: 52, marginVertical: 16, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }} />
    {!!query && <Pressable accessibilityRole="button" onPress={() => setQuery('')} style={{ paddingVertical: 12 }}>
      <Text style={{ color: colors.accent }}>Clear search</Text>
    </Pressable>}
    {!!query.trim() && !results.length && <EmptyState title="No matches" detail="Try a course code, weekday or shorter search." />}
    {!!results.length && <Text accessibilityLiveRegion="polite" style={{ color: colors.muted, marginBottom: 10 }}>
      {results.length} {results.length === 1 ? 'match' : 'matches'}
    </Text>}
    {results.map(item => <Card key={item.id} style={{ marginBottom: 10 }}>
      <Badge label={item.kind.toUpperCase()} />
      <ListRow title={item.title} detail={item.detail} onPress={() => router.push(routes[item.kind])} />
    </Card>)}
  </ScrollView></Screen>;
}
