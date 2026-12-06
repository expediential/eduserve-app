import { assessmentPercentage, attendancePercentage, attendanceSignal, classesCanMiss, classesToReach, markTarget } from '../domain/academic';
import { classesOnDay } from '../domain/timetable';
import { examSchedule } from '../domain/exams';
import { Course, StudentData } from '../domain/types';
import { currentAcademicDay, dayName, formatDueDate } from '../domain/dates';

export type GuideAnswer = { title: string; answer: string; evidence: string; action?: string };

/** Offline, deterministic academic help. It has no model or network access. */
export class AcademicGuide {
  answer(question: string, data: StudentData): GuideAnswer {
    const input = question.toLowerCase().trim();
    const course = this.resolveCourse(input, data.courses);
    const attendance = /\b(attendance|miss|skip)\b/.test(input);
    const marks = /\b(marks?|scores?)\b/.test(input) || (/\b(need|target|reach)\b/.test(input) && input.includes('%'));
    if (attendance || marks) {
      if (!course) return { title: 'Choose a subject', answer: 'Include the course name or code in your question.', evidence: data.courses.map(item => item.code + ' · ' + item.name).join(', ') || 'No courses are recorded.' };
      return attendance ? this.attendance(data, course, input) : this.marks(data, course, input);
    }
    if (input.includes('exam')) return this.exams(data);
    if (input.includes('assignment') || input.includes('due') || input.includes('deadline')) return this.assignments(data);
    if (input.includes('notice') || input.includes('update')) return this.notices(data);
    if (input.includes('tomorrow') || input.includes('class') || input.includes('schedule') || input.includes('timetable')) return this.schedule(data, input);
    return this.summary(data);
  }

