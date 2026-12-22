import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `利用規約 | ${APP_NAME}`,
  description: `${APP_NAME} の利用規約です。`,
};

/**
 * 利用規約ページ（/terms）
 */
export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-indigo-600"
          >
            <BookOpen className="h-5 w-5" />
            <span>{APP_NAME}</span>
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/login"
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-600 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              ログイン画面へ
            </Link>
            <Link
              href="/signup"
              className="font-medium text-indigo-600 hover:underline"
            >
              新規登録へ
            </Link>
          </div>
        </div>

        <main className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <header className="border-b border-slate-200 pb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              利用規約
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              最終更新日: 2026年12月16日
            </p>
          </header>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
            <p>
              本利用規約（以下「本規約」といいます。）は、{APP_NAME}
              運営者（以下「当方」といいます。）が提供する学習管理Webアプリケーション「
              {APP_NAME}
              」（以下「本サービス」といいます。）の利用条件を定めるものです。登録ユーザーの皆さま（以下「ユーザー」といいます。）には、本規約に同意のうえ本サービスをご利用いただきます。
            </p>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第1条（適用および利用登録）
              </h2>
              <p>
                1.
                本規約は、ユーザーと当方との間の本サービスの利用に関わる一切の関係に適用されます。
              </p>
              <p>
                2.
                利用希望者が本規約に同意のうえ所定の方法によりアカウント登録を完了した時点で、本規約に基づく利用契約が成立するものとします。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第2条（アカウント管理）
              </h2>
              <p>
                ユーザーは、自己の責任において本サービスのアカウント情報（メールアドレス、パスワード、連携する外部認証アカウント等）を適切に管理するものとし、第三者に利用させたり、貸与・譲渡等をしてはなりません。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第3条（禁止事項）
              </h2>
              <p>
                ユーザーは、本サービスの利用にあたり、以下の行為をしてはなりません。
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>法令または公序良俗に違反する行為</li>
                <li>
                  本サービスのサーバーやネットワーク機能に過度な負荷をかける行為、または不正アクセスを試みる行為
                </li>
                <li>
                  本サービスの不具合を意図的に利用する行為、または自動化された手段による大量リクエスト送信
                </li>
                <li>
                  他のユーザーまたは第三者の権利・プライバシー・名誉を侵害する行為
                </li>
                <li>その他、当方が不適切と判断する行為</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第4条（AI学習アドバイス機能の免責）
              </h2>
              <p>
                1.
                本サービスが提供するAIによる学習計画および優先順位の提案は、ユーザーが登録したタスク・学習履歴をもとに生成される参考情報です。
              </p>
              <p>
                2.
                当方は、AI提案の正確性、完全性、特定の試験・単位取得・資格合格等の結果を保証するものではありません。最終的な学習計画の判断はユーザー自身の責任で行うものとします。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第5条（サービスの変更・停止・終了）
              </h2>
              <p>
                当方は、システム保守、外部クラウド基盤・AI APIの仕様変更や障害、その他やむを得ない事由がある場合、ユーザーへ事前通知することなく本サービスの全部または一部の内容を変更、停止または終了することができるものとします。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第6条（免責事項）
              </h2>
              <p>
                当方は、本サービスに起因してユーザーに生じたあらゆる損害について、当方の故意または重過失による場合を除き、一切の責任を負いません。重要な課題締切や学習データについては、必要に応じてユーザー自身でも控えを保管してください。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                第7条（規約の変更および準拠法）
              </h2>
              <p>
                1.
                当方は、必要と判断した場合には本規約を変更できるものとし、変更後の規約は本サービス上に掲示した時点から効力を生じます。
              </p>
              <p>
                2. 本規約の解釈にあたっては、日本法を準拠法とします。
              </p>
            </section>
          </div>

          <footer className="mt-8 border-t border-slate-200 pt-5 text-sm text-slate-600">
            あわせて{" "}
            <Link
              href="/privacy"
              className="font-medium text-indigo-600 hover:underline"
            >
              プライバシーポリシー
            </Link>{" "}
            もご確認ください。
          </footer>
        </main>
      </div>
    </div>
  );
}