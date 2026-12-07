import { formatDate } from './dates';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function feeDateKey(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const match = /^(\w+) (\d{1,2}), (\d{4})$/.exec(value);
  if (!match) return '';
  const month = months.indexOf(match[1]) + 1;
  return month ? [match[3], String(month).padStart(2, '0'), match[2].padStart(2, '0')].join('-') : '';
}

export function formatFeeDate(value: string) {
  const iso = feeDateKey(value);
  if (!iso || !Number.isFinite(Date.parse(iso))) return value || 'Date pending';
  return formatDate(iso);
}
