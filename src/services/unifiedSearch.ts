import type { StudentData } from '../domain/types';
import { dayName } from '../domain/dates';

export type SearchResult = { id: string; kind: 'Course' | 'Notice' | 'Exam' | 'Assignment' | 'Event' | 'Class'; title: string; detail: string; score: number };

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().split(/\s+/).join(' ');
}

export function searchStudentData(data: StudentData, query: string): SearchResult[] {
  const term = normalize(query);
  if (!term) return [];
  const words = term.split(' ');
  const byId = new Map(data.courses.map(course => [course.id, course]));
  const results: SearchResult[] = [];
  function add(kind: SearchResult['kind'], id: string, title: string, detail: string, ...extra: string[]) {
    const name = normalize(title);
    const haystack = normalize([kind, title, detail, ...extra].join(' '));
    if (!words.every(word => haystack.includes(word))) return;
    const score = name === term ? 4 : name.startsWith(term) ? 3 : haystack.includes(term) ? 2 : 1;
    results.push({ kind, id: kind.toLowerCase() + '-' + id, title, detail, score });
  }
  for (const course of data.courses) add('Course', course.id, course.name, course.code + ' · ' + course.faculty, course.room);
  for (const notice of data.notices) add('Notice', notice.id, notice.title, notice.category + ' · ' + notice.timestamp, notice.body);
  for (const exam of data.exams) {
    const course = byId.get(exam.courseId);
    add('Exam', exam.id, course?.name ?? exam.courseId, [exam.type, exam.date, exam.time, exam.venue].join(' · '), course?.code ?? '', exam.seat);
  }
  for (const assignment of data.assignments) {
    const course = byId.get(assignment.courseId);
    add('Assignment', assignment.id, assignment.title, [course?.name ?? assignment.courseId, assignment.due].join(' · '), course?.code ?? '', assignment.status);
  }
  for (const event of data.events) add('Event', event.id, event.title, [event.date, event.time, event.venue].join(' · '), event.category);
  for (const entry of data.timetable) {
    const course = byId.get(entry.courseId);
    const detail = [dayName(entry.day), entry.start + '–' + entry.end, course?.room].filter(Boolean).join(' · ');
    add('Class', entry.id, course?.name ?? entry.courseId, detail, course?.code ?? '', course?.faculty ?? '', entry.type);
  }
  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}
