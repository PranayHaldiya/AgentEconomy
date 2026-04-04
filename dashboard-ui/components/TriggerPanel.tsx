"use client";

import { useState } from "react";
import { Play, Loader2 } from "lucide-react";

interface TriggerPanelProps {
  onTrigger: (topic: string) => Promise<unknown>;
}

export function TriggerPanel({ onTrigger }: TriggerPanelProps) {
  const [topic, setTopic] = useState("autonomous AI agent economies");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleTrigger() {
    setLoading(true);
    setResult(null);
    try {
      const data = await onTrigger(topic) as { title?: string };
      setResult(data?.title ? `Published: "${data.title}"` : "Cascade triggered!");
    } catch (err: unknown) {
      setResult(`Error: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <span className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.15em] text-[var(--text-dim)]">
          Trigger Economy
        </span>
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter a topic..."
          className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--text)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
        />
        <button
          onClick={handleTrigger}
          disabled={loading}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-xs font-bold text-[var(--bg)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_var(--accent-glow-strong)] active:translate-y-0 disabled:pointer-events-none disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          {loading ? "Running..." : "Trigger Flow"}
        </button>
      </div>

      {result && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-[11px] text-[var(--accent)]">
          {result}
        </div>
      )}
    </div>
  );
}
