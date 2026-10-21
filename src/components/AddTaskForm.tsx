"use client";

import { useEffect, useState } from "react";
import { combineDateAndTime, isValidRange, newId, todayDateStr, type Entry } from "@/lib/entries";

type AddTaskFormProps = {
  onAdd: (entry: Entry) => void;
};

export default function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDate(todayDateStr());
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    onAdd({ id: newId(), description: trimmed, startDate, endDate });
    setDescription("");
    setStartTime("");
    setEndTime("");
    setError(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task description"
          autoFocus
          className="min-w-40 flex-1 rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-2 font-mono text-sm text-neutral-300 focus:border-neutral-600 focus:outline-none"
        />
        <input
          type="text"
          inputMode="numeric"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          placeholder="Start HH:MM:SS"
          className="w-32 rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 font-mono text-sm text-neutral-300 placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none"
        />
        <input
          type="text"
          inputMode="numeric"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          placeholder="End HH:MM:SS"
          className="w-32 rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 font-mono text-sm text-neutral-300 placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
        >
          Add
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  );
}
