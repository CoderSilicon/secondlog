"use client";

import { useState } from "react";
import { DeleteIcon, EditIcon } from "@/components/icons";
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
            className="group grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-4 sm:grid-cols-[6rem_1fr_auto_4rem] sm:items-center"
          >
            <span className="order-2 flex items-center gap-2 font-mono text-xs font-medium tabular-nums text-neutral-400 sm:order-1 sm:text-sm">
              <span className="flex items-center gap-1">
                <span className="text-neutral-600" aria-hidden="true">
                  ▶
                </span>
                {formatTime(entry.startDate)}
              </span>
              <span className="text-neutral-700" aria-hidden="true">
                ─
              </span>
              <span className="flex items-center gap-1">
                {formatTime(entry.endDate)}
                <span className="text-neutral-600" aria-hidden="true">
                  ■
                </span>
              </span>
            </span>
            <span className="order-1 min-w-0 sm:order-2">
              <span className="block truncate text-sm font-semibold text-neutral-50">
                {entry.title}
              </span>
              {entry.description && (
                <span className="mt-0.5 block truncate text-xs text-neutral-500">
                  {entry.description}
                </span>
              )}
            </span>
            <span className="order-3 col-span-2 flex justify-end gap-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:col-span-1">
              <button
                type="button"
                onClick={() => setEditingId(entry.id)}
                aria-label="Edit task"
                className="text-neutral-500 hover:text-neutral-100 focus:text-neutral-100 focus:outline-none"
              >
                <EditIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(entry.id)}
                aria-label="Delete task"
                className="text-neutral-500 hover:text-red-400 focus:text-red-400 focus:outline-none"
              >
                <DeleteIcon className="h-4 w-4" />
              </button>
            </span>
          </li>
        ),
      )}
    </ul>
  );
}

const fieldClass =
  "w-full border-0 border-b border-neutral-800 bg-transparent px-0 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none";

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
    <li className="space-y-3 border-b border-neutral-900 py-4">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wide text-neutral-600">
            Start
          </span>
          <input
            type="date"
            value={startDate}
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
        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wide text-neutral-600">
            End
          </span>
          <input
            type="date"
            value={endDate}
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

      <div className="flex gap-4 text-xs">
        <button
          type="button"
          onClick={handleSave}
          className="text-neutral-100 hover:underline"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-neutral-500 hover:text-neutral-200"
        >
          Cancel
        </button>
      </div>
    </li>
  );
}
