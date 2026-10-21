"use client";

import { useState } from "react";
import {
  combineDateAndTime,
  formatTime,
  isValidRange,
  timeFromIso,
  type Entry,
} from "@/lib/entries";

type TaskListProps = {
  entries: Entry[];
  onUpdate: (entry: Entry) => void;
  onDelete: (id: string) => void;
};

export default function TaskList({ entries, onUpdate, onDelete }: TaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-neutral-600">No tasks yet</p>
    );
  }

  return (
    <ul className="divide-y divide-neutral-900">
      {entries.map((entry) =>
        editingId === entry.id ? (
          <EditableRow
            key={entry.id}
            entry={entry}
            onSave={(updated) => {
              onUpdate(updated);
              setEditingId(null);
            }}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <li
            key={entry.id}
            className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3"
          >
            <span className="text-sm text-neutral-200">{entry.description}</span>
            <span className="flex items-center gap-3">
              <span className="font-mono text-xs tabular-nums text-neutral-500">
                {formatTime(entry.startDate)} → {formatTime(entry.endDate)}
              </span>
              <span className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <button
                  type="button"
                  onClick={() => setEditingId(entry.id)}
                  className="text-xs text-neutral-400 hover:text-neutral-100"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  className="text-xs text-neutral-400 hover:text-red-400"
                >
                  Delete
                </button>
              </span>
            </span>
          </li>
        ),
      )}
    </ul>
  );
}

const rowInputClass =
  "rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1 text-sm text-neutral-100 focus:border-neutral-600 focus:outline-none";

function EditableRow({
  entry,
  onSave,
  onCancel,
}: {
  entry: Entry;
  onSave: (entry: Entry) => void;
  onCancel: () => void;
}) {
  const [description, setDescription] = useState(entry.description);
  const [date, setDate] = useState(entry.startDate.slice(0, 10));
  const [startTime, setStartTime] = useState(timeFromIso(entry.startDate));
  const [endTime, setEndTime] = useState(timeFromIso(entry.endDate));
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    const trimmed = description.trim();
    if (!trimmed) {
      setError("Enter a description.");
      return;
    }
    const startDate = combineDateAndTime(date, startTime);
    const endDate = combineDateAndTime(date, endTime);
    if (!startDate || !endDate) {
      setError("Enter valid start and end times (HH:MM:SS).");
      return;
    }
    if (!isValidRange(startDate, endDate)) {
      setError("End time must be at or after the start time.");
      return;
    }
    onSave({ ...entry, description: trimmed, startDate, endDate });
  }

  return (
    <li className="space-y-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          autoFocus
          className={`min-w-40 flex-1 ${rowInputClass}`}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={`font-mono ${rowInputClass}`}
        />
        <input
          type="text"
          inputMode="numeric"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className={`w-28 font-mono ${rowInputClass}`}
        />
        <input
          type="text"
          inputMode="numeric"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className={`w-28 font-mono ${rowInputClass}`}
        />
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-white"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-3 py-1 text-xs text-neutral-400 hover:text-neutral-100"
        >
          Cancel
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </li>
  );
}
