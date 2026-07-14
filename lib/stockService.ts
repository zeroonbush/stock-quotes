import { stocks } from "stock-api";
import { withCache } from "@/lib/cache";
import type {
  KlineBar,
  KlinePeriod,
  MarketFilter,
  MarketListResult,
  MarketQuote,
  MarketSortField,
  MarketSortOrder,
  MinuteBar,
  StockDetail,
  StockQuote,
  StockSearchResult,
} from "@/lib/types/stock";

const CACHE_TTL_MS = 4000;

export const normalizeCode = (raw: string): string => {
  const trimmed = raw.trim().toUpperCase();
  if (/^(SH|SZ)\d{6}$/.test(trimmed)) {
    return trimmed;
  }

  const digits = trimmed.replace(/[^0-9]/g, "");
  if (digits.length !== 6) {
    throw new Error(`无效股票代码: ${raw}`);
  }

  if (digits.startsWith("6") || digits.startsWith("5") || digits.startsWith("9")) {
    return `SH${digits}`;
  }

  return `SZ${digits}`;
};

const toSecId = (code: string): string => {
  const normalized = normalizeCode(code);
  const digits = normalized.slice(2);
  const market = normalized.startsWith("SH") ? "1" : "0";
  return `${market}.${digits}`;
};

const toQuote = (stock: {
  code: string;
  name: string;
  now: number;
  percent: number;
  low: number;
  high: number;
  yesterday: number;
  source?: string;
}): StockQuote => ({
  code: stock.code,
  name: stock.name,
  now: stock.now,
  percent: stock.percent,
  change: stock.now - stock.yesterday,
  low: stock.low,
  high: stock.high,
  yesterday: stock.yesterday,
  source: stock.source,
});

export const searchStocks = async (keyword: string): Promise<StockSearchResult[]> => {
  if (!keyword.trim()) {
    return [];
  }

  return withCache(`search:${keyword}`, CACHE_TTL_MS, async () => {
    const results = await stocks.auto.searchStocks(keyword.trim());
    return results.map((item) => ({
      code: item.code,
      name: item.name,
      market: item.code.startsWith("SH") ? ("SH" as const) : ("SZ" as const),
    }));
  });
};

export const getQuotes = async (codes: string[]): Promise<StockQuote[]> => {
  const normalized = codes.map(normalizeCode);
  const cacheKey = `quotes:${normalized.sort().join(",")}`;

  return withCache(cacheKey, CACHE_TTL_MS, async () => {
    const results = await stocks.auto.getStocks(normalized);
    return results.map(toQuote);
  });
};

export const getKlines = async (
  code: string,
  period: KlinePeriod,
  limit = 120,
): Promise<KlineBar[] | MinuteBar[]> => {
  const normalized = normalizeCode(code);
  const cacheKey = `kline:${normalized}:${period}:${limit}`;

  return withCache(cacheKey, period === "minute" ? 3000 : 30000, async () => {
    if (period === "minute") {
      return fetchMinuteBars(normalized);
    }

    const apiPeriod = period === "day" ? "day" : period === "week" ? "week" : "month";
    const klines = await stocks.auto.getKlines(normalized, {
      period: apiPeriod,
      count: limit,
    });

    return klines.map((bar) => ({
      date: bar.date,
      open: bar.open,
      close: bar.close,
      high: bar.high,
      low: bar.low,
      volume: bar.volume,
    }));
  });
};

const fetchMinuteBars = async (code: string): Promise<MinuteBar[]> => {
  const normalized = normalizeCode(code);
  const tencentCode = normalized.toLowerCase();
  const url = `https://web.ifzq.gtimg.cn/appstock/app/minute/query?code=${tencentCode}`;

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) {
    throw new Error("分时数据获取失败");
  }

  const json = (await res.json()) as {
    data?: Record<string, { data?: { data?: string[]; pre?: string } }>;
  };

  const payload = json.data?.[tencentCode]?.data;
  const rows = payload?.data ?? [];
  const prePrice = Number(payload?.pre) || 0;

  let totalAmount = 0;
  let totalVolume = 0;

  return rows.map((row) => {
    const [time, priceRaw, volumeRaw] = row.split(" ");
    const price = Number(priceRaw) || prePrice;
    const volume = Number(volumeRaw) || 0;
    totalAmount += price * volume;
    totalVolume += volume;
    const avgPrice = totalVolume > 0 ? totalAmount / totalVolume : prePrice;

    const hh = time.slice(0, 2);
    const mm = time.slice(2, 4);
    return {
      time: `${hh}:${mm}`,
      price,
      avgPrice: Number(avgPrice.toFixed(2)),
      volume,
    };
  });
};

export const getStockDetail = async (code: string): Promise<StockDetail> => {
  const normalized = normalizeCode(code);

  return withCache(`detail:${normalized}`, CACHE_TTL_MS, async () => {
    const [stock, extra] = await Promise.all([
      stocks.auto.getStock(normalized),
      fetchEastMoneyDetail(normalized),
    ]);

    const base = toQuote(stock);
    return { ...base, ...extra };
  });
};

