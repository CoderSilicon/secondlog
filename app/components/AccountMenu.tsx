"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccountIcon } from "@/app/components/icons";

export type StorageMode = "local" | "cloud";

const MODE_KEY = "secondlog.storageMode";
const USER_KEY = "secondlog.user";

let listeners: Array<() => void> = [];

function subscribe(callback: () => void) {
  listeners.push(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners = listeners.filter((l) => l !== callback);
    window.removeEventListener("storage", callback);
  };
}

function emitChange() {
  for (const listener of listeners) listener();
}

function readAccount(): string {
  return window.localStorage.getItem(USER_KEY) ?? "";
}

function readMode(): StorageMode {
  return window.localStorage.getItem(MODE_KEY) === "cloud" ? "cloud" : "local";
}

const serverAccount = () => "";
const serverMode = (): StorageMode => "local";

export default function AccountMenu() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [draftMode, setDraftMode] = useState<StorageMode>("local");
  const containerRef = useRef<HTMLDivElement>(null);

  const account = useSyncExternalStore(subscribe, readAccount, serverAccount);
  const mode = useSyncExternalStore(subscribe, readMode, serverMode);
  const loggedIn = account.length > 0;

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) close();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  function handleLogin() {
    const value = email.trim() || "demo@secondlog.app";
    window.localStorage.setItem(USER_KEY, value);
    window.localStorage.setItem(MODE_KEY, draftMode);
    setEmail(value);
    emitChange();
    close();
  }

  function handleLogout() {
    window.localStorage.removeItem(USER_KEY);
    setEmail("");
    emitChange();
    close();
  }

  function setStorageMode(next: StorageMode) {
    window.localStorage.setItem(MODE_KEY, next);
    emitChange();
    close();
  }

  const initial = loggedIn ? (account.trim()[0] || "A").toUpperCase() : null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Account"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-100"
      >
        {initial ? (
          <span className="text-xs font-medium text-neutral-100">{initial}</span>
        ) : (
          <AccountIcon className="h-4 w-4" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 w-64 rounded-lg border border-neutral-800 bg-neutral-950 p-4 shadow-lg"
        >
          {loggedIn ? (
            <div className="space-y-4">
              <p className="truncate text-sm text-neutral-200">{account}</p>
              <div className="space-y-2">
                <span className="block text-xs uppercase tracking-wide text-neutral-600">
                  Storage
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-md border border-neutral-800 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setStorageMode("local")}
                    className={
                      mode === "local"
                        ? "rounded bg-neutral-100 py-1 font-medium text-neutral-900"
                        : "rounded py-1 text-neutral-400 hover:text-neutral-100"
                    }
                  >
                    Local
                  </button>
                  <button
                    type="button"
                    onClick={() => setStorageMode("cloud")}
                    className={
                      mode === "cloud"
                        ? "rounded bg-neutral-100 py-1 font-medium text-neutral-900"
                        : "rounded py-1 text-neutral-400 hover:text-neutral-100"
                    }
                  >
                    Cloud
                  </button>
                </div>
                <p className="text-xs text-neutral-600">
                  {mode === "cloud"
                    ? "Cloud sync is a placeholder in this demo."
                    : "Entries are stored in this browser."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-neutral-500 hover:text-neutral-200"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="account-email"
                  className="mb-1 block text-xs uppercase tracking-wide text-neutral-600"
                >
                  Email
                </label>
                <input
                  id="account-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleLogin();
                  }}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none"
                />
              </div>
              <div className="space-y-2">
                <span className="block text-xs uppercase tracking-wide text-neutral-600">
                  Store entries in
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-md border border-neutral-800 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setDraftMode("local")}
                    className={
                      draftMode === "local"
                        ? "rounded bg-neutral-100 py-1 font-medium text-neutral-900"
                        : "rounded py-1 text-neutral-400 hover:text-neutral-100"
                    }
                  >
                    Local
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftMode("cloud")}
                    className={
                      draftMode === "cloud"
                        ? "rounded bg-neutral-100 py-1 font-medium text-neutral-900"
                        : "rounded py-1 text-neutral-400 hover:text-neutral-100"
                    }
                  >
                    Cloud
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogin}
                className="w-full rounded-md bg-neutral-100 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
              >
                Sign in
              </button>
              <p className="text-xs text-neutral-600">
                Placeholder sign-in. Nothing leaves this browser.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
