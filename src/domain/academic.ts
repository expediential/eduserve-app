import type { Attendance, Assessment, AttendanceStatus } from './types';

export function attendancePercentage(present: number, total: number) {
  return total === 0 ? 0 : Math.round((present / total) * 1000) / 10;
}

export function classesCanMiss({ present, total }: Pick<Attendance, 'present' | 'total'>, target: number) {
  if (total === 0 || target <= 0 || target > 100) return 0;
  return Math.max(0, Math.floor((100 * present - target * total) / target));
}

export function classesToReach({ present, total }: Pick<Attendance, 'present' | 'total'>, target: number) {
  if (target <= 0) return 0;
  if (target > 100) return Infinity;
  if (total === 0) return 1;
  const deficit = target * total - 100 * present;
  if (deficit <= 0) return 0;
  if (target === 100) return Infinity;
  return Math.ceil(deficit / (100 - target));
}

export function attendanceSignal({ present, total }: Attendance, threshold: number): { status: AttendanceStatus; reason: string } {
  if (!total) return { status: 'WATCH', reason: 'No classes have been recorded yet.' };
  const percent = attendancePercentage(present, total);
  const above = 100 * present >= threshold * total;
  const comfortable = 100 * present >= (threshold + 5) * total;
  return {
    status: comfortable ? 'SAFE' : above ? 'WATCH' : 'ATTENTION',
    reason: `${present}/${total} classes attended (${percent}%). Your attendance is ${above ? 'at or above' : 'below'} the ${threshold}% target.`,
  };
}

export function assessmentPercentage(assessments: Assessment[]) {
  const maximum = assessments.reduce((sum, item) => sum + item.max, 0);
  const earned = assessments.reduce((sum, item) => sum + item.score, 0);
  return attendancePercentage(earned, maximum);
}

export function markNeeded(currentScore: number, currentMax: number, futureMax: number, desiredPercent: number) {
  return markTarget(currentScore, currentMax, futureMax, desiredPercent).needed;
}

export function markTarget(currentScore: number, currentMax: number, futureMax: number, desiredPercent: number) {
  const rawNeeded = Math.max(0, Math.ceil(((currentMax + futureMax) * desiredPercent - currentScore * 100) / 100));
  return { needed: Math.min(futureMax, rawNeeded), achievable: rawNeeded <= futureMax, rawNeeded };
}
