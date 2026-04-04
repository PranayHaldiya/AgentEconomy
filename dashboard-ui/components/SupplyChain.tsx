"use client";

import { AgentCard } from "./AgentCard";
import type { AgentStatus } from "@/lib/types";

interface SupplyChainProps {
  agentStatuses: Record<string, AgentStatus>;
  flashAgent?: string | null;
}

export function SupplyChain({ agentStatuses, flashAgent }: SupplyChainProps) {
  const agents = ["publisher", "writer", "researcher"] as const;
  const arrows = [
    { from: "publisher", to: "writer", price: "$0.05" },
    { from: "writer", to: "researcher", price: "$0.02" },
  ];

  return (
    <div className="space-y-2">
      {/* Section label */}
      <div className="flex items-center gap-2 px-1">
        <span className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.15em] text-[var(--text-dim)]">
          Agent Supply Chain
        </span>
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>

      {/* Customer entry label */}
      <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-4 py-2">
        <span className="text-xs text-[var(--text-muted)]">Customer pays via</span>
        <span className="rounded-md bg-[var(--accent-glow)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
          x402
        </span>
        <span className="text-xs text-[var(--text-muted)]">→ $0.10 USDC on Base Sepolia</span>
      </div>

      {/* Flow */}
      <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
        {agents.map((name, i) => (
          <div key={name} className="flex flex-1 flex-col items-stretch lg:flex-row">
            <div className="flex-1">
              <AgentCard
                name={name}
                status={agentStatuses[name]}
                flash={flashAgent === name}
              />
            </div>

            {/* Arrow between cards */}
            {i < agents.length - 1 && (
              <div className="flex items-center justify-center py-1 lg:px-2 lg:py-0">
                {/* mobile: vertical arrow */}
                <div className="flex flex-col items-center gap-0.5 lg:hidden">
                  <svg width="16" height="24" viewBox="0 0 16 24" className="text-[var(--accent)]">
                    <path d="M8 0 L8 18 M4 14 L8 18 L12 14" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="text-[9px] font-bold text-[var(--accent)]">{arrows[i].price}</span>
                </div>
                {/* desktop: horizontal arrow */}
                <div className="hidden flex-col items-center gap-0.5 lg:flex">
                  <svg width="32" height="16" viewBox="0 0 32 16" className="text-[var(--accent)]">
                    <path d="M0 8 L24 8 M20 4 L24 8 L20 12" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="text-[9px] font-bold text-[var(--accent)]">{arrows[i].price}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tech badges */}
      <div className="flex flex-wrap items-center gap-2 px-1 pt-2">
        {["OWS Wallets", "x402 Protocol", "EIP-3009", "Base Sepolia", "USDC"].map((badge) => (
          <span
            key={badge}
            className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]"
          >
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
