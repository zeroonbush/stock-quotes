"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import type { EChartsOption } from "echarts";
import type { KlineBar, KlinePeriod, MinuteBar } from "@/lib/types/stock";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

interface KlineChartProps {
  code: string;
  period: KlinePeriod;
}

const calcMa = (data: number[], day: number): (number | "-")[] =>
  data.map((_, i) => {
    if (i < day - 1) {
      return "-";
    }
    const slice = data.slice(i - day + 1, i + 1);
    return Number((slice.reduce((a, b) => a + b, 0) / day).toFixed(2));
  });

export const KlineChart = ({ code, period }: KlineChartProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bars, setBars] = useState<KlineBar[] | MinuteBar[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/kline/${encodeURIComponent(code)}?period=${period}&limit=120`,
        );
        if (!res.ok) {
          const body = (await res.json()) as { error?: string };
          throw new Error(body.error ?? "K线加载失败");
        }

        const json = (await res.json()) as { data: KlineBar[] | MinuteBar[] };
        setBars(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "K线加载失败");
        setBars([]);
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, [code, period]);

  const option = useMemo((): EChartsOption => {
    if (!bars.length) {
      return {};
    }

    if (period === "minute") {
      const minuteBars = bars as MinuteBar[];
      const times = minuteBars.map((b) => b.time);
      const prices = minuteBars.map((b) => b.price);
      const avgPrices = minuteBars.map((b) => b.avgPrice);

      return {
        animation: false,
        grid: { left: 48, right: 16, top: 24, bottom: 48 },
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: times, boundaryGap: false },
        yAxis: { type: "value", scale: true },
        series: [
          {
            name: "价格",
            type: "line",
            data: prices,
            showSymbol: false,
            lineStyle: { width: 1.5, color: "#2563eb" },
            areaStyle: { color: "rgba(37, 99, 235, 0.08)" },
          },
          {
            name: "均价",
            type: "line",
            data: avgPrices,
            showSymbol: false,
            lineStyle: { width: 1, color: "#f59e0b" },
          },
        ],
      };
    }

    const klineBars = bars as KlineBar[];
    const dates = klineBars.map((b) => b.date);
    const ohlc = klineBars.map((b) => [b.open, b.close, b.low, b.high]);
    const closes = klineBars.map((b) => b.close);
    const volumes = klineBars.map((b) => b.volume ?? 0);

    return {
      animation: false,
      tooltip: { trigger: "axis", axisPointer: { type: "cross" } },
      axisPointer: { link: [{ xAxisIndex: "all" }] },
      grid: [
        { left: 48, right: 16, top: 24, height: "58%" },
        { left: 48, right: 16, top: "72%", height: "16%" },
      ],
      xAxis: [
        { type: "category", data: dates, boundaryGap: true, gridIndex: 0 },
        { type: "category", data: dates, boundaryGap: true, gridIndex: 1, axisLabel: { show: false } },
      ],
      yAxis: [
        { scale: true, gridIndex: 0 },
        { scale: true, gridIndex: 1, splitNumber: 2 },
      ],
      dataZoom: [
        { type: "inside", xAxisIndex: [0, 1], start: 60, end: 100 },
        { show: true, xAxisIndex: [0, 1], type: "slider", bottom: 8, start: 60, end: 100 },
      ],
      series: [
        {
          name: "K线",
          type: "candlestick",
          data: ohlc,
          xAxisIndex: 0,
          yAxisIndex: 0,
          itemStyle: {
            color: "#ef4444",
            color0: "#10b981",
            borderColor: "#ef4444",
            borderColor0: "#10b981",
          },
        },
        {
          name: "MA5",
          type: "line",
          data: calcMa(closes, 5),
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: "#f59e0b" },
          xAxisIndex: 0,
          yAxisIndex: 0,
        },
        {
          name: "MA10",
          type: "line",
          data: calcMa(closes, 10),
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: "#8b5cf6" },
          xAxisIndex: 0,
          yAxisIndex: 0,
        },
        {
          name: "MA20",
          type: "line",
          data: calcMa(closes, 20),
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1, color: "#06b6d4" },
          xAxisIndex: 0,
          yAxisIndex: 0,
        },
        {
          name: "成交量",
          type: "bar",
          data: volumes,
          xAxisIndex: 1,
          yAxisIndex: 1,
          itemStyle: { color: "#94a3b8" },
        },
      ],
    };
  }, [bars, period]);

  if (loading) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
        图表加载中...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (!bars.length) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
        暂无图表数据
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
      <ReactECharts option={option} style={{ height: 420, width: "100%" }} notMerge />
    </div>
  );
};
