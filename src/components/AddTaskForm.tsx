"use client";

import { useEffect, useState } from "react";
import { combineDateAndTime, isValidRange, newId, todayDateStr, type Entry } from "@/lib/entries";

type AddTaskFormProps = {
  onAdd: (entry: Entry) => void;
};

export default function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const today = todayDateStr();
    setStartDate(today);
    setEndDate(today);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = description.trim();
    if (!trimmed) {
      setError("Enter a description.");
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
    onAdd({ id: newId(), description: trimmed, startDate: start, endDate: end });
    setDescription("");
    setStartTime("");
    setEndTime("");
    setError(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Task description"
        autoFocus
        className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none"
      />
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-neutral-500">
          Start
          <span className="flex gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-2 font-mono text-sm text-neutral-300 focus:border-neutral-600 focus:outline-none"
            />
            <input
              type="time"
              step="1"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-2 font-mono text-sm text-neutral-300 focus:border-neutral-600 focus:outline-none"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1 text-xs text-neutral-500">
          End
          <span className="flex gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-2 font-mono text-sm text-neutral-300 focus:border-neutral-600 focus:outline-none"
            />
            <input
              type="time"
              step="1"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-2 font-mono text-sm text-neutral-300 focus:border-neutral-600 focus:outline-none"
            />
          </span>
        </label>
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