  private resolveCourse(input: string, courses: Course[]) { return courses.find((course) => input.includes(course.name.toLowerCase()) || input.includes(course.code.toLowerCase()) || course.name.toLowerCase().split(' ').some((word) => word.length > 3 && input.includes(word))); }
  private attendance(data: StudentData, course: Course, input: string): GuideAnswer {
    const record = data.attendance.find((item) => item.courseId === course.id);
    if (!record?.total) return { title: course.name + ' attendance', answer: 'No classes have been recorded yet.', evidence: 'There is no attendance percentage for this subject yet.' };
    const percent = attendancePercentage(record.present, record.total); const signal = attendanceSignal(record, 75);
    const match = input.match(/\b(\d+(?:\.\d+)?)\s*%/);
    const target = match ? Number(match[1]) : input.includes('reach') ? 80 : 75;
    if (target <= 0 || target > 100) return { title: 'Attendance target', answer: 'Enter a target above 0% and up to 100%.', evidence: 'Attendance is the share of recorded classes attended.' };
    if (input.includes('reach') || (match && !/\b(miss|skip)\b/.test(input))) {
      const needed = classesToReach(record, target);
      const answer = needed === 0 ? `You already meet the ${target}% target.` : Number.isFinite(needed)
        ? `Attend the next ${needed} consecutive classes to reach ${target}%.`
        : 'Past absences make 100% unreachable on this record.';
      return { title: course.name + ' attendance', answer, evidence: `${record.present}/${record.total} classes attended · target ${target}%.` };
    }
    if (input.includes('miss') || input.includes('skip')) return { title: `${course.name} attendance`, answer: `You can miss ${classesCanMiss(record, target)} more classes before falling below the ${target}% target.`, evidence: `${record.present}/${record.total} classes attended · ${percent}% current attendance.`, action: signal.reason };
    return { title: `${course.name} attendance`, answer: `${percent}% · ${signal.status.toLowerCase()}.`, evidence: `${record.present} attended of ${record.total} recorded classes. ${signal.reason}`, action: 'The threshold is configurable; it is not asserted as a university policy.' };
  }
  private marks(data: StudentData, course: Course, input: string): GuideAnswer {
    const marks = data.marks.find((item) => item.courseId === course.id); if (!marks) return { title: `${course.name} marks`, answer: 'No recorded assessment data is available for this subject.', evidence: 'The development data provider has no marks entry for this course.' };
    const earned = marks.assessments.reduce((total, item) => total + item.score, 0); const maximum = marks.assessments.reduce((total, item) => total + item.max, 0); const target = Number(input.match(/\b([5-9]\d|100)\s?%/)?.[1]);
    if (target) { const result = markTarget(earned, maximum, 25, target); return { title: `${course.name} target`, answer: result.achievable ? `For a ${target}% overall target, you need ${result.needed} / 25 on a future 25-mark assessment.` : `A ${target}% overall target is not reachable with one remaining 25-mark assessment. Even 25 / 25 would not be enough.`, evidence: `Recorded score: ${earned}/${maximum} (${assessmentPercentage(marks.assessments)}%). The calculation assumes one remaining 25-mark assessment.`, action: 'Change the target on the Marks screen for the interactive calculator.' }; }
    return { title: `${course.name} performance`, answer: `${assessmentPercentage(marks.assessments)}% across recorded assessments.`, evidence: marks.assessments.map((item) => `${item.name} ${item.score}/${item.max}`).join(' · '), action: 'Ask “What do I need for 80% in Linear Algebra?” for a target calculation.' };
  }
  private schedule(data: StudentData, input: string): GuideAnswer { const today = currentAcademicDay(); const day = input.includes('tomorrow') ? (today + 1) % 7 : today; const label = input.includes('tomorrow') ? 'Tomorrow' : 'Today'; const entries = classesOnDay(data.timetable, day); if (!entries.length) return { title: `${label}'s schedule`, answer: `No ${label.toLowerCase()} classes are in the development schedule.`, evidence: `No timetable entries matched ${dayName(day)}.` }; return { title: `${label}'s schedule`, answer: entries.map((entry) => { const course = data.courses.find((item) => item.id === entry.courseId); return [entry.start, course?.name ?? entry.courseId, course?.room].filter(Boolean).join(' · '); }).join(' · '), evidence: `${entries.length} timetable entries for ${dayName(day)} in the current student snapshot.`, action: 'Open Schedule for room, faculty, and session type.' }; }
  private exams(data: StudentData): GuideAnswer { const exam = examSchedule(data.exams).upcoming[0]; if (!exam) return { title: 'Examinations', answer: 'No upcoming examinations are in the current student data.', evidence: 'All recorded start times have passed or no exams are scheduled.' }; const course = data.courses.find((item) => item.id === exam.courseId); return { title: 'Next examination', answer: `${course?.name ?? exam.courseId} · ${exam.type} · ${exam.date}, ${exam.time}.`, evidence: `Venue ${exam.venue} · seat ${exam.seat}.`, action: 'Verify against an authorized examination notice before relying on it.' }; }
  private assignments(data: StudentData): GuideAnswer { const pending = data.assignments.filter((item) => item.status === 'pending'); if (!pending.length) return { title: 'Pending assignments', answer: 'You have no pending assignments in the current data.', evidence: 'No assignments are marked pending in the application snapshot.' }; return { title: 'Pending assignments', answer: pending.map((item) => `${item.title} — ${formatDueDate(item.due)}`).join(' · '), evidence: `${pending.length} assignments are marked pending in the current data.`, action: 'No submissions are made from this development build.' }; }
  private notices(data: StudentData): GuideAnswer { const unread = data.notices.filter((item) => !item.read); if (!unread.length) return { title: 'Notices', answer: 'You are all caught up.', evidence: 'No notices are marked unread in the application snapshot.' }; return { title: 'Unread notices', answer: unread.map((item) => item.title).join(' · '), evidence: `${unread.length} unread notices in the application snapshot.`, action: 'Open Notices to read the full source text.' }; }
  private summary(data: StudentData): GuideAnswer { const risk = data.attendance.filter(item => item.total > 0).map((record) => ({ record, course: data.courses.find((course) => course.id === record.courseId)! })).sort((a, b) => attendancePercentage(a.record.present, a.record.total) - attendancePercentage(b.record.present, b.record.total))[0]; const pending = data.assignments.filter((item) => item.status === 'pending').length; return { title: 'Academic snapshot', answer: `Pending assignments: ${pending}. Upcoming exams: ${examSchedule(data.exams).upcoming.length}. ` + (risk ? `Lowest attendance: ${risk.course?.name ?? risk.record.courseId}, ${attendancePercentage(risk.record.present, risk.record.total)}%.` : 'No attendance recorded yet.'), evidence: `The guide evaluated ${data.attendance.length} subjects, ${pending} pending assignments, and ${data.exams.length} exams.`, action: risk ? attendanceSignal(risk.record, 75).reason : undefined }; }
}
