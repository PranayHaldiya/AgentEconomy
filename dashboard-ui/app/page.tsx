"use client";

import { useEconomy } from "@/lib/use-economy";
import { MetricsBar } from "@/components/MetricsBar";
import { SupplyChain } from "@/components/SupplyChain";
import { TransactionFeed } from "@/components/TransactionFeed";
import { TriggerPanel } from "@/components/TriggerPanel";
import { ArticlesFeed } from "@/components/ArticlesFeed";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const {
    connected,
    transactions,
    agentStatuses,
    totalVolume,
    activeAgents,
    velocity,
    trigger,
  } = useEconomy();

  return (
    <div className="relative min-h-screen">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between border-b border-[var(--border)] pb-6">
          <div className="flex items-center gap-4">
            {/* Logo mark */}
            <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br from-[var(--accent)] to-[var(--accent-strong)] text-[var(--bg)] shadow-[0_0_32px_var(--accent-glow)]">
              <span className="font-[family-name:var(--font-display)] text-lg font-extrabold">AE</span>
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[var(--text)]">
                Agent<span className="text-[var(--accent)]">Economy</span>
              </h1>
              <div className="mt-0.5 flex gap-2">
                {["OWS", "x402", "Base Sepolia"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Connection status */}
          <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2">
            <div
              className={cn(
                "h-2 w-2 rounded-full",
                connected ? "bg-[var(--accent)]" : "bg-[var(--danger)]"
              )}
              style={connected ? { animation: "pulse-glow 2s ease-in-out infinite" } : undefined}
            />
            <span className="text-[11px] font-medium text-[var(--text-dim)]">
              {connected ? "Live" : "Reconnecting..."}
            </span>
          </div>
        </header>

        {/* Metrics */}
        <section className="mb-8">
          <MetricsBar
            totalVolume={totalVolume}
            totalTransactions={transactions.length}
            velocity={velocity}
            activeAgents={activeAgents}
          />
        </section>

        {/* Main grid: supply chain + feed */}
        <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Left column */}
          <div className="space-y-6">
            <SupplyChain agentStatuses={agentStatuses} />
            <TriggerPanel onTrigger={trigger} />
            <ArticlesFeed />
          </div>

          {/* Right column: live feed */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <TransactionFeed transactions={transactions} />
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-[var(--border)] py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-[family-name:var(--font-display)] text-xs font-bold text-[var(--text-muted)]">
                AgentEconomy
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">•</span>
              <span className="text-[10px] text-[var(--text-muted)]">
                OWS Hackathon 2025
              </span>
            </div>
            <div className="flex gap-3">
              {["3 Agents", "x402 Micropayments", "EIP-3009 Auth", "Real USDC"].map((item) => (
                <span
                  key={item}
                  className="text-[9px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
