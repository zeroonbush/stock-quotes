import { NextResponse } from "next/server";
import { getStockDetail } from "@/lib/stockService";

export const dynamic = "force-dynamic";

export const GET = async (
  _req: Request,
  { params }: { params: Promise<{ code: string }> },
) => {
  try {
    const { code } = await params;
    const detail = await getStockDetail(code);
    return NextResponse.json(detail);
  } catch (error) {
    const message = error instanceof Error ? error.message : "详情获取失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
