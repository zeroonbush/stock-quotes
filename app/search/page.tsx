import { SearchPanel } from "@/components/SearchPanel";

export default function SearchPage() {
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-6 overflow-y-auto py-6">
      <div>
        <h1 className="text-2xl font-semibold">搜索股票</h1>
        <p className="mt-1 text-sm text-zinc-500">搜索 A 股并添加到自选股</p>
      </div>
      <SearchPanel />
    </div>
  );
}
