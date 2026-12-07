import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Badge, Card, EmptyState, ErrorState, LoadingState, Screen, styles } from '@/src/ui/components';
import { useStudentData } from '@/src/ui/useStudentData';
import { useTheme } from '@/src/ui/theme';

export function NoticesScreen() {
  const { data, error, loading, reload, markNoticeRead } = useStudentData();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [unread, setUnread] = useState(false);
  if (loading) return <LoadingState label="Loading notices…" />;
  if (error || !data) return <ErrorState onRetry={reload} />;
  const term = query.trim().toLowerCase();
  const categories = ['All', ...new Set(data.notices.map(notice => notice.category))];
  const notices = data.notices.filter(notice => (category === 'All' || notice.category === category) &&
    (!unread || !notice.read) && (notice.title + ' ' + notice.body).toLowerCase().includes(term))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  return <Screen><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 20 }}>Notices</Text>
    <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Search notices" placeholder="Search notices"
      placeholderTextColor={colors.muted} style={{ color: colors.text, backgroundColor: colors.elevated, padding: 12, marginTop: 16, borderRadius: 12 }} />
    <ScrollView keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
      {categories.map(item => <Pressable key={item} onPress={() => setCategory(item)} accessibilityRole="button" accessibilityState={{ selected: item === category }}
        style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: item === category ? colors.accentSoft : colors.surface }}>
        <Text style={{ color: colors.text }}>{item}</Text>
      </Pressable>)}
    </ScrollView>
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: unread }} onPress={() => setUnread(!unread)}
      style={{ minHeight: 44, justifyContent: 'center', marginBottom: 8 }}>
      <Text style={{ color: colors.accent }}>{unread ? '☑' : '☐'} Unread only ({data.notices.filter(item => !item.read).length})</Text>
    </Pressable>
    {(query !== '' || category !== 'All' || unread) && <Pressable accessibilityRole="button"
      onPress={() => { setQuery(''); setCategory('All'); setUnread(false); }} style={{ paddingVertical: 12 }}>
      <Text style={{ color: colors.accent }}>Clear filters</Text>
    </Pressable>}
    {notices.map(notice => <Card key={notice.id} style={{ marginBottom: 12, gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Badge label={notice.category} tone={notice.priority === 'high' ? 'danger' : 'neutral'} />
        {notice.priority === 'high' && <Badge label="High priority" tone="danger" />}
        {notice.pinned && <Badge label="Pinned" />}
      </View>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 17 }}>{notice.title}</Text>
      <Text style={{ color: colors.text, lineHeight: 21 }}>{notice.body}</Text>
      <Text style={{ color: colors.muted }}>{notice.timestamp}</Text>
      {!notice.read && <Pressable accessibilityRole="button" accessibilityLabel={'Mark ' + notice.title + ' as read'} onPress={() => markNoticeRead(notice.id)}
        style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ color: colors.accent, fontWeight: '700' }}>Mark as read</Text>
      </Pressable>}
    </Card>)}
    {!notices.length && <EmptyState title="No matching notices" detail="Try another category or clear your filters." />}
  </ScrollView></Screen>;
}
