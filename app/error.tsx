"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30">
      <h2 className="text-lg font-semibold text-red-700 dark:text-red-300">
        页面加载失败
      </h2>
      <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
      >
        重试
      </button>
    </div>
  );
}
