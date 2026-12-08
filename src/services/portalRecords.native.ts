import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import type { PortalImport } from '../domain/portalImport';

let connection: Promise<SQLiteDatabase> | undefined;
function database() {
  connection ??= (async () => {
    const db = await openDatabaseAsync('campus-records.db');
    await db.execAsync('CREATE TABLE IF NOT EXISTS imports (subject TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, saved TEXT NOT NULL, PRIMARY KEY(subject, kind))');
    return db;
  })().catch(error => { connection = undefined; throw error; });
  return connection;
}

export type SavedImport = { record: PortalImport; saved: string };
export async function loadRecords(subject: string): Promise<SavedImport[]> {
  const db = await database();
  const rows = await db.getAllAsync<{payload: string; saved: string}>('SELECT payload, saved FROM imports WHERE subject = ? ORDER BY kind DESC', subject);
  return rows.map(row => ({record: JSON.parse(row.payload), saved: row.saved}));
}

export async function saveRecord(subject: string, record: PortalImport) {
  const db = await database();
  await db.runAsync('INSERT OR REPLACE INTO imports(subject,kind,payload,saved) VALUES(?,?,?,?)', subject, record.kind, JSON.stringify(record), new Date().toISOString());
}

export async function removeRecords(subject: string) {
  const db = await database();
  await db.runAsync('DELETE FROM imports WHERE subject = ?', subject);
}

