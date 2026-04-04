"use client";

import { cn } from "@/lib/utils";
import { Activity, Zap, TrendingUp, Users } from "lucide-react";

interface MetricsBarProps {
  totalVolume: number;
  totalTransactions: number;
  velocity: number;
  activeAgents: number;
}

const metrics = [
  {
    key: "volume",
    label: "Total Volume",
    icon: TrendingUp,
    format: (v: number) => `$${v.toFixed(4)}`,
    highlight: true,
  },
  {
    key: "transactions",
    label: "Transactions",
    icon: Activity,
    format: (v: number) => String(v),
  },
  {
    key: "velocity",
    label: "Velocity",
    icon: Zap,
    format: (v: number) => `${v.toFixed(1)}/min`,
  },
  {
    key: "agents",
    label: "Active Agents",
    icon: Users,
    format: (v: number) => `${v}/3`,
  },
] as const;

export function MetricsBar({
  totalVolume,
  totalTransactions,
  velocity,
  activeAgents,
}: MetricsBarProps) {
  const values = { volume: totalVolume, transactions: totalTransactions, velocity, agents: activeAgents };

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map((m, i) => {
        const Icon = m.icon;
        return (
          <div
            key={m.key}
            className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-300 hover:border-[var(--border-bright)]"
            style={{ animationDelay: `${i * 80}ms`, animation: "fade-up 0.5s ease-out both" }}
          >
            {/* subtle corner glow on hover */}
            <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-[var(--accent-glow)] opacity-0 transition-opacity group-hover:opacity-100" />

            <div className="flex items-center gap-2 text-[var(--text-dim)]">
              <Icon className="h-3.5 w-3.5" />
              <span className="text-[10px] font-medium uppercase tracking-[0.15em]">
                {m.label}
              </span>
            </div>

            <p
              className={cn(
                "mt-2 text-2xl font-bold tracking-tight",
                m.highlight ? "text-[var(--accent)]" : "text-[var(--text)]"
              )}
            >
              {m.format(values[m.key])}
            </p>
          </div>
        );
      })}
    </div>
  );
}
