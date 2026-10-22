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

export function formatTime12(iso: string): string {
  const d = new Date(iso);
  const hours = d.getHours();
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${suffix}`;
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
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

export type QuickEntry = {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
};

export type QuickParseResult =
  | { ok: true; entry: QuickEntry; dateLabel: string }
  | { ok: false; error: string };

const CLOCK_TOKEN = String.raw`(?:\d{1,2}(?::\d{2}){1,2}(?:\s*[ap]m)?|\d{1,2}\s*[ap]m)`;
const RANGE_RE = new RegExp(
  `(${CLOCK_TOKEN})\\s*(?:-|–|—|\\bto\\b)\\s*(${CLOCK_TOKEN})`,
  "i",
);
const DATE_RE = /\b(today|yesterday|\d{4}-\d{2}-\d{2})\b/i;
const PLACEHOLDER_RE = /\$\{([^}]*)\}/g;

function parseClockToken(raw: string): number | null {
  const match = /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([ap]m)?$/i.exec(raw.trim());
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? "0");
  const second = Number(match[3] ?? "0");
  const marker = match[4]?.toLowerCase();
  if (marker) {
    if (hour < 1 || hour > 12) return null;
    if (marker === "am") hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  }
  if (hour > 23 || minute > 59 || second > 59) return null;
  return hour * 3600 + minute * 60 + second;
}

type DayParts = { year: number; month: number; day: number };

function resolveDay(token: string | undefined, now: Date): DayParts | null {
  if (!token || /^today$/i.test(token)) {
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }
  if (/^yesterday$/i.test(token)) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(token);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function parseTitleShortcut(input: string): { title: string; description: string } {
  const descriptionParts: string[] = [];
  const title = input
    .replace(PLACEHOLDER_RE, (_match, inner: string) => {
      const text = inner.trim();
      if (text) descriptionParts.push(text);
      return " ";
    })
    .replace(/\s+/g, " ")
    .trim();
  return { title, description: descriptionParts.join(" ") };
}

export function hasClockRange(input: string): boolean {
  return RANGE_RE.test(input.replace(PLACEHOLDER_RE, " "));
}

export function parseQuickEntry(input: string, now: Date = new Date()): QuickParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Type a task and a time range." };

  const descriptionParts: string[] = [];
  const body = trimmed.replace(PLACEHOLDER_RE, (_match, inner: string) => {
    const text = inner.trim();
    if (text) descriptionParts.push(text);
    return " ";
  });
  const description = descriptionParts.join(" ");

  const range = RANGE_RE.exec(body);
  if (!range) {
    return { ok: false, error: "Add a time range, e.g. 9:15-10:40." };
  }
  const startSeconds = parseClockToken(range[1]);
  const endSeconds = parseClockToken(range[2]);
  if (startSeconds === null || endSeconds === null) {
    return { ok: false, error: "That time range does not look valid." };
  }

  const dateMatch = DATE_RE.exec(body);
  const day = resolveDay(dateMatch?.[1], now);
  if (!day) return { ok: false, error: "That date is not valid." };

  const title = body.replace(RANGE_RE, " ").replace(DATE_RE, " ").replace(/\s+/g, " ").trim();
  if (!title) {
    return { ok: false, error: "Add a title before the time range." };
  }

  const start = new Date(
    day.year,
    day.month - 1,
    day.day,
    Math.floor(startSeconds / 3600),
    Math.floor((startSeconds % 3600) / 60),
    startSeconds % 60,
  );
  const end = new Date(
    day.year,
    day.month - 1,
    day.day,
    Math.floor(endSeconds / 3600),
    Math.floor((endSeconds % 3600) / 60),
    endSeconds % 60,
  );
  if (end.getTime() < start.getTime()) {
    end.setDate(end.getDate() + 1);
  }

  return {
    ok: true,
    entry: {
      title,
      description,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    },
    dateLabel: dateMatch ? dateMatch[1].toLowerCase() : "today",
  };
}

export function durationMs(entry: Entry): number {
  const ms = new Date(entry.endDate).getTime() - new Date(entry.startDate).getTime();
  return ms > 0 ? ms : 0;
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
