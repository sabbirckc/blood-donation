"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { API_BASE_URL, checkServerHealth } from "@/lib/api";
import { Button } from "@/components/ui/button";

type StatusState =
  | { state: "loading" }
  | { state: "connected"; message: string }
  | { state: "error"; message: string };

export function ServerStatus() {
  const [status, setStatus] = useState<StatusState>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);

  const handleRetry = useCallback(() => {
    setStatus({ state: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;

    checkServerHealth()
      .then((data) => {
        if (!active) return;
        setStatus({
          state: "connected",
          message: data.message || "Connected to backend server",
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error
            ? error.message
            : "Unable to reach backend server";
        setStatus({ state: "error", message });
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {status.state === "loading" && (
            <Loader2 className="size-5 animate-spin text-zinc-500" />
          )}
          {status.state === "connected" && (
            <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" />
          )}
          {status.state === "error" && (
            <XCircle className="size-5 text-red-600 dark:text-red-400" />
          )}
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Backend Server ({API_BASE_URL})
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {status.state === "loading" && "Checking connection..."}
              {status.state === "connected" && status.message}
              {status.state === "error" &&
                `Offline or unreachable: ${status.message}`}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRetry}
          disabled={status.state === "loading"}
        >
          <RefreshCw className="size-3.5" />
          Retry
        </Button>
      </div>
    </div>
  );
}
