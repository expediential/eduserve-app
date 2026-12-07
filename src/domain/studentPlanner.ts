import { classesCanMiss, classesToReach } from './academic';

function wholeNumber(text: string) {
  return /^\d{1,5}$/.test(text.trim()) ? Number(text.trim()) : NaN;
}

export function attendancePlan(attended: string, held: string, goal: string) {
  if ([attended, held, goal].some(value => !value.trim())) return '';
  const present = wholeNumber(attended), total = wholeNumber(held), target = wholeNumber(goal);
  if (![present, total, target].every(Number.isFinite)) return 'Enter whole numbers up to five digits.';
  if (present > total) return 'Classes attended cannot exceed classes held.';
  if (target < 1 || target > 100) return 'Choose a target between 1% and 100%.';
  const record = { present, total };
  const needed = classesToReach(record, target);
  if (!Number.isFinite(needed)) return 'A 100% target is out of reach after a missed class.';
  if (needed) return `Attend the next ${needed} ${needed === 1 ? 'class' : 'classes'} to reach ${target}%.`;
  const spare = classesCanMiss(record, target);
  if (!spare) return `You meet your ${target}% target. Missing the next class would put you below it.`;
  return `You can miss ${spare} more ${spare === 1 ? 'class' : 'classes'} and stay at or above ${target}%.`;
}
