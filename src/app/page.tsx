"use client";

import { useEffect, useRef, useState } from "react";
import AddTaskForm from "@/components/AddTaskForm";
import TaskList from "@/components/TaskList";
import { loadEntries, saveEntries, type Entry } from "@/lib/entries";

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    setEntries(loadEntries());
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    saveEntries(entries);
  }, [entries]);

  function handleAdd(entry: Entry) {
    setEntries((prev) => [entry, ...prev]);
  }

  function handleUpdate(updated: Entry) {
    setEntries((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e)),
    );
  }

  function handleDelete(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-12">
      <h1 className="text-lg font-semibold tracking-tight text-neutral-300">
        SecondLog
      </h1>

      <div className="mt-8">
        <AddTaskForm onAdd={handleAdd} />
      </div>

      <section className="mt-6 border-t border-neutral-900 pt-2">
        <TaskList entries={entries} onUpdate={handleUpdate} onDelete={handleDelete} />
      </section>
    </main>
  );
}
