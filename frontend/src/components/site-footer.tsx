"use client";

import { useEffect, useState } from "react";

export const API_KEY_STORAGE_KEY = "yt_pacer_api_key";

export function SiteFooter() {
  const [isOpen, setIsOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [hasSavedKey, setHasSavedKey] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
      setApiKey(saved);
      setHasSavedKey(saved.trim().length > 0);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKey.trim();
    try {
      if (trimmed) {
        window.localStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
        setHasSavedKey(true);
      } else {
        window.localStorage.removeItem(API_KEY_STORAGE_KEY);
        setHasSavedKey(false);
      }
    } catch {
      // Ignore storage access errors
    }
    setIsOpen(false);
  };

  const handleClear = () => {
    setApiKey("");
    setHasSavedKey(false);
    try {
      window.localStorage.removeItem(API_KEY_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    setIsOpen(false);
  };

  return (
    <>
      <footer className="fixed inset-x-0 bottom-0 z-40 h-10 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© 2026 YT Pacer · Made by Sumesh Majee</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://github.com/SRMajee/YT_Pacer"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--border-hairline)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              GitHub
            </a>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="cursor-pointer underline decoration-[var(--border-hairline)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
          >
            {hasSavedKey ? "API Key (Custom)" : "API Key"}
          </button>
        </div>
      </footer>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="api-key-modal-title"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="api-key-modal-title"
                className="text-sm font-semibold tracking-tight"
              >
                Bring Your Own YouTube API Key
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Close modal"
              >
                Close
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              Optionally paste your own YouTube Data API v3 key. It is stored
              only in your browser&apos;s{" "}
              <code className="font-mono text-[var(--text-primary)]">
                localStorage
              </code>{" "}
              under{" "}
              <code className="font-mono text-[var(--text-primary)]">
                yt_pacer_api_key
              </code>{" "}
              and is never sent anywhere except directly as the{" "}
              <code className="font-mono text-[var(--text-primary)]">
                X-YouTube-Api-Key
              </code>{" "}
              header on playlist fetches.
            </p>

            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                autoComplete="off"
                spellCheck={false}
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--text-primary)]"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleClear}
                  className="cursor-pointer border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  className="cursor-pointer bg-[var(--text-primary)] px-3 py-1.5 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
