import { NextRequest, NextResponse } from "next/server";
import { getQuotes } from "@/lib/stockService";

export const dynamic = "force-dynamic";

export const GET = async (req: NextRequest) => {
  try {
    const codesParam = req.nextUrl.searchParams.get("codes") ?? "";
    const codes = codesParam.split(",").map((c) => c.trim()).filter(Boolean);

    if (!codes.length) {
      return NextResponse.json({ error: "codes required" }, { status: 400 });
    }

    const quotes = await getQuotes(codes);
    return NextResponse.json(quotes);
  } catch (error) {
    const message = error instanceof Error ? error.message : "行情获取失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
