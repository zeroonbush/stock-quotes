"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { displayCode } from "@/lib/format";
import type { StockSearchResult } from "@/lib/types/stock";
import { useWatchlistStore } from "@/stores/watchlist";

export const SearchPanel = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StockSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 300);
  const add = useWatchlistStore((s) => s.add);
  const has = useWatchlistStore((s) => s.has);

  useEffect(() => {
    const search = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(debouncedQuery)}`,
        );
        if (!res.ok) {
          const body = (await res.json()) as { error?: string };
          throw new Error(body.error ?? "搜索失败");
        }

        const data = (await res.json()) as StockSearchResult[];
        setResults(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "搜索失败");
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    void search();
  }, [debouncedQuery]);

  const handleAdd = (item: StockSearchResult) => {
    add({ code: item.code, name: item.name, addedAt: Date.now() });
  };

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="输入股票代码或名称，如 600519 或 茅台"
        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none ring-zinc-900 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950 dark:ring-white"
      />

      {loading && (
        <p className="text-sm text-zinc-500">搜索中...</p>
      )}

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {!loading && debouncedQuery && !results.length && !error && (
        <p className="text-sm text-zinc-500">未找到相关股票</p>
      )}

      <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
        {results.map((item) => {
          const added = has(item.code);
          return (
            <li
              key={item.code}
              className="flex items-center justify-between px-4 py-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-zinc-500">{displayCode(item.code)}</p>
              </div>
              <button
                type="button"
                disabled={added}
                onClick={() => handleAdd(item)}
                className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-zinc-300 dark:bg-white dark:text-zinc-900 disabled:dark:bg-zinc-700 disabled:dark:text-zinc-400"
              >
                {added ? "已添加" : "添加自选"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
