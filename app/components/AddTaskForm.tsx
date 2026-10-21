"use client";

import { useState, useSyncExternalStore } from "react";
import { combineDateAndTime, isValidRange, newId, todayDateStr, type Entry } from "@/app/lib/entries";

type AddTaskFormProps = {
  onAdd: (entry: Entry) => void;
};

const fieldClass =
  "w-full border-0 border-b border-neutral-800 bg-transparent px-0 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none";

function subscribeNoop() {
  return () => {};
}

export default function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const today = useSyncExternalStore(subscribeNoop, todayDateStr, () => "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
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
      title: trimmedTitle,
      description: description.trim(),
      startDate: start,
      endDate: end,
    });
    setTitle("");
    setDescription("");
    setStartTime("");
    setEndTime("");
    setError(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          autoFocus
          className={fieldClass}
        />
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
