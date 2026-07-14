"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuotes } from "@/hooks/useQuotes";
import {
  displayCode,
  formatChange,
  formatPercent,
  formatPrice,
  getPriceColor,
} from "@/lib/format";
import type { WatchItem } from "@/lib/types/stock";
import { useWatchlistStore } from "@/stores/watchlist";

interface StockTableProps {
  items: WatchItem[];
}

export const StockTable = ({ items }: StockTableProps) => {
  const remove = useWatchlistStore((s) => s.remove);
  const codes = useMemo(() => items.map((i) => i.code), [items]);
  const { quotes, loading, error, lastUpdated } = useQuotes(codes, 5000);

  const quoteMap = useMemo(
    () => new Map(quotes.map((q) => [q.code, q])),
    [quotes],
  );

  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-950">
        <p className="text-zinc-600 dark:text-zinc-400">暂无自选股</p>
        <Link
          href="/search"
          className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          去搜索添加
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800">
        <span>{loading ? "更新中..." : "实时行情"}</span>
        <span>
          {lastUpdated
            ? `更新于 ${lastUpdated.toLocaleTimeString("zh-CN")}`
            : "等待更新"}
        </span>
      </div>

      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">名称</th>
              <th className="px-4 py-3 font-medium">代码</th>
              <th className="px-4 py-3 font-medium text-right">最新价</th>
              <th className="px-4 py-3 font-medium text-right">涨跌幅</th>
              <th className="px-4 py-3 font-medium text-right">涨跌额</th>
              <th className="px-4 py-3 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const quote = quoteMap.get(item.code);
              const percent = quote?.percent ?? 0;
              const color = getPriceColor(percent);

              return (
                <tr
                  key={item.code}
                  className="border-t border-zinc-100 hover:bg-zinc-50 dark:border-zinc-900 dark:hover:bg-zinc-900/50"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/stock/${item.code}`}
                      className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                    >
                      {item.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{displayCode(item.code)}</td>
                  <td className={`px-4 py-3 text-right font-medium ${color}`}>
                    {quote ? formatPrice(quote.now) : "-"}
                  </td>
                  <td className={`px-4 py-3 text-right ${color}`}>
                    {quote ? formatPercent(quote.percent) : "-"}
                  </td>
                  <td className={`px-4 py-3 text-right ${color}`}>
                    {quote ? formatChange(quote.change) : "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(item.code)}
                      className="text-zinc-400 transition hover:text-red-500"
                    >
                      移除
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
