"use client";

import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import type { PublishedArticle } from "@/lib/types";

const API_URL = typeof window !== "undefined"
  ? `http://${window.location.hostname}:4000`
  : "http://localhost:4000";

export function ArticlesFeed() {
  const { data } = useQuery({
    queryKey: ["feed"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/feed`);
      return res.json() as Promise<{ articles: PublishedArticle[]; totalPublished: number }>;
    },
    refetchInterval: 4000,
  });

  const articles = data?.articles?.slice().reverse() ?? [];

  if (articles.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <span className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.15em] text-[var(--text-dim)]">
          Published Articles
        </span>
        <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
          {articles.length}
        </span>
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {articles.map((article) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all hover:border-[var(--border-bright)]"
            >
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-[var(--text)]">
                {article.title}
              </h3>
              <p className="mt-2 line-clamp-3 flex-1 text-[11px] leading-relaxed text-[var(--text-dim)]">
                {article.content}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
                <span className="text-[10px] text-[var(--text-muted)]">
                  {new Date(article.publishedAt).toLocaleTimeString()}
                </span>
                <span className="text-[10px] font-bold text-[var(--accent)]">
                  Supply chain: ${article.supplyChain?.totalCost?.toFixed(2) ?? "0.07"}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
