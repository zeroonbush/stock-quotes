export const formatPrice = (value: number): string =>
  value.toFixed(value >= 100 ? 2 : 3);

export const formatPercent = (value: number): string =>
  `${value >= 0 ? "+" : ""}${(value * 100).toFixed(2)}%`;

export const formatChange = (value: number): string =>
  `${value >= 0 ? "+" : ""}${formatPrice(value)}`;

export const formatVolume = (value?: number): string => {
  if (value === undefined || Number.isNaN(value)) {
    return "-";
  }
  if (value >= 100000000) {
    return `${(value / 100000000).toFixed(2)}亿`;
  }
  if (value >= 10000) {
    return `${(value / 10000).toFixed(2)}万`;
  }
  return value.toFixed(0);
};

export const formatAmount = (value?: number): string => {
  if (value === undefined || Number.isNaN(value)) {
    return "-";
  }
  if (value >= 100000000) {
    return `${(value / 100000000).toFixed(2)}亿`;
  }
  if (value >= 10000) {
    return `${(value / 10000).toFixed(2)}万`;
  }
  return value.toFixed(0);
};

export const getPriceColor = (percent: number): string => {
  if (percent > 0) {
    return "text-red-500";
  }
  if (percent < 0) {
    return "text-emerald-500";
  }
  return "text-zinc-500";
};

export const displayCode = (code: string): string => {
  const market = code.startsWith("SH") ? "SH" : "SZ";
  return `${code.slice(2)}.${market}`;
};
