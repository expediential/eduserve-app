import type { PortalImport } from '../domain/portalImport';
export type SavedImport = { record: PortalImport; saved: string };
// Expo resolves the SQLite implementation on iOS and Android.
export async function loadRecords(_subject: string): Promise<SavedImport[]> { return []; }
export async function saveRecord(_subject: string, _record: PortalImport): Promise<void> { throw new Error('Use the mobile app to save records.'); }
export async function removeRecords(_subject: string): Promise<void> { throw new Error('Use the mobile app to manage records.'); }

