import type { StudentData } from './types';
import { formatDueDate } from './dates';

export type AgendaItem = { id: string; date: string; title: string; detail: string; kind: 'Exam' | 'Assignment' | 'Event' };

export function semesterAgenda(data: StudentData): AgendaItem[] {
  const names = new Map(data.courses.map(course => [course.id, course.name]));
  const entries: AgendaItem[] = [];
  for (const exam of data.exams) {
    entries.push({ id: 'exam-' + exam.id, date: exam.date, title: names.get(exam.courseId) ?? exam.courseId,
      detail: [exam.type, exam.time, exam.venue].join(' · '), kind: 'Exam' });
  }
  for (const task of data.assignments) {
    entries.push({ id: 'assignment-' + task.id, date: task.due, title: task.title,
      detail: [names.get(task.courseId) ?? task.courseId, task.status === 'submitted' ? 'Submitted' : formatDueDate(task.due)].join(' · '), kind: 'Assignment' });
  }
  for (const event of data.events) {
    entries.push({ id: 'event-' + event.id, date: event.date, title: event.title, detail: [event.time, event.venue].join(' · '), kind: 'Event' });
  }
  return entries.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}
