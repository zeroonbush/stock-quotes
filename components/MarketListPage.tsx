"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  displayCode,
  formatAmount,
  formatChange,
  formatPercent,
  formatPrice,
  getPriceColor,
} from "@/lib/format";
import type {
  MarketFilter,
  MarketListResult,
  MarketSortField,
  MarketSortOrder,
} from "@/lib/types/stock";
import { useWatchlistStore } from "@/stores/watchlist";

const MARKETS: { key: MarketFilter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "sh", label: "沪市" },
  { key: "sz", label: "深市" },
  { key: "bj", label: "北交所" },
];

const PAGE_SIZE_OPTIONS = [20, 50, 100];

const COLUMNS: { field: MarketSortField; label: string }[] = [
  { field: "price", label: "最新价" },
  { field: "percent", label: "涨跌幅" },
  { field: "amount", label: "成交额" },
  { field: "turnover", label: "换手率" },
  { field: "marketCap", label: "总市值" },
];

const REFRESH_INTERVAL_MS = 8000;

export const MarketListPage = () => {
  const [market, setMarket] = useState<MarketFilter>("all");
  const [sort, setSort] = useState<MarketSortField>("amount");
  const [order, setOrder] = useState<MarketSortOrder>("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [data, setData] = useState<MarketListResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const add = useWatchlistStore((s) => s.add);
  const has = useWatchlistStore((s) => s.has);
  const remove = useWatchlistStore((s) => s.remove);

  const totalPages = useMemo(() => {
    if (!data || !data.total) return 1;
    return Math.max(1, Math.ceil(data.total / pageSize));
  }, [data, pageSize]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        market,
        sort,
        order,
        page: String(page),
        pageSize: String(pageSize),
      });
      const res = await fetch(`/api/market?${qs.toString()}`);
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "全市场行情获取失败");
      }
      const json = (await res.json()) as MarketListResult;
      setData(json);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "全市场行情获取失败");
    } finally {
      setLoading(false);
    }
  }, [market, sort, order, page, pageSize]);

  useEffect(() => {
    const kick = window.setTimeout(() => {
      void fetchList();
    }, 0);
    const timer = window.setInterval(() => {
      void fetchList();
    }, REFRESH_INTERVAL_MS);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(timer);
    };
  }, [fetchList]);

  const handleSort = (field: MarketSortField) => {
    if (field === sort) {
      setOrder((o) => (o === "desc" ? "asc" : "desc"));
    } else {
      setSort(field);
      setOrder("desc");
    }
    setPage(1);
  };

  const handleMarket = (m: MarketFilter) => {
    setMarket(m);
    setPage(1);
  };

  const handlePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const sortIndicator = (field: MarketSortField) => {
    if (field !== sort) return "";
    return order === "desc" ? " ↓" : " ↑";
  };

  const items = data?.items ?? [];
  const pageBtn =
    "rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">全部A股</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {data
              ? `共 ${data.total.toLocaleString("zh-CN")} 只股票 · 每 ${REFRESH_INTERVAL_MS / 1000}s 自动刷新`
              : `每 ${REFRESH_INTERVAL_MS / 1000}s 自动刷新`}
          </p>
        </div>
        <div className="text-right text-xs text-zinc-500">
          {loading && <span className="mr-2">更新中…</span>}
          {lastUpdated
            ? `更新于 ${lastUpdated.toLocaleTimeString("zh-CN")}`
            : "等待更新"}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {MARKETS.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => handleMarket(m.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              market === m.key
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {m.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 text-sm text-zinc-500">
          <span>每页</span>
          <select
            value={pageSize}
            onChange={(e) => handlePageSize(Number(e.target.value))}
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-zinc-50 text-left text-zinc-500 dark:bg-zinc-900">
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-4 py-3 font-medium">序号</th>
                <th className="px-4 py-3 font-medium">名称 / 代码</th>
                {COLUMNS.map((col) => (
                  <th
                    key={col.field}
                    onClick={() => handleSort(col.field)}
                    className={`cursor-pointer select-none px-4 py-3 text-right font-medium transition hover:text-zinc-900 dark:hover:text-white ${
                      sort === col.field ? "text-zinc-900 dark:text-white" : ""
                    }`}
                  >
                    {col.label}
                    {sortIndicator(col.field)}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {!items.length && !loading && (
                <tr>
                  <td
                    colSpan={COLUMNS.length + 3}
                    className="px-4 py-10 text-center text-zinc-500"
                  >
                    暂无数据
                  </td>
                </tr>
              )}
              {items.map((item, idx) => {
                const color = getPriceColor(item.percent);
                const added = has(item.code);
                const rowIndex = (page - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={item.code}
                    className="border-t border-zinc-100 hover:bg-zinc-50 dark:border-zinc-900 dark:hover:bg-zinc-900/50"
                  >
                    <td className="px-4 py-3 text-zinc-400">{rowIndex}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/stock/${item.code}`}
                        className="block font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs text-zinc-500">
                        {displayCode(item.code)}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-right font-medium ${color}`}>
                      {item.now > 0 ? formatPrice(item.now) : "-"}
                    </td>
                    <td className={`px-4 py-3 text-right ${color}`}>
                      {item.now > 0
                        ? `${formatPercent(item.percent)} / ${formatChange(item.change)}`
                        : "停牌"}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-700 dark:text-zinc-300">
                      {formatAmount(item.amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-700 dark:text-zinc-300">
                      {item.turnover !== undefined
                        ? `${item.turnover.toFixed(2)}%`
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-700 dark:text-zinc-300">
                      {formatAmount(item.marketCap)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {added ? (
                        <button
                          type="button"
                          onClick={() => remove(item.code)}
                          className="text-xs text-zinc-400 transition hover:text-red-500"
                        >
                          已加自选 · 移除
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            add({
                              code: item.code,
                              name: item.name,
                              addedAt: Date.now(),
                            })
                          }
                          className="rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                        >
                          加自选
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
          <span>
            第 {page} / {totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(1)}
              className={pageBtn}
            >
              首页
            </button>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={pageBtn}
            >
              上一页
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className={pageBtn}
            >
              下一页
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(totalPages)}
              className={pageBtn}
            >
              末页
            </button>
          </div>
        </div>
      </div>

      <p className="shrink-0 text-xs text-zinc-400">
        行情数据来自公开接口，延迟仅供参考，不构成投资建议。
      </p>
    </div>
  );
};
