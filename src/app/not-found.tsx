import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, LayoutDashboard } from "lucide-react";

import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `ページが見つかりません | ${APP_NAME}`,
};

/**
 * カスタム 404 Not Found ページ
 * 存在しないURLへアクセスされた際に表示する
 */
export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600"
          aria-hidden="true"
        >
          <Compass className="h-6 w-6" />
        </div>

        <p className="mt-4 inline-block rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold tracking-wider text-indigo-700">
          404 NOT FOUND
        </p>

        <h1 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          お探しのページが見つかりません
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          URLが変更されたか、削除された可能性があります。下のボタンから目的の画面へ移動してください。
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:w-auto"
          >
            <LayoutDashboard className="h-4 w-4" />
            ダッシュボードへ
          </Link>

          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            トップページへ
          </Link>
        </div>
      </div>
    </div>
  );
}