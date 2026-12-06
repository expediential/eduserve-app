import type { Exam } from './types';

function startTime(exam: Exam) {
  const [hour, minute] = exam.time.split(/[: ]/).map(Number);
  const is12Hour = /[AP]M$/i.test(exam.time);
  const hours = is12Hour ? hour % 12 + (/PM$/i.test(exam.time) ? 12 : 0) : hour;
  const [year, month, day] = exam.date.split('-').map(Number);
  return new Date(year, month - 1, day, hours, minute).getTime();
}

export function examSchedule(exams: Exam[], now = new Date()) {
  const ordered = [...exams].sort((a, b) => startTime(a) - startTime(b));
  const upcoming = ordered.filter(exam => startTime(exam) >= now.getTime());
  const past = ordered.filter(exam => startTime(exam) < now.getTime()).reverse();
  return { upcoming, past };
}
