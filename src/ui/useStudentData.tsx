import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { StudentData } from '@/src/domain/types';
import { studentService } from '@/src/services/studentService';
import { useAuth } from '@/src/services/authProvider';

type SnapshotState = {
  data?: StudentData; error: boolean; loading: boolean; lastUpdated?: string;
  reload: () => Promise<void>; markNoticeRead: (id: string) => void;
};
const StudentSnapshotContext = createContext<SnapshotState | null>(null);

export function StudentSnapshotProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const enabled = session?.mode === 'demo';
  const [snapshot, setSnapshot] = useState<Awaited<ReturnType<typeof studentService.getSnapshot>>>();
  const [read, setRead] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(enabled);
  const generation = useRef(0);
  const reload = useCallback(async () => {
    if (!enabled) return;
    const request = ++generation.current;
    setLoading(true);
    setError(false);
    try {
      const fresh = await studentService.getSnapshot();
      if (generation.current === request) setSnapshot(fresh);
    } catch {
      if (generation.current === request) setError(true);
    } finally {
      if (generation.current === request) setLoading(false);
    }
  }, [enabled]);

  const invalidate = useCallback(() => { generation.current++; }, []);
  useEffect(() => {
    if (!enabled) {
      setSnapshot(undefined);
      setRead(new Set());
      setError(false);
      setLoading(false);
      return;
    }
    void reload();
    return invalidate;
  }, [enabled, reload, invalidate]);

  const markNoticeRead = useCallback((id: string) => {
    setRead(previous => previous.has(id) ? previous : new Set(previous).add(id));
  }, []);
  const data = useMemo(() => {
    if (!enabled) return undefined;
    if (!snapshot || !read.size) return snapshot?.data;
    return { ...snapshot.data, notices: snapshot.data.notices.map(item => read.has(item.id) ? { ...item, read: true } : item) };
  }, [snapshot, read, enabled]);
  const value = useMemo(() => ({ data, error, loading, lastUpdated: snapshot?.lastUpdated, reload, markNoticeRead }),
    [data, error, loading, snapshot, reload, markNoticeRead]);
  return <StudentSnapshotContext.Provider value={value}>{children}</StudentSnapshotContext.Provider>;
}

export function useStudentData() {
  const value = useContext(StudentSnapshotContext);
  if (!value) throw new Error('StudentSnapshotProvider is required');
  return value;
}
