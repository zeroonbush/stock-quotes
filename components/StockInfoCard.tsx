"use client";

import { useEffect, useState } from "react";
import { formatAmount, formatVolume } from "@/lib/format";
import type { StockDetail } from "@/lib/types/stock";

interface StockInfoCardProps {
  code: string;
}

export const StockInfoCard = ({ code }: StockInfoCardProps) => {
  const [detail, setDetail] = useState<StockDetail | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`/api/detail/${encodeURIComponent(code)}`);
        if (!res.ok) {
          return;
        }
        const data = (await res.json()) as StockDetail;
        setDetail(data);
      } catch {
        // ponytail: detail card is best-effort; header already shows core quote
      }
    };

    void fetchDetail();
  }, [code]);

  if (!detail) {
    return null;
  }

  const items = [
    { label: "今开", value: detail.open?.toFixed(2) ?? "-" },
    { label: "最高", value: detail.high.toFixed(2) },
    { label: "最低", value: detail.low.toFixed(2) },
    { label: "昨收", value: detail.yesterday.toFixed(2) },
    { label: "成交量", value: formatVolume(detail.volume) },
    { label: "成交额", value: formatAmount(detail.amount) },
    { label: "换手率", value: detail.turnover ? `${detail.turnover.toFixed(2)}%` : "-" },
    { label: "市盈率", value: detail.pe?.toFixed(2) ?? "-" },
    { label: "市净率", value: detail.pb?.toFixed(2) ?? "-" },
    { label: "总市值", value: formatAmount(detail.marketCap) },
  ];

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="mb-4 text-sm font-medium text-zinc-500">基本信息</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-xs text-zinc-500">{item.label}</dt>
            <dd className="mt-1 text-sm font-medium">{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-zinc-400">
        行情数据来自公开接口，延迟仅供参考，不构成投资建议。
      </p>
    </div>
  );
};
