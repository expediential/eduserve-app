export type DashboardSummary = {
  classAttendance: number;
  assemblyAttendance: number;
  arrears: number;
};
export type Receipt = { date: string; number: string; description: string; amount: number; currency: string };
export type PortalImport = { kind: 'summary'; summary: DashboardSummary } | { kind: 'receipts'; receipts: Receipt[] };

function readSummary(text: string): DashboardSummary {
  const pattern = /(\d+(?:\.\d+)?)\s*%\s*Class Attendance\s+(\d+(?:\.\d+)?)\s*%\s*Assembly Attendance\s+(\d+)\s*No\.? of Arrears\b/i;
  const values = text.match(pattern);
  if (!values) throw new Error('Copy the three dashboard values together with their labels.');
  const [classAttendance, assemblyAttendance, arrears] = values.slice(1).map(Number);
  if (classAttendance > 100 || assemblyAttendance > 100 || !Number.isSafeInteger(arrears)) {
    throw new Error('The dashboard contains an invalid percentage or arrears count.');
  }
  return { classAttendance, assemblyAttendance, arrears };
}

function readReceipts(text: string): Receipt[] {
  const header = /\bDATE\s+RECEIPT NO\.?\s+DESCRIPTION\s+TOTAL AMOUNT\s+CURRENCY(?:\s+PRINT)?\b/i.exec(text);
  if (!header) throw new Error('Copy the payment history table, including its column headings.');
  const rows = text.slice(header.index + header[0].length).trim().split(/(?=\b\d{4}-\d{2}-\d{2}\b|\d{4}-\d{2}-\d{2}T)/).filter(row => row.trim());
  if (!rows.length) throw new Error('No receipts found below the table headings.');
  const receipts = new Map<string, Receipt>();
  for (const [index, row] of rows.entries()) {
    const match = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}:\d{2})?\s+([\w/-]+)\s+(.+?)\s+(?:₹\s*|INR\s*)?([\d,]+(?:\.\d{1,2})?)\s+(Indian Rupee|INR)(?:\s*(?:Print|[\uE000-\uF8FF]))?\s*$/is.exec(row.trim());
    if (!match) throw new Error(`Check receipt row ${index + 1}. Copy only the table, from its headings through the last receipt.`);
    const [, date, number, description, money] = match;
    const stamp = Date.parse(date);
    const amount = Number(money.replace(/,/g, ''));
    if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== date || !Number.isSafeInteger(Math.round(amount * 100))) {
      throw new Error(`Invalid date or amount in receipt row ${index + 1}.`);
    }
    const receipt = { date, number, description: description.trim(), amount, currency: 'INR' };
    const previous = receipts.get(number);
    if (previous && JSON.stringify(previous) !== JSON.stringify(receipt)) throw new Error('Conflicting rows have the same receipt number.');
    receipts.set(number, receipt);
  }
  return [...receipts.values()].sort((a,b) => b.date.localeCompare(a.date) || a.number.localeCompare(b.number));
}

export function parsePortalCopy(text: string, email: string): PortalImport {
  if (!text.trim() || text.length > 100000) throw new Error('Paste a dashboard summary or a payment history table under 100,000 characters.');
  if (/\bRECEIPT NO\.?\s+DESCRIPTION/i.test(text)) return { kind: 'receipts', receipts: readReceipts(text) };
  const emails = text.match(/[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/g) ?? [];
  if (emails.some(value => value.toLowerCase() !== email.toLowerCase())) throw new Error('This dashboard belongs to a different email address.');
  return { kind: 'summary', summary: readSummary(text) };
}

