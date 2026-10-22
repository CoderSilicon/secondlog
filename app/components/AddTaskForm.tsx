"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  combineDateAndTime,
  hasClockRange,
  isValidRange,
  newId,
  parseQuickEntry,
  parseTitleShortcut,
  todayDateStr,
  type Entry,
} from "@/app/lib/entries";

type AddTaskFormProps = {
  onAdd: (entry: Entry) => void;
};

const fieldClass =
  "w-full border-0 border-b border-neutral-800 bg-transparent px-0 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none";

const subscribeNoop = () => () => {};

const SHORTCUT_RE = /(\$\{[^}]*\}?)/g;

function highlightShortcut(value: string) {
  return value.split(SHORTCUT_RE).map((part, index) =>
    part.startsWith("${") ? (
      <span key={index} className="rounded-[3px] bg-neutral-800 text-neutral-200">
        {part}
      </span>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export default function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const today = useSyncExternalStore(subscribeNoop, todayDateStr, () => "");
  const highlightRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setTitle("");
    setDescription("");
    setStartTime("");
    setEndTime("");
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rawTitle = title.trim();
    if (!rawTitle) {
      setError("Enter a title.");
      return;
    }

    if (hasClockRange(rawTitle)) {
      const quick = parseQuickEntry(rawTitle);
      if (!quick.ok) {
        setError(quick.error);
        return;
      }
      onAdd({
        id: newId(),
        title: quick.entry.title,
        description: description.trim() || quick.entry.description,
        startDate: quick.entry.startDate,
        endDate: quick.entry.endDate,
      });
      resetForm();
      return;
    }

    const { title: cleanedTitle, description: shortcutDescription } =
      parseTitleShortcut(rawTitle);
    if (!cleanedTitle) {
      setError("Enter a title.");
      return;
    }
    const start = combineDateAndTime(startDate || today, startTime);
    const end = combineDateAndTime(endDate || today, endTime);
    if (!start || !end) {
      setError("Choose a valid start and end date and time.");
      return;
    }
    if (!isValidRange(start, end)) {
      setError("End must be at or after the start.");
      return;
    }
    onAdd({
      id: newId(),
      title: cleanedTitle,
      description: description.trim() || shortcutDescription,
      startDate: start,
      endDate: end,
    });
    resetForm();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-3">
        <div className="relative">
          <div
            ref={highlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre py-2 text-sm text-neutral-100"
          >
            {highlightShortcut(title)}
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onScroll={(e) => {
              if (highlightRef.current) {
                highlightRef.current.scrollLeft = e.currentTarget.scrollLeft;
              }
            }}
            placeholder="Task title"
            style={{ color: "transparent" }}
            className={`${fieldClass} relative caret-neutral-100`}
          />
        </div>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          className={fieldClass}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <span className="text-xs uppercase tracking-wide text-neutral-600">
            Start
          </span>
          <input
            type="date"
            value={startDate || today}
            onChange={(e) => setStartDate(e.target.value)}
            className={`font-mono ${fieldClass}`}
          />
          <input
            type="time"
            step="1"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className={`font-mono ${fieldClass}`}
          />
        </div>
        <div className="space-y-3">
          <span className="text-xs uppercase tracking-wide text-neutral-600">
            End
          </span>
          <input
            type="date"
            value={endDate || today}
            onChange={(e) => setEndDate(e.target.value)}
            className={`font-mono ${fieldClass}`}
          />
          <input
            type="time"
            step="1"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className={`font-mono ${fieldClass}`}
          />
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-md bg-neutral-100 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-neutral-900 hover:bg-white"
        >
          Log task
        </button>
      </div>
    </form>
  );
}
