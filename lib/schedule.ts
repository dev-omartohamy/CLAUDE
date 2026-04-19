export type Meeting = { day: number; start: string; end: string; room?: string };

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function overlaps(a: Meeting, b: Meeting): boolean {
  if (a.day !== b.day) return false;
  const aStart = toMinutes(a.start);
  const aEnd = toMinutes(a.end);
  const bStart = toMinutes(b.start);
  const bEnd = toMinutes(b.end);
  return aStart < bEnd && bStart < aEnd;
}

export function meetingsConflict(as: Meeting[], bs: Meeting[]): boolean {
  for (const a of as) for (const b of bs) if (overlaps(a, b)) return true;
  return false;
}

export function formatMeeting(m: Meeting): string {
  return `${DAY_NAMES[m.day]} ${m.start}-${m.end}${m.room ? ` @ ${m.room}` : ""}`;
}
