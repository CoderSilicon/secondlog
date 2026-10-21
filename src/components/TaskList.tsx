"use client";

import { useState } from "react";
import {
  combineDateAndTime,
  dateFromIso,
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
            className="group flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-neutral-100">
                {entry.title}
              </span>
              {entry.description && (
                <span className="mt-0.5 block text-xs text-neutral-500">
                  {entry.description}
                </span>
              )}
            </span>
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
  "w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:border-neutral-600 focus:outline-none";

function EditableRow({
  entry,
  onSave,
  onCancel,
}: {
  entry: Entry;
  onSave: (entry: Entry) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(entry.title);
  const [description, setDescription] = useState(entry.description);
  const [startDate, setStartDate] = useState(dateFromIso(entry.startDate));
  const [startTime, setStartTime] = useState(timeFromIso(entry.startDate));
  const [endDate, setEndDate] = useState(dateFromIso(entry.endDate));
  const [endTime, setEndTime] = useState(timeFromIso(entry.endDate));
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Enter a title.");
      return;
    }
    const start = combineDateAndTime(startDate, startTime);
    const end = combineDateAndTime(endDate, endTime);
    if (!start || !end) {
      setError("Choose a valid start and end date and time.");
      return;
    }
    if (!isValidRange(start, end)) {
      setError("End must be at or after the start.");
      return;
    }
    onSave({
      ...entry,
      title: trimmedTitle,
      description: description.trim(),
      startDate: start,
      endDate: end,
    });
  }

  return (
    <li className="space-y-3 py-4">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title"
        autoFocus
        className={rowInputClass}
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className={rowInputClass}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-2">
          <legend className="mb-1 text-xs font-medium uppercase tracking-wide text-neutral-500">
            Start
          </legend>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={`font-mono ${rowInputClass}`}
          />
          <input
            type="time"
            step="1"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className={`font-mono ${rowInputClass}`}
          />
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="mb-1 text-xs font-medium uppercase tracking-wide text-neutral-500">
            End
          </legend>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={`font-mono ${rowInputClass}`}
          />
          <input
            type="time"
            step="1"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className={`font-mono ${rowInputClass}`}
          />
        </fieldset>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-900 hover:bg-white"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-3 py-1.5 text-xs text-neutral-400 hover:text-neutral-100"
        >
          Cancel
        </button>
      </div>
    </li>
  );
}
