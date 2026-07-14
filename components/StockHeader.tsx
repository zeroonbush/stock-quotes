"use client";

import { useEffect, useState } from "react";
import {
  displayCode,
  formatChange,
  formatPercent,
  formatPrice,
  getPriceColor,
} from "@/lib/format";
import type { StockDetail } from "@/lib/types/stock";

interface StockHeaderProps {
  code: string;
  initialName?: string;
}

export const StockHeader = ({ code, initialName }: StockHeaderProps) => {
  const [detail, setDetail] = useState<StockDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`/api/detail/${encodeURIComponent(code)}`);
        if (!res.ok) {
          const body = (await res.json()) as { error?: string };
          throw new Error(body.error ?? "详情加载失败");
        }
        const data = (await res.json()) as StockDetail;
        setDetail(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "详情加载失败");
      }
    };

    void fetchDetail();
    const timer = window.setInterval(() => {
      void fetchDetail();
    }, 3000);

    return () => window.clearInterval(timer);
  }, [code]);

  const name = detail?.name ?? initialName ?? code;
  const percent = detail?.percent ?? 0;
  const color = getPriceColor(percent);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{name}</h1>
          <p className="mt-1 text-sm text-zinc-500">{displayCode(code)}</p>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-semibold ${color}`}>
            {detail ? formatPrice(detail.now) : "-"}
          </div>
          <div className={`mt-1 text-sm ${color}`}>
            {detail
              ? `${formatChange(detail.change)} (${formatPercent(detail.percent)})`
              : "-"}
          </div>
        </div>
      </div>
      {error && (
        <p className="mt-3 text-sm text-red-500">{error}</p>
      )}
    </div>
  );
};
