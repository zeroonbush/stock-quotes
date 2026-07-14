export type KlinePeriod = "minute" | "day" | "week" | "month";

export interface WatchItem {
  code: string;
  name: string;
  addedAt: number;
}

export interface StockQuote {
  code: string;
  name: string;
  now: number;
  percent: number;
  change: number;
  low: number;
  high: number;
  yesterday: number;
  source?: string;
}

export interface StockSearchResult {
  code: string;
  name: string;
  market: "SH" | "SZ";
}

export interface KlineBar {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume?: number;
}

export interface MinuteBar {
  time: string;
  price: number;
  avgPrice: number;
  volume: number;
}

export interface StockDetail extends StockQuote {
  open?: number;
  volume?: number;
  amount?: number;
  turnover?: number;
  pe?: number;
  pb?: number;
  marketCap?: number;
}

export type MarketFilter = "all" | "sh" | "sz" | "bj";

export type MarketSortField =
  | "percent"
  | "price"
  | "amount"
  | "turnover"
  | "marketCap";

export type MarketSortOrder = "asc" | "desc";

export interface MarketQuote {
  code: string;
  name: string;
  now: number;
  percent: number;
  change: number;
  open: number;
  high: number;
  low: number;
  yesterday: number;
  volume?: number;
  amount?: number;
  turnover?: number;
  pe?: number;
  pb?: number;
  marketCap?: number;
}

export interface MarketListResult {
  items: MarketQuote[];
  total: number;
  page: number;
  pageSize: number;
  market: MarketFilter;
  sort: MarketSortField;
  order: MarketSortOrder;
}
