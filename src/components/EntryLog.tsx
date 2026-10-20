"use client";

import { type Entry, formatTime } from "@/lib/entries";

type EntryLogProps = {
  entries: Entry[];
};

export default function EntryLog({ entries }: EntryLogProps) {
  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-neutral-600">No tasks yet</p>
    );
  }

  return (
    <ul className="divide-y divide-neutral-900">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3"
        >
          <span className="text-sm text-neutral-200">{entry.description}</span>
          <span className="font-mono text-xs tabular-nums text-neutral-500">
            {formatTime(entry.startDate)} → {formatTime(entry.endDate)}
          </span>
        </li>
      ))}
    </ul>
  );
}
