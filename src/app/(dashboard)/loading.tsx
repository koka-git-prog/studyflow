/**
 * 認証後エリア共通のローディングスケルトン
 * ページ遷移やデータ再取得中の視覚的なガタつきを軽減する
 */
export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="読み込み中"
      className="space-y-6"
    >
      <span className="sr-only">画面データを読み込んでいます...</span>

      {/* ヘッダー部分スケルトン */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded-md bg-slate-200/80" />
          <div className="h-4 w-64 max-w-full animate-pulse rounded-md bg-slate-200/60" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-9 w-28 animate-pulse rounded-md bg-slate-200/80" />
          <div className="h-9 w-28 animate-pulse rounded-md bg-slate-200/60" />
        </div>
      </div>

      {/* サマリーカード3枚スケルトン */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200/80" />
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-200/70" />
            </div>
            <div className="mt-4 h-7 w-20 animate-pulse rounded bg-slate-200/90" />
            <div className="mt-2 h-3 w-32 animate-pulse rounded bg-slate-200/60" />
          </div>
        ))}
      </div>

      {/* メインカード領域スケルトン */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="space-y-2">
          <div className="h-5 w-44 animate-pulse rounded bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-slate-200/60" />
        </div>

        <div className="mt-5 space-y-3">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex items-center gap-3 rounded-lg border border-slate-100 p-3.5"
            >
              <div className="h-6 w-6 shrink-0 animate-pulse rounded-full bg-slate-200/80" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200/80" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200/60" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}