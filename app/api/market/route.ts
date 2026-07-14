import { NextRequest, NextResponse } from "next/server";
import { getMarketList } from "@/lib/stockService";
import type {
  MarketFilter,
  MarketSortField,
  MarketSortOrder,
} from "@/lib/types/stock";

export const dynamic = "force-dynamic";

const VALID_MARKETS: MarketFilter[] = ["all", "sh", "sz", "bj"];
const VALID_SORTS: MarketSortField[] = [
  "percent",
  "price",
  "amount",
  "turnover",
  "marketCap",
];
const VALID_ORDERS: MarketSortOrder[] = ["asc", "desc"];

export const GET = async (req: NextRequest) => {
  try {
    const sp = req.nextUrl.searchParams;
    const market = (sp.get("market") ?? "all") as MarketFilter;
    const sort = (sp.get("sort") ?? "amount") as MarketSortField;
    const order = (sp.get("order") ?? "desc") as MarketSortOrder;
    const page = Number(sp.get("page") ?? "1");
    const pageSize = Number(sp.get("pageSize") ?? "20");

    if (!VALID_MARKETS.includes(market)) {
      return NextResponse.json({ error: "invalid market" }, { status: 400 });
    }
    if (!VALID_SORTS.includes(sort)) {
      return NextResponse.json({ error: "invalid sort" }, { status: 400 });
    }
    if (!VALID_ORDERS.includes(order)) {
      return NextResponse.json({ error: "invalid order" }, { status: 400 });
    }

    const result = await getMarketList({ market, sort, order, page, pageSize });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "全市场行情获取失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
