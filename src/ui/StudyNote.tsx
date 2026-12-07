import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Card } from './components';
import { useTheme } from './theme';

export function StudyNote({ storageKey }: { storageKey: string }) {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [saved, setSaved] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'saving' | 'failed' | 'read-error'>('loading');
  const [retry, setRetry] = useState(0);
  const writing = useRef(false);
  useEffect(() => {
    let active = true;
    SecureStore.getItemAsync(storageKey).then(value => {
      if (!active) return;
      setText(value ?? '');
      setSaved(value ?? '');
      setStatus('ready');
    }).catch(() => { if (active) setStatus('read-error'); });
    return () => { active = false; };
  }, [storageKey, retry]);

  async function save() {
    if (writing.current) return;
    writing.current = true;
    setStatus('saving');
    try {
      if (text) await SecureStore.setItemAsync(storageKey, text);
      else await SecureStore.deleteItemAsync(storageKey);
      setSaved(text);
      setStatus('ready');
    } catch { setStatus('failed'); }
    finally { writing.current = false; }
  }

  const editable = status !== 'loading' && status !== 'read-error' && status !== 'saving';
  const dirty = text !== saved;
  return <Card style={{ gap: 10 }}>
    <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>Study note</Text>
    <Text style={{ color: colors.muted }}>A private reminder for this account on this phone.</Text>
    {status === 'read-error' ? <Pressable accessibilityRole="button" onPress={() => { setStatus('loading'); setRetry(n => n + 1); }}>
      <Text style={{ color: colors.accent, paddingVertical: 12 }}>Couldn’t load your note. Retry</Text>
    </Pressable> : <>
      <TextInput accessibilityLabel="Study note" multiline maxLength={280} value={text} editable={editable}
        onChangeText={setText} placeholder="What do you need to remember?" placeholderTextColor={colors.muted}
        style={{ minHeight: 82, padding: 12, borderRadius: 10, textAlignVertical: 'top', color: colors.text, backgroundColor: colors.elevated }} />
      <Text style={{ color: colors.muted, alignSelf: 'flex-end' }}>{280 - text.length} characters left</Text>
      {dirty && editable && <Pressable accessibilityRole="button" onPress={() => { setText(saved); setStatus('ready'); }} style={{paddingVertical:12}}>
        <Text style={{color:colors.accent}}>Discard changes</Text>
      </Pressable>}
      <Pressable accessibilityRole="button" disabled={!editable || !dirty} onPress={save} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text accessibilityLiveRegion="polite" style={{ color: dirty ? colors.accent : colors.muted, fontWeight: '700' }}>
          {status === 'loading' ? 'Loading…' : status === 'saving' ? 'Saving…' : status === 'failed' ? 'Save failed · retry' : dirty || !saved ? 'Save note' : 'Saved on this phone'}
        </Text>
      </Pressable>
    </>}
  </Card>;
}
