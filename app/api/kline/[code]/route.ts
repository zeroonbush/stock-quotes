import { NextRequest, NextResponse } from "next/server";
import { getKlines } from "@/lib/stockService";
import type { KlinePeriod } from "@/lib/types/stock";

export const dynamic = "force-dynamic";

const VALID_PERIODS: KlinePeriod[] = ["minute", "day", "week", "month"];

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) => {
  try {
    const { code } = await params;
    const period = (req.nextUrl.searchParams.get("period") ?? "day") as KlinePeriod;
    const limit = Number(req.nextUrl.searchParams.get("limit") ?? "120");

    if (!VALID_PERIODS.includes(period)) {
      return NextResponse.json({ error: "invalid period" }, { status: 400 });
    }

    const data = await getKlines(code, period, limit);
    return NextResponse.json({ period, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "K线获取失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
