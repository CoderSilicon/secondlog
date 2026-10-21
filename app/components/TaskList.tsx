"use client";

import { useState } from "react";
import { DeleteIcon, EditIcon } from "@/app/components/icons";
import {
  combineDateAndTime,
  dateFromIso,
  formatTime,
  isValidRange,
  timeFromIso,
  type Entry,
} from "@/app/lib/entries";

type TaskListProps = {
  entries: Entry[];
  onUpdate: (entry: Entry) => void;
  onDelete: (id: string) => void;
};

export default function TaskList({ entries, onUpdate, onDelete }: TaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-neutral-600">No logs logged yet</p>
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
            <span className="order-2 flex flex-col font-mono text-xs font-medium tabular-nums text-neutral-400 sm:order-1 sm:text-sm">
              <span className="flex items-center gap-1.5">
                S-{formatTime(entry.startDate)}
              </span>
              <span className="flex items-center gap-1.5">
                E-{formatTime(entry.endDate)}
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
  "w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none";

const labelClass =
  "mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500";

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
    <li className="my-3 rounded-lg border border-neutral-800 border-l-2 border-l-neutral-300 bg-neutral-900/60 p-4">
      <span className="mb-3 block text-xs font-medium uppercase tracking-wide text-neutral-400">
        Editing
      </span>

      <div className="space-y-3">
        <div>
          <label className={labelClass} htmlFor={`title-${entry.id}`}>
            Title
          </label>
          <input
            id={`title-${entry.id}`}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            autoFocus
            className={fieldClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`desc-${entry.id}`}>
            Description
          </label>
          <input
            id={`desc-${entry.id}`}
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional"
            className={fieldClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <span className="block text-xs font-medium uppercase tracking-wide text-neutral-500">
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
          <div className="space-y-3">
            <span className="block text-xs font-medium uppercase tracking-wide text-neutral-500">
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
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-neutral-700 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-neutral-300 hover:border-neutral-500 hover:text-neutral-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-neutral-100 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-neutral-900 hover:bg-white"
        >
          Save
        </button>
      </div>
    </li>
  );
}
