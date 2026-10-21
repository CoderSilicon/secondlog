export type Entry = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
};

const STORAGE_KEY = "secondlog.entries";

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function todayDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function timeFromIso(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function dateFromIso(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function combineDateAndTime(dateStr: string, timeStr: string): string | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const timeMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(timeStr);
  if (!dateMatch || !timeMatch) return null;
  const [, y, mo, day] = dateMatch;
  const [, h, mi, s] = timeMatch;
  const d = new Date(
    Number(y),
    Number(mo) - 1,
    Number(day),
    Number(h),
    Number(mi),
    Number(s ?? "0"),
  );
  if (Number.isNaN(d.getTime())) return null;
  if (
    d.getFullYear() !== Number(y) ||
    d.getMonth() !== Number(mo) - 1 ||
    d.getDate() !== Number(day) ||
    d.getHours() !== Number(h) ||
    d.getMinutes() !== Number(mi)
  ) {
    return null;
  }
  return d.toISOString();
}

export function isValidRange(startIso: string, endIso: string): boolean {
  return new Date(endIso).getTime() >= new Date(startIso).getTime();
}

export function durationMs(entry: Entry): number {
  const ms = new Date(entry.endDate).getTime() - new Date(entry.startDate).getTime();
  return ms > 0 ? ms : 0;
}

export function formatDuration(ms: number): string {
  if (ms <= 0) return "0m";
  const totalMinutes = Math.round(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function totalDuration(entries: Entry[]): number {
  return entries.reduce((sum, entry) => sum + durationMs(entry), 0);
}

export function toCsv(entries: Entry[]): string {
  const header = ["title", "description", "start", "end", "duration_minutes"];
  const rows = entries.map((entry) => [
    entry.title,
    entry.description,
    entry.startDate,
    entry.endDate,
    (durationMs(entry) / 60000).toFixed(2),
  ]);
  return [header, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\n");
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function loadEntries(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Entry[]) : [];
  } catch {
    return [];
  }
}

export function loadEntriesRaw(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveEntries(entries: Entry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage unavailable or full: keep working in memory for this session.
  }
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
