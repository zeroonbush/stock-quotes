"use client";

import { StockTable } from "@/components/StockTable";
import { useWatchlistStore } from "@/stores/watchlist";

export const WatchlistPage = () => {
  const items = useWatchlistStore((s) => s.items);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto py-6">
      <div>
        <h1 className="text-2xl font-semibold">自选股</h1>
        <p className="mt-1 text-sm text-zinc-500">每 5 秒自动刷新行情</p>
      </div>
      <StockTable items={items} />
    </div>
  );
};
