"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, LayoutDashboard, RotateCcw } from "lucide-react";

export interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * 認証後エリア（/dashboard, /tasks, /logs, /advice）専用の Error Boundary
 * 共通ナビゲーション（AppShell）を維持したままエラー表示と復旧操作を提供する
 */
export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error("[DashboardErrorBoundary]", error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center py-10 sm:py-16">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600"
          aria-hidden="true"
        >
          <AlertCircle className="h-6 w-6" />
        </div>

        <h2 className="mt-4 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          データの読み込みに失敗しました
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          通信状況が不安定な可能性があります。再試行ボタンを押すか、ホーム画面へ戻って操作をお試しください。
        </p>

        {error.digest && (
          <p className="mt-3 rounded-md bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-500">
            参照コード: {error.digest}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            もう一度読み込む
          </button>

          <Link
            href="/dashboard"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:w-auto"
          >
            <LayoutDashboard className="h-4 w-4" />
            ホームへ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}