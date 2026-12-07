export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const selected = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return selected.map(word => Array.from(word)[0]).join('').toLocaleUpperCase() || '•';
}
