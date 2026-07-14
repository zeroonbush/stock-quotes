"use client";

import { useCallback, useEffect, useState } from "react";
import type { StockQuote } from "@/lib/types/stock";

interface UseQuotesResult {
  quotes: StockQuote[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

export const useQuotes = (
  codes: string[],
  intervalMs = 5000,
): UseQuotesResult => {
  const [quotes, setQuotes] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const codesKey = codes.slice().sort().join(",");

  const refresh = useCallback(async () => {
    if (!codesKey) {
      setQuotes([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/quotes?codes=${encodeURIComponent(codesKey)}`);
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "行情获取失败");
      }

      const data = (await res.json()) as StockQuote[];
      setQuotes(data);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "行情获取失败");
    } finally {
      setLoading(false);
    }
  }, [codesKey]);

  useEffect(() => {
    void refresh();
    if (!codesKey) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      void refresh();
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [codesKey, intervalMs, refresh]);

  return { quotes, loading, error, lastUpdated, refresh };
};
