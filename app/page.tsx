"use client";

import { useCallback, useSyncExternalStore } from "react";
import AddTaskForm from "@/app/components/AddTaskForm";
import TaskList from "@/app/components/TaskList";
import {
  formatDuration,
  loadEntries,
  loadEntriesRaw,
  saveEntries,
  toCsv,
  totalDuration,
  type Entry,
} from "@/app/lib/entries";

const EMPTY: Entry[] = [];

let listeners: Array<() => void> = [];
let cachedRaw: string | null = null;
let cachedSnapshot: Entry[] = EMPTY;

function subscribe(callback: () => void) {
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((l) => l !== callback);
  };
}

function getSnapshot(): Entry[] {
  const raw = loadEntriesRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSnapshot = raw ? loadEntries() : EMPTY;
  }
  return cachedSnapshot;
}

function getServerSnapshot(): Entry[] {
  return EMPTY;
}

function emitChange() {
  for (const listener of listeners) listener();
}

export default function Home() {
  const entries = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setEntries = useCallback(
    (updater: (prev: Entry[]) => Entry[]) => {
      saveEntries(updater(loadEntries()));
      emitChange();
    },
    [],
  );

  function handleAdd(entry: Entry) {
    setEntries((prev) => [entry, ...prev]);
  }

  function handleUpdate(updated: Entry) {
    setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  }

  function handleDelete(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleExportJson() {
    download(
      "secondlog.json",
      JSON.stringify(entries, null, 2),
      "application/json",
    );
  }

  function handleExportCsv() {
    download("secondlog.csv", toCsv(entries), "text/csv");
  }

  const total = totalDuration(entries);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="text-lg font-semibold tracking-tight text-neutral-300">
        SecondLog
      </h1>

      <div className="mt-8 rounded-lg border border-neutral-900 bg-neutral-950/50 p-5">
        <AddTaskForm onAdd={handleAdd} />
      </div>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            {entries.length === 0
              ? "No time logged"
              : `${formatDuration(total)} across ${entries.length} ${
                  entries.length === 1 ? "task" : "tasks"
                }`}
          </p>
          {entries.length > 0 && (
            <div className="flex gap-3 text-xs text-neutral-500">
              <button
                type="button"
                onClick={handleExportJson}
                className="hover:text-neutral-100"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="hover:text-neutral-100"
              >
                Export CSV
              </button>
            </div>
          )}
        </div>
        <div className="hidden grid-cols-[6rem_1fr_auto_4rem] items-center gap-x-4 border-b border-neutral-800 pb-2 text-xs font-medium uppercase tracking-wide text-neutral-600 sm:grid">
          <span>Time</span>
          <span>Task</span>
          <span className="text-right">Actions</span>
          <span />
        </div>
        <TaskList entries={entries} onUpdate={handleUpdate} onDelete={handleDelete} />
      </section>
    </main>
  );
}
