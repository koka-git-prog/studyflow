import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  NotebookPen,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AI_DAILY_LIMIT, APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

interface SamplePlanItem {
  rank: number;
  title: string;
  subject: string;
  dueLabel: string;
  allocatedMinutes: number;
  firstStep: string;
}

const SAMPLE_TODAY_PLAN: readonly SamplePlanItem[] = [
  {
    rank: 1,
    title: "情報工学レポート（第4回）",
    subject: "情報工学",
    dueLabel: "あと2日",
    allocatedMinutes: 50,
    firstStep: "指定PDFを開き、見出し3つと結論の箇条書きメモだけ作成する",
  },
  {
    rank: 2,
    title: "線形代数 小テスト範囲の演習",
    subject: "数学",
    dueLabel: "あと4日",
    allocatedMinutes: 40,
    firstStep: "教科書p.42の例題1〜2をノートに書き写して解き方を確認する",
  },
] as const;

const PAIN_POINTS = [
  {
    title: "締切が重なり、何から手をつけるか迷う",
    description:
      "レポート・小テスト・ゼミ発表の準備が同時進行し、優先順位を考えるだけで時間が過ぎてしまう。",
  },
  {
    title: "「最初の5分」が重くて先延ばししてしまう",
    description:
      "2時間勉強しようと意気込むほどハードルが上がり、結局スマホを見て1日が終わってしまう。",
  },
  {
    title: "学習記録が面倒で3日坊主になる",
    description:
      "高機能すぎる管理ツールは入力項目が多く、講義やバイトの合間に続けるのが難しい。",
  },
] as const;

const FEATURES = [
  {
    icon: CalendarClock,
    badge: "タスク管理",
    title: "締切と緊急度をひと目で整理",
    description:
      "課題名・科目・締切日を入れるだけで、期限切れ・今日・3日以内を自動で色分け表示。今やるべき課題を見落としません。",
    iconBgClass: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: NotebookPen,
    badge: "クイック記録",
    title: "1タップで続くシンプルな学習ログ",
    description:
      "15分・30分・60分・90分のプリセットボタンで素早く記録。今日と直近7日間の学習時間が自動で集計されます。",
    iconBgClass: "bg-amber-50 text-amber-600",
  },
  {
    icon: Sparkles,
    badge: "AI学習コーチ",
    title: "空き時間から「今日の作戦」を提案",
    description:
      "今日使える時間を選ぶだけで、締切と直近の学習履歴をAIが分析。優先順位・時間配分・最初の5分アクションを提案します。",
    iconBgClass: "bg-emerald-50 text-emerald-600",
  },
] as const;

const STEPS = [
  {
    step: "STEP 01",
    title: "締切のある課題を登録する",
    description:
      "レポートや試験範囲など、抱えているタスクを締切日と一緒にサッと追加します。",
  },
  {
    step: "STEP 02",
    title: "今日使える空き時間を選ぶ",
    description:
      "「今日は60分だけ」「休日は180分」など、その日の予定に合わせて学習可能時間を選択します。",
  },
  {
    step: "STEP 03",
    title: "最初の5分から始めて記録する",
    description:
      "AIが提案した小さな一歩から着手し、終わったらワンタップで学習時間を記録して積み上げます。",
  },
] as const;

const FAQS = [
  {
    question: "本当に無料で利用できますか？",
    answer: `はい、アカウント登録・タスク管理・学習記録はすべて無料です。AI学習コーチによるプラン生成も1日${AI_DAILY_LIMIT}回まで無料でご利用いただけます。`,
  },
  {
    question: "スマートフォンからでも使いやすいですか？",
    answer:
      "はい、PC・スマートフォンの両方に対応しています。通学中の電車内でスマホからタスクを確認し、帰宅後にPCで作業するといった使い方もスムーズです。",
  },
  {
    question: "学習記録がまだ0件でもAIは使えますか？",
    answer:
      "はい、タスクを1件以上登録していれば利用できます。学習記録が溜まるほど、直近7日間のペースを踏まえたより実践的な提案になります。",
  },
] as const;

/**
 * ランディングページ（SCR-01）
 * 認証済みユーザーは /dashboard へリダイレクトし、未ログイン訪問者へ価値訴求・登録導線を提供する
 */
