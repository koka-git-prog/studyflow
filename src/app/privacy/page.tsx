import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `プライバシーポリシー | ${APP_NAME}`,
  description: `${APP_NAME} のプライバシーポリシーです。`,
};

/**
 * プライバシーポリシーページ（/privacy）
 */
export default function PrivacyPage() {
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
              プライバシーポリシー
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              最終更新日: 2026年12月16日
            </p>
          </header>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
            <p>
              {APP_NAME}
              運営者（以下「当方」といいます。）は、学習管理Webアプリケーション「
              {APP_NAME}
              」（以下「本サービス」といいます。）におけるユーザーの個人情報の取扱いについて、以下のとおりプライバシーポリシーを定めます。
            </p>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                1. 取得する情報
              </h2>
              <p>当方は、本サービスの提供にあたり以下の情報を取得します。</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  アカウント登録・認証情報（メールアドレス、表示名、プロフィール画像、およびGoogle認証利用時に提供される基本プロフィール情報）
                </li>
                <li>
                  ユーザーが入力した学習データ（タスク名、科目名、締切日、見積時間、学習記録時間、学習日、メモ）
                </li>
                <li>
                  AI学習アドバイス機能の生成履歴および利用回数に関する情報
                </li>
                <li>
                  サービスの品質向上・障害調査のためのアクセス解析情報（閲覧ページ、端末種別等の匿名化された統計データ）
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                2. 利用目的
              </h2>
              <p>取得した情報は、以下の目的のために利用します。</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>本サービスの提供、本人認証、データ保存および同期のため</li>
                <li>
                  ユーザーのタスク・学習記録に応じたAI学習計画アドバイスの生成のため
                </li>
                <li>
                  不正利用の防止、レート制限管理およびセキュリティ維持のため
                </li>
                <li>
                  本サービスの機能改善、不具合修正およびお問い合わせ対応のため
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                3. 外部サービスの利用について
              </h2>
              <p>
                本サービスでは、システム運用・認証・AI機能提供のために以下の外部クラウドサービスを利用しています。これらのサービスには、機能提供に必要な最小限のデータのみが送信されます。
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Supabase</strong>：ユーザー認証、データベースおよびプロフィール画像の保管
                </li>
                <li>
                  <strong>Vercel</strong>：Webアプリケーションの配信および匿名化されたアクセス解析
                </li>
                <li>
                  <strong>Google Gemini API</strong>：AI学習アドバイス生成のためのタスク・学習時間情報の処理
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                4. 安全管理措置
              </h2>
              <p>
                当方は、ユーザーデータの漏えい、滅失または毀損を防止するため、通信の暗号化（HTTPS）およびデータベースの行レベルセキュリティ（RLS）によるユーザー単位のアクセス制御を実施し、適切な安全管理に努めます。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                5. 第三者提供の制限
              </h2>
              <p>
                当方は、法令に基づく場合や前項に記載したサービス運営上の業務委託先への提供を除き、あらかじめユーザーの同意を得ることなく個人情報を第三者に提供しません。
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                6. ポリシーの変更およびお問い合わせ
              </h2>
              <p>
                本ポリシーの内容は、法令の改正や本サービスの機能追加に応じて変更されることがあります。変更後のプライバシーポリシーは、本ページに掲載した時点から効力を生じるものとします。本サービスに関するご質問・ご要望は、アプリ内の「質問・お問い合わせ」窓口よりご連絡ください。
              </p>
            </section>
          </div>

          <footer className="mt-8 border-t border-slate-200 pt-5 text-sm text-slate-600">
            あわせて{" "}
            <Link
              href="/terms"
              className="font-medium text-indigo-600 hover:underline"
            >
              利用規約
            </Link>{" "}
            もご確認ください。
          </footer>
        </main>
      </div>
    </div>
  );
}