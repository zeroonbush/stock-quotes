"use client";

import { useState } from "react";
import { KlineChart } from "@/components/KlineChart";
import type { KlinePeriod } from "@/lib/types/stock";

interface ChartTabsProps {
  code: string;
}

const PERIODS: { key: KlinePeriod; label: string }[] = [
  { key: "minute", label: "分时" },
  { key: "day", label: "日K" },
  { key: "week", label: "周K" },
  { key: "month", label: "月K" },
];

export const ChartTabs = ({ code }: ChartTabsProps) => {
  const [period, setPeriod] = useState<KlinePeriod>("day");

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {PERIODS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setPeriod(item.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              period === item.key
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <KlineChart code={code} period={period} />
    </div>
  );
};
