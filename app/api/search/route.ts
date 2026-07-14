import { NextRequest, NextResponse } from "next/server";
import { searchStocks } from "@/lib/stockService";

export const dynamic = "force-dynamic";

export const GET = async (req: NextRequest) => {
  try {
    const q = req.nextUrl.searchParams.get("q") ?? "";
    if (!q.trim()) {
      return NextResponse.json([]);
    }

    const results = await searchStocks(q);
    return NextResponse.json(results);
  } catch (error) {
    const message = error instanceof Error ? error.message : "搜索失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
