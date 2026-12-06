import type { TimetableEntry } from './types';

export function classesOnDay(entries: TimetableEntry[], day: number) {
  return entries.filter(entry => entry.day === day).sort((a, b) => a.start.localeCompare(b.start));
}

export function nextClass(entries: TimetableEntry[], now = new Date()) {
  const time = [now.getHours(), now.getMinutes()].map(value => String(value).padStart(2, '0')).join(':');
  for (let offset = 0; offset <= 7; offset++) {
    const day = (now.getDay() + offset) % 7;
    const entry = classesOnDay(entries, day).find(item => offset > 0 || item.start >= time);
    if (entry) return { entry, offset };
  }
}
