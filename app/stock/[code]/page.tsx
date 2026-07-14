import { ChartTabs } from "@/components/ChartTabs";
import { StockHeader } from "@/components/StockHeader";
import { StockInfoCard } from "@/components/StockInfoCard";
import { normalizeCode } from "@/lib/stockService";

interface StockDetailPageProps {
  params: Promise<{ code: string }>;
}

export default async function StockDetailPage({ params }: StockDetailPageProps) {
  const { code: rawCode } = await params;
  const code = normalizeCode(rawCode);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto py-6">
      <StockHeader code={code} />
      <ChartTabs code={code} />
      <StockInfoCard code={code} />
    </div>
  );
}