export default async function LandingPage() {
  let isAuthenticated = false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  if (isAuthenticated) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* ヘッダーナビゲーション */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpenCheck className="h-4 w-4" />
            </span>
            <span>{APP_NAME}</span>
          </Link>

          <nav aria-label="グローバルナビゲーション" className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              ログイン
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center justify-center gap-1 rounded-md bg-indigo-600 px-3.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              無料で始める
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* ヒーローセクション */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 py-14 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            {/* 左カラム：コピー＆CTA */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex flex-wrap items-center gap-2">
                <Badge className="bg-indigo-600 text-white hover:bg-indigo-600">
                  大学生向け AI学習管理
                </Badge>
                <span className="text-xs font-medium text-slate-600">
                  初期費用0円・クレジットカード不要
                </span>
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                締切と学習記録から、
                <br className="hidden sm:inline" />
                AIが
                <span className="text-indigo-600">「今日やること」</span>
                を決めてくれる。
              </h1>

              <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
                {APP_TAGLINE}。課題の締切と直近7日間の学習履歴をもとに、今日の空き時間で「どの科目に何分使うか」「最初の5分で何をすべきか」まで具体的に提案します。
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  無料でアカウント作成
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  すでにアカウントをお持ちの方
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  メール / Google 認証対応
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-indigo-600" />
                  スマホ・PCどちらでも快適
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  AIアドバイス毎日{AI_DAILY_LIMIT}回無料
                </span>
              </div>
            </div>

            {/* 右カラム：AIアドバイス画面イメージプレビュー */}
            <div className="lg:col-span-6">
              <Card className="border-indigo-100 bg-white shadow-lg shadow-indigo-950/5">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div>
                        <CardTitle className="text-base text-slate-900">
                          今日のAI学習プラン（提案イメージ）
                        </CardTitle>
                        <CardDescription className="text-xs">
                          確保できる時間：90分 ／ 締切優先モード
                        </CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-indigo-50 text-indigo-700 hover:bg-indigo-50"
                    >
                      自動生成サンプル
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    締切が2日後に迫っている「情報工学レポート」の構成作成を最優先にしつつ、後半で数学の小テスト演習を進めましょう。
                  </div>

                  <div className="space-y-2.5">
                    {SAMPLE_TODAY_PLAN.map((item) => (
                      <div
                        key={item.rank}
                        className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                              {item.rank}
                            </span>
                            <span className="text-sm font-semibold text-slate-900">
                              {item.title}
                            </span>
                            <Badge
                              variant="outline"
                              className="border-amber-200 bg-amber-50 text-[11px] text-amber-800"
                            >
                              {item.dueLabel}
                            </Badge>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                            <Clock className="h-3.5 w-3.5 text-indigo-600" />
                            目安 {item.allocatedMinutes}分
                          </span>
                        </div>

                        <div className="mt-2 flex items-start gap-1.5 rounded-md bg-white px-2.5 py-2 text-xs text-slate-700 ring-1 ring-slate-200/80">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>
                            <strong className="font-semibold text-slate-900">
                              最初の5分：
                            </strong>
                            {item.firstStep}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* 課題提起セクション */}
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Why StudyFlow?
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                こんな学習の悩みはありませんか？
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                講義・レポート・アルバイトが重なる大学生活では、気合や根性だけのスケジュール管理は長続きしません。
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {PAIN_POINTS.map((pain, index) => (
                <Card key={pain.title} className="border-slate-200 bg-white shadow-xs">
                  <CardHeader className="pb-2">
                    <span className="text-xs font-bold text-indigo-600">
                      0{index + 1}
                    </span>
                    <CardTitle className="mt-1 text-base leading-snug text-slate-900">
                      {pain.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {pain.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 主要機能セクション */}
        <section className="border-y border-slate-200 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Features
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                最短で行動に移せる3つのシンプル機能
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                複雑な設定は一切不要。大学生の学習サイクルに必要な機能だけを厳選しました。
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={feature.title}
                    className="border-slate-200 bg-slate-50/40 shadow-xs"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-lg ${feature.iconBgClass}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <Badge
                          variant="outline"
                          className="border-slate-200 bg-white text-xs text-slate-600"
                        >
                          {feature.badge}
                        </Badge>
                      </div>
                      <CardTitle className="mt-4 text-lg text-slate-900">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 使い方3ステップ */}
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                使い方はかんたん3ステップ
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold tracking-wider text-indigo-700">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* よくある質問 */}
        <section className="border-t border-slate-200 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                FAQ
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                よくある質問
              </h2>
            </div>

            <div className="mt-8 space-y-4">
              {FAQS.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-5"
                >
                  <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                    Q. {faq.question}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 最終CTAセクション */}
        <section className="bg-indigo-600 py-14 text-white sm:py-16">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/70 px-3 py-1 text-xs font-medium text-indigo-50">
              <Flame className="h-3.5 w-3.5" />
              今日から学習の迷いをゼロに
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              まずは直近の課題を1つ登録して、AIプランを試してみませんか？
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
              登録は1分で完了します。締切に追われる毎日から、計画的に積み上げられる学習習慣へ切り替えましょう。
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-bold text-indigo-600 shadow-sm transition-colors hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ListTodo className="h-4 w-4" />
                無料で新規登録する
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-indigo-400 bg-indigo-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                ログイン
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* フッター */}
      <footer className="border-t border-slate-200 bg-white py-8 text-slate-600">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <BookOpenCheck className="h-4 w-4 text-indigo-600" />
            <span>{APP_NAME}</span>
            <span className="hidden text-xs font-normal text-slate-500 md:inline">
              — {APP_TAGLINE}
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-500">
            <Link href="/signup" className="transition-colors hover:text-slate-900">
              新規登録
            </Link>
            <Link href="/login" className="transition-colors hover:text-slate-900">
              ログイン
            </Link>
            <span>&copy; {new Date().getFullYear()} {APP_NAME}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}