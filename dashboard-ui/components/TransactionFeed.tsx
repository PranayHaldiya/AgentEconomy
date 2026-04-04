"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { TransactionEvent } from "@/lib/types";

const agentColors: Record<string, string> = {
  researcher: "var(--researcher)",
  writer: "var(--writer)",
  publisher: "var(--publisher)",
  external: "var(--accent)",
  dashboard: "var(--accent)",
};

interface TransactionFeedProps {
  transactions: TransactionEvent[];
}

export function TransactionFeed({ transactions }: TransactionFeedProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-5 py-4">
        <div className="h-2 w-2 rounded-full bg-[var(--accent)]" style={{ animation: "pulse-glow 2s ease-in-out infinite" }} />
        <span className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.15em] text-[var(--text-dim)]">
          Live Transactions
        </span>
        <span className="ml-auto rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
          {transactions.length}
        </span>
      </div>

      {/* Feed */}
      <div className="max-h-[540px] overflow-y-auto p-2">
        <AnimatePresence initial={false}>
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <span className="text-3xl">⏳</span>
              <p className="text-xs text-[var(--text-muted)]">Waiting for transactions...</p>
              <p className="text-[10px] text-[var(--text-muted)]">Trigger the economy to see live payments</p>
            </div>
          ) : (
            transactions.map((tx, i) => (
              <motion.div
                key={`${tx.timestamp}-${i}`}
                initial={{ opacity: 0, x: 20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--surface-2)]">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm"
                    style={{ background: `${agentColors[tx.data.to] ?? "var(--accent)"}15` }}
                  >
                    💸
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text)]">
                      <span style={{ color: agentColors[tx.data.from] }}>{tx.data.from}</span>
                      <span className="text-[var(--text-muted)]">→</span>
                      <span style={{ color: agentColors[tx.data.to] }}>{tx.data.to}</span>
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {tx.data.service} • {new Date(tx.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[var(--accent)]">
                    ${tx.data.amount.toFixed(4)}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
