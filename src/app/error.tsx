"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

import { APP_NAME } from "@/lib/constants";

export interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * アプリケーション全体の Error Boundary
 * 予期しないクライアント／サーバー描画エラー発生時に安全な復旧導線を提供する
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("[GlobalErrorBoundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600"
          aria-hidden="true"
        >
          <AlertTriangle className="h-6 w-6" />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-red-600">
          Unexpected Error
        </p>
        <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          画面の表示中にエラーが発生しました
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          一時的な通信エラーまたはシステム上の問題が発生しました。時間をおいて再度お試しいただくか、トップページへお戻りください。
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
            再試行する
          </button>

          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:w-auto"
          >
            <Home className="h-4 w-4" />
            {APP_NAME} トップへ
          </Link>
        </div>
      </div>
    </div>
  );
}