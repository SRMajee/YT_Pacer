import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  code: string;
  message: string;
}

export function ErrorState({ code, message }: ErrorStateProps) {
  return (
    <div className="mx-auto max-w-xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Unable to load playlist
            </h2>
            <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              {code}
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{message}</p>
          <div className="pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