const fetchEastMoneyDetail = async (
  code: string,
): Promise<Partial<StockDetail>> => {
  const secid = toSecId(code);

  try {
    const url = `https://push2.eastmoney.com/api/qt/stock/get?secid=${secid}&fields=f43,f44,f45,f46,f47,f48,f57,f58,f60,f116,f117,f162,f167,f168,f169,f170`;
    const res = await fetch(url, {
      headers: { Referer: "https://quote.eastmoney.com/" },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return {};
    }

    const json = (await res.json()) as { data?: Record<string, number> };
    const d = json.data;
    if (!d) {
      return {};
    }

    const scale = d.f43 && d.f43 > 1000 ? 100 : 1;

    return {
      open: d.f46 ? d.f46 / scale : undefined,
      volume: d.f47,
      amount: d.f48,
      turnover: d.f168 ? d.f168 / 100 : undefined,
      pe: d.f162 ? d.f162 / 100 : undefined,
      pb: d.f167 ? d.f167 / 100 : undefined,
      marketCap: d.f116,
    };
  } catch {
    return {};
  }
};

const MARKET_FS: Record<MarketFilter, string> = {
  all: "m:0+t:6,m:0+t:80,m:1+t:2,m:1+t:23,m:0+t:81+s:2048",
  sh: "m:1+t:2,m:1+t:23",
  sz: "m:0+t:6,m:0+t:80",
  bj: "m:0+t:81+s:2048",
};

const SORT_FID: Record<MarketSortField, string> = {
  percent: "f3",
  price: "f2",
  amount: "f6",
  turnover: "f8",
  marketCap: "f20",
};

const clampInt = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, Math.trunc(value)));

const toMarketCode = (marketId: number, digits: string): string => {
  const prefix = marketId === 1 ? "SH" : "SZ";
  return `${prefix}${digits}`;
};

const parseNumber = (raw: unknown): number | undefined => {
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return undefined;
  }
  return raw;
};

const priceOr = (raw: unknown): number => {
  const n = parseNumber(raw);
  return n === undefined ? 0 : n;
};

const percentOr = (raw: unknown): number => {
  const n = parseNumber(raw);
  return n === undefined ? 0 : n / 100;
};

export interface GetMarketListParams {
  market?: MarketFilter;
  page?: number;
  pageSize?: number;
  sort?: MarketSortField;
  order?: MarketSortOrder;
}

export const getMarketList = async (
  params: GetMarketListParams = {},
): Promise<MarketListResult> => {
  const market: MarketFilter = params.market ?? "all";
  const sort: MarketSortField = params.sort ?? "amount";
  const order: MarketSortOrder = params.order ?? "desc";
  const page = clampInt(params.page ?? 1, 1, 500);
  const pageSize = clampInt(params.pageSize ?? 20, 10, 100);

  const cacheKey = `market:${market}:${sort}:${order}:${page}:${pageSize}`;

  return withCache(cacheKey, 5000, async () => {
    const search = new URLSearchParams({
      pn: String(page),
      pz: String(pageSize),
      po: order === "desc" ? "1" : "0",
      np: "1",
      fltt: "2",
      invt: "2",
      fid: SORT_FID[sort],
      fs: MARKET_FS[market],
      fields:
        "f2,f3,f4,f5,f6,f7,f8,f9,f12,f13,f14,f15,f16,f17,f18,f20,f23",
    });

    const url = `https://push2.eastmoney.com/api/qt/clist/get?${search.toString()}`;
    const res = await fetch(url, {
      headers: { Referer: "https://quote.eastmoney.com/" },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      throw new Error(`全市场行情获取失败: ${res.status}`);
    }

    const json = (await res.json()) as {
      data?: {
        total?: number;
        diff?: Array<Record<string, number | string>>;
      };
    };

    const total = json.data?.total ?? 0;
    const diff = json.data?.diff ?? [];

    const items: MarketQuote[] = diff.map((row) => {
      const marketId = Number(row.f13);
      const digits = String(row.f12);
      const code = toMarketCode(marketId, digits);
      const now = priceOr(row.f2);
      const yesterday = priceOr(row.f18);
      const percent = percentOr(row.f3);
      const rawChange = parseNumber(row.f4);
      const open = priceOr(row.f17);
      const high = priceOr(row.f15);
      const low = priceOr(row.f16);
      const turnoverRaw = parseNumber(row.f8);
      const peRaw = parseNumber(row.f9);
      const pbRaw = parseNumber(row.f23);

      return {
        code,
        name: String(row.f14 ?? ""),
        now,
        yesterday,
        percent,
        change: rawChange ?? (now && yesterday ? now - yesterday : 0),
        open,
        high,
        low,
        volume: parseNumber(row.f5),
        amount: parseNumber(row.f6),
        turnover: turnoverRaw === undefined ? undefined : turnoverRaw,
        pe: peRaw,
        pb: pbRaw,
        marketCap: parseNumber(row.f20),
      };
    });

    return {
      items,
      total,
      page,
      pageSize,
      market,
      sort,
      order,
    };
  });
};
