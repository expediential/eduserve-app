import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { parsePortalCopy, type PortalImport } from '../domain/portalImport';
import { loadRecords, removeRecords, saveRecord, type SavedImport } from '../services/portalRecords';
import { Card } from './components';
import { useTheme } from './theme';

function Action({label, onPress, disabled = false}: { label: string; onPress: () => void; disabled?: boolean }) {
  const {colors} = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={{minHeight:46,justifyContent:'center'}}>
    <Text style={{color:disabled ? colors.muted : colors.accent,fontWeight:'700'}}>{label}</Text>
  </Pressable>;
}

function RecordDetails({record}: {record: PortalImport}) {
  const {colors} = useTheme();
  if (record.kind === 'summary') {
    const summary = record.summary;
    return <View style={{gap:8}}>
      <Text style={{color:colors.text}}>Class attendance · {summary.classAttendance}%</Text>
      <Text style={{color:colors.text}}>Assembly attendance · {summary.assemblyAttendance}%</Text>
      <Text style={{color:colors.text}}>Arrears · {summary.arrears}</Text>
    </View>;
  }
  return <View style={{gap:10}}>{record.receipts.map(row => <View key={row.number} style={{borderTopWidth:1,borderColor:colors.border,paddingTop:8}}>
    <Text style={{color:colors.text,fontWeight:'700'}}>{row.description} · ₹{row.amount.toLocaleString('en-IN',{minimumFractionDigits:2})}</Text>
    <Text selectable style={{color:colors.muted}}>{row.date} · {row.number}</Text>
  </View>)}</View>;
}

export function CampusRecords({subject,email,readOnly}: {subject: string; email: string; readOnly: boolean}) {
  const {colors} = useTheme();
  const [saved,setSaved] = useState<SavedImport[]>([]);
  const [input,setInput] = useState('');
  const [preview,setPreview] = useState<PortalImport>();
  const [editing,setEditing] = useState(false);
  const [error,setError] = useState('');
  const [ready,setReady] = useState(false);
  const [busy,setBusy] = useState(false);
  const lock = useRef(false);
  const reload = useCallback(async () => {
    setError('');
    try { setSaved(await loadRecords(subject)); setReady(true); }
    catch { setReady(false); setError('Could not read saved records on this phone. Try again.'); }
  },[subject]);
  useEffect(() => { void reload(); },[reload]);

  async function persist(record?: PortalImport) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      if (record) await saveRecord(subject,record);
      else await removeRecords(subject);
      setEditing(false); setPreview(undefined); setInput('');
      await reload();
    } catch { setError('Could not update records on this phone. Try again.'); }
    finally { lock.current = false; setBusy(false); }
  }
  return <View style={{gap:12}}>
    <Text accessibilityRole="header" style={{color:colors.text,fontSize:22,fontWeight:'700'}}>My records</Text>
    {saved.map(({record,saved:date}) => <Card key={record.kind} style={{gap:8}}>
      <Text accessibilityRole="header" style={{color:colors.text,fontSize:18,fontWeight:'700'}}>{record.kind === 'summary' ? 'Dashboard summary' : 'Fee receipts'}</Text>
      <Text style={{color:colors.muted}}>Imported {new Date(date).toLocaleString()}</Text>
      <RecordDetails record={record}/>
    </Card>)}
    <Card style={{gap:8}}>
      {!ready && !error && <Text style={{color:colors.muted}}>Loading saved records…</Text>}
      {ready && readOnly && <Text style={{color:colors.muted}}>{saved.length ? 'Viewing copies saved on this phone.' : 'No records saved yet. Sign in online to import them.'}</Text>}
      {ready && !readOnly && !editing && <>
        <Text style={{color:colors.muted}}>Keep a copy of your EduServe dashboard or fee receipts on this phone. Import again when your records change.</Text>
        <Action label="Import from EduServe" onPress={()=>{setEditing(true);setError('');}}/>
      </>}
      {editing && <>
        <Text style={{color:colors.text}}>Paste the dashboard attendance and arrears figures with their labels, or the payment history table with its column headings.</Text>
        <TextInput multiline accessibilityLabel="Copied EduServe records" value={input} editable={!busy} onChangeText={text=>{setInput(text);setPreview(undefined);setError('');}}
          style={{minHeight:96,padding:12,color:colors.text,backgroundColor:colors.elevated,textAlignVertical:'top',borderRadius:10}}/>
        {!preview && <Action label="Preview import" disabled={!input.trim()} onPress={()=>{
          try { setPreview(parsePortalCopy(input,email));setError(''); }
          catch (cause) {setError(cause instanceof Error ? cause.message : 'Could not read these records.');}
        }}/>}
        {preview && <>
          <Text accessibilityRole="header" style={{color:colors.text,fontWeight:'700'}}>Preview</Text>
          <RecordDetails record={preview}/>
          <Text style={{color:colors.muted}}>Saving replaces the previous {preview.kind === 'summary' ? 'dashboard summary' : 'receipt list'} for {email} on this phone.</Text>
          <Action label={busy ? 'Saving…' : 'Save to my records'} disabled={busy} onPress={()=>void persist(preview)}/>
        </>}
        <Action label="Cancel import" disabled={busy} onPress={()=>{setInput('');setPreview(undefined);setEditing(false);setError('');}}/>
      </>}
      {!!error && <Text accessibilityRole="alert" style={{color:colors.danger}}>{error}</Text>}
      {!ready && !!error && <Action label="Retry" onPress={()=>void reload()}/>}
      {!readOnly && !editing && saved.length > 0 && <Action label="Remove saved records" disabled={busy} onPress={()=>Alert.alert('Remove imported records?', 'This clears the copies saved for this account on this phone.',[
        {text:'Cancel',style:'cancel'},{text:'Remove',style:'destructive',onPress:()=>void persist()},
      ])}/>}
    </Card>
  </View>;
}

