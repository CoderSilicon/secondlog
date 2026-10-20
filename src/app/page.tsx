"use client";

import { useEffect, useRef, useState } from "react";
import EntryLog from "@/components/EntryLog";
import TimerDisplay from "@/components/TimerDisplay";
import { type Entry, newId } from "@/lib/entries";

export default function Home() {
  const [description, setDescription] = useState("");
  const [running, setRunning] = useState(false);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [entries, setEntries] = useState<Entry[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running || !startDate) return;
    const started = new Date(startDate).getTime();
    const tick = () => setElapsedMs(Date.now() - started);
    tick();
    intervalRef.current = setInterval(tick, 250);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, startDate]);

  function handleStart() {
    const trimmed = description.trim();
    if (!trimmed) return;
    setStartDate(new Date().toISOString());
    setElapsedMs(0);
    setRunning(true);
  }

  function handleStop() {
    if (!running || !startDate) return;
    const trimmed = description.trim();
    if (trimmed) {
      const entry: Entry = {
        id: newId(),
        description: trimmed,
        startDate,
        endDate: new Date().toISOString(),
      };
      setEntries((prev) => [entry, ...prev]);
    }
    setRunning(false);
    setStartDate(null);
    setElapsedMs(0);
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 py-12">
      <h1 className="text-lg font-semibold tracking-tight text-neutral-300">
        SecondLog
      </h1>

      <form
        className="mt-8 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          running ? handleStop() : handleStart();
        }}
      >
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What are you doing?"
          autoFocus
          className="flex-1 rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!running && description.trim() === ""}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            running
              ? "bg-red-500/90 text-white hover:bg-red-500"
              : "bg-neutral-100 text-neutral-900 hover:bg-white"
          }`}
        >
          {running ? "Stop" : "Start"}
        </button>
      </form>

      <TimerDisplay running={running} elapsedMs={elapsedMs} startDate={startDate} />

      <section className="mt-4 border-t border-neutral-900 pt-2">
        <EntryLog entries={entries} />
      </section>
    </main>
  );
}
