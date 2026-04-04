"use client";

import { useEffect, useRef, useState } from "react";

function formatElapsed(milliseconds) {
  const totalCentiseconds = Math.max(0, Math.round(milliseconds / 10));
  const minutes = Math.floor(totalCentiseconds / 6000);
  const seconds = Math.floor((totalCentiseconds % 6000) / 100);
  const centiseconds = totalCentiseconds % 100;

  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

export default function RubiksTimerLauncher({
  mode,
  currentUser = null,
  disabled = false,
}) {
  const isPracticeMode = mode === "practice";
  const actionLabel = isPracticeMode
    ? "Start practice solve"
    : "Start competition solve";
  const requestPath = isPracticeMode
    ? "/api/rubiks/new-practice"
    : "/api/rubiks/competition-solve";
  const [isOpen, setIsOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const startTimeRef = useRef(0);
  const baseElapsedRef = useRef(0);
  const frameRef = useRef(0);

  useEffect(() => {
    if (!isOpen || !isRunning) {
      return;
    }

    const tick = () => {
      setElapsedMs(baseElapsedRef.current + (performance.now() - startTimeRef.current));
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, [isOpen, isRunning]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = async (event) => {
      if (event.code !== "Space") {
        return;
      }

      event.preventDefault();

      if (isSaving) {
        return;
      }

      if (!isRunning) {
        startTimeRef.current = performance.now();
        setIsRunning(true);
        return;
      }

      const finishedElapsed =
        baseElapsedRef.current + (performance.now() - startTimeRef.current);
      baseElapsedRef.current = finishedElapsed;
      setElapsedMs(finishedElapsed);
      setIsRunning(false);
      setIsSaving(true);

      try {
        const response = await fetch(requestPath, {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({ elapsedMs: finishedElapsed }),
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload?.error || "Failed to save solve.");
        }

        const params = new URLSearchParams();

        if (isPracticeMode && payload.fileName) {
          params.set("created", payload.fileName);
        }

        if (!isPracticeMode) {
          params.set("competition", "1");
        }

        window.location.href = `/rubiks?${params.toString()}`;
      } catch (error) {
        setIsSaving(false);
        alert(error instanceof Error ? error.message : "Failed to save solve.");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isPracticeMode, isRunning, isSaving, requestPath]);

  function openModal() {
    setElapsedMs(0);
    baseElapsedRef.current = 0;
    setIsRunning(false);
    setIsSaving(false);
    setIsOpen(true);
  }

  function closeModal() {
    cancelAnimationFrame(frameRef.current);
    setIsOpen(false);
    setIsRunning(false);
    setIsSaving(false);
    setElapsedMs(0);
    baseElapsedRef.current = 0;
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        disabled={disabled}
        className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border/60 disabled:bg-muted disabled:text-muted-foreground"
      >
        {actionLabel}
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 px-6">
          <div className="w-full max-w-xl rounded-[2rem] border border-border/70 bg-background p-8 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  {isPracticeMode ? "Personal practice timer" : "Competition timer"}
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
                  {formatElapsed(elapsedMs)}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            <div className="mt-8 rounded-[1.75rem] bg-foreground px-6 py-10 text-center text-background">
              <p className="text-sm uppercase tracking-[0.24em] text-background/70">
                {isSaving
                  ? "Saving solve"
                  : isRunning
                    ? "Press space to stop"
                    : "Press space to start"}
              </p>
              <p className="mt-4 text-6xl font-semibold tracking-tight">
                {formatElapsed(elapsedMs)}
              </p>
            </div>

            <p className="mt-6 text-sm leading-7 text-muted-foreground">
              Click this button once to open the timer. Then use the space bar:
              first press starts the solve, second press stops it and writes the
              next practice note automatically.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {currentUser
                ? isPracticeMode
                  ? `This solve will be saved to your private practice notes as ${currentUser?.email || "owner"}.`
                  : `This solve will be submitted to the competition leaderboard as ${currentUser?.name || currentUser?.email}.`
                : isPracticeMode
                  ? "Sign in as the owner account to record private practice notes."
                  : "Sign in to record a competitive solve."}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
