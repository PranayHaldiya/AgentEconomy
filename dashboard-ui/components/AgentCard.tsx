"use client";

import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import type { AgentStatus } from "@/lib/types";

const agentMeta: Record<string, { emoji: string; color: string; colorVar: string; label: string }> = {
  researcher: { emoji: "🔍", color: "var(--researcher)", colorVar: "researcher", label: "Researcher" },
  writer:     { emoji: "✍️", color: "var(--writer)",     colorVar: "writer",     label: "Writer" },
  publisher:  { emoji: "🎯", color: "var(--publisher)",  colorVar: "publisher",  label: "Publisher" },
};

interface AgentCardProps {
  name: string;
  status?: AgentStatus;
  flash?: boolean;
}

export function AgentCard({ name, status, flash }: AgentCardProps) {
  const meta = agentMeta[name] ?? { emoji: "🤖", color: "#999", colorVar: "text-dim", label: name };
  const isActive = status?.status === "active";

  return (
    <motion.div
      layout
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-[var(--surface)] p-5 transition-all duration-300",
        isActive
          ? "border-[var(--border-bright)]"
          : "border-[var(--border)] opacity-60"
      )}
      animate={flash ? { scale: [1, 1.03, 1], borderColor: [meta.color, meta.color, "var(--border-bright)"] } : {}}
      transition={{ duration: 0.5 }}
    >
      {/* Top glow line */}
      <div
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)`, opacity: isActive ? 0.6 : 0.15 }}
      />

      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
          style={{ background: `${meta.color}15` }}
        >
          {meta.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-[var(--text)]">
              {meta.label}
            </span>
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isActive ? "bg-[var(--accent)]" : "bg-[var(--danger)]"
              )}
              style={isActive ? { animation: "pulse-glow 2s ease-in-out infinite" } : undefined}
            />
          </div>
          <span className="text-[10px] tracking-wide text-[var(--text-muted)]">
            {status?.price ?? "—"} / request
          </span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Revenue" value={`$${(status?.totalRevenue ?? 0).toFixed(2)}`} color="var(--accent)" />
        {name !== "researcher" && (
          <Stat label="Costs" value={`$${(status?.totalCosts ?? 0).toFixed(2)}`} color="var(--danger)" />
        )}
        {name !== "researcher" && (
          <Stat label="Profit" value={`$${(status?.profit ?? 0).toFixed(2)}`} color="var(--accent)" />
        )}
        <Stat label="Served" value={String(status?.requestsServed ?? 0)} />
      </div>

      {/* Wallet address */}
      {status?.evmAddress && (
        <div className="mt-3 truncate rounded-lg bg-[var(--bg)] px-3 py-1.5 text-[10px] tracking-wide text-[var(--text-muted)]" title={status.evmAddress}>
          {status.evmAddress.slice(0, 10)}...{status.evmAddress.slice(-8)}
        </div>
      )}
    </motion.div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className="text-[9px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">
        {label}
      </div>
      <div className="text-sm font-bold" style={color ? { color } : undefined}>
        {value}
      </div>
    </div>
  );
}
