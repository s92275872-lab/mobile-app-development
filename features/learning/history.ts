export type ReadEntry = { id: string; at: number };
export type HistoryEntry = ReadEntry & { kind: "article" | "course"; day: string };
export type DateRange = { start: string; end: string };

export function selectHistoryDay(current: DateRange | null, day: string, rangeMode: boolean, waiting: boolean) {
  if (!rangeMode) return { selection: { start: day, end: day }, waiting: false };
  if (!waiting || !current) return { selection: { start: day, end: day }, waiting: true };
  return { selection: { start: day < current.start ? day : current.start, end: day > current.start ? day : current.start }, waiting: false };
}

export function dayInRange(day: string, selection: DateRange | null) {
  return !selection || day >= selection.start && day <= selection.end;
}

export function dayKey(at: number | Date) {
  const date = at instanceof Date ? at : new Date(at);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Keep one visit per item per local day, preserving visits on earlier days.
export function recordDailyRead(entries: ReadEntry[], id: string, at: number): ReadEntry[] {
  const day = dayKey(at);
  return [{ id, at }, ...entries.filter((entry) => entry.id !== id || dayKey(entry.at) !== day)];
}

export function historyEntries(reads: ReadEntry[], courseReads: ReadEntry[], progress: Record<string, { at: number }>): HistoryEntry[] {
  const byDay = new Map<string, HistoryEntry>();
  const add = (entry: ReadEntry, kind: HistoryEntry["kind"]) => {
    if (!Number.isFinite(entry.at)) return;
    const day = dayKey(entry.at), key = `${kind}:${entry.id}:${day}`;
    const previous = byDay.get(key);
    if (!previous || entry.at > previous.at) byDay.set(key, { ...entry, kind, day });
  };
  reads.forEach((entry) => add(entry, "article"));
  courseReads.forEach((entry) => add(entry, "course"));
  // Older installs only stored the latest course progress timestamp.
  Object.entries(progress).forEach(([id, value]) => add({ id, at: value.at }, "course"));
  return [...byDay.values()].sort((a, b) => b.at - a.at);
}

export function calendarDays(year: number, month: number): (string | null)[] {
  const start = new Date(year, month, 1, 12);
  const leading = (start.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0, 12).getDate();
  return Array.from({ length: Math.ceil((leading + count) / 7) * 7 }, (_, index) => {
    const day = index - leading + 1;
    return day > 0 && day <= count ? dayKey(new Date(year, month, day, 12)) : null;
  });
}

export function dateFromDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}
