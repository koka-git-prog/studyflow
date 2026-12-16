import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  ListTodo,
  NotebookPen,
  Plus,
  Sparkles,
} from "lucide-react";

import { SummaryCards } from "@/components/dashboard/summary-cards";
import { UpcomingTasks } from "@/components/dashboard/upcoming-tasks";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { parseAdviceContent } from "@/lib/ai/schema";
import { APP_NAME } from "@/lib/constants";
import {
  formatDurationMinutes,
  formatJstDateTime,
  getJstDateDaysAgo,
  getJstDateString,
} from "@/lib/date";
import { createClient } from "@/lib/supabase/server";
import type { Task } from "@/types/database";

export const metadata: Metadata = {
  title: `ホーム | ${APP_NAME}`,
};

interface StudyLogSummaryRow {
  duration_minutes: number;
  studied_on: string;
}

interface LatestAdviceRow {
  id: string;
  available_minutes: number | null;
  advice_json: unknown;
  created_at: string;
}

/**
 * ダッシュボード画面（ホーム）
 * 学習時間サマリー・初回オンボーディング・最新AIアドバイス・締切間近タスクを統合表示する
 */
export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const todayJst = getJstDateString();
  const sevenDaysAgoJst = getJstDateDaysAgo(6);

  const [profileResult, logsResult, tasksResult, adviceResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("study_logs")
        .select("duration_minutes, studied_on")
        .eq("user_id", user.id)
        .gte("studied_on", sevenDaysAgoJst),
      supabase
        .from("tasks")
        .select("*", { count: "exact" })
        .eq("user_id", user.id)
        .in("status", ["todo", "in_progress"])
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true })
        .limit(5),
      supabase
        .from("ai_advices")
        .select("id, available_minutes, advice_json, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  if (profileResult.error) {
    console.error("[dashboard] Failed to fetch profile:", profileResult.error.message);
  }
  if (logsResult.error) {
    console.error("[dashboard] Failed to fetch study_logs:", logsResult.error.message);
  }
  if (tasksResult.error) {
    console.error("[dashboard] Failed to fetch tasks:", tasksResult.error.message);
  }
  if (adviceResult.error) {
    console.error("[dashboard] Failed to fetch ai_advices:", adviceResult.error.message);
  }

  const displayName =
    profileResult.data?.display_name?.trim() ||
    (user.email ? user.email.split("@")[0] : "ユーザー");

  const recentLogs: StudyLogSummaryRow[] = logsResult.data ?? [];
  const { todayMinutes, weeklyMinutes } = recentLogs.reduce(
    (acc, log) => {
      const minutes =
        typeof log.duration_minutes === "number" && log.duration_minutes > 0
          ? log.duration_minutes
          : 0;
      acc.weeklyMinutes += minutes;
      if (log.studied_on === todayJst) {
        acc.todayMinutes += minutes;
      }
      return acc;
    },
    { todayMinutes: 0, weeklyMinutes: 0 },
  );

  const upcomingTasks: Task[] = (tasksResult.data ?? []) as Task[];
  const incompleteTaskCount =
    typeof tasksResult.count === "number"
      ? tasksResult.count
      : upcomingTasks.length;

  const latestAdviceRow = adviceResult.data as LatestAdviceRow | null;
  const latestAdvice = latestAdviceRow
    ? parseAdviceContent(latestAdviceRow.advice_json)
    : null;

  return (
    <div className="space-y-6">
      {/* ヘッダー挨拶＆クイックアクション導線 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            こんにちは、{displayName} さん
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            本日（{todayJst}）の学習進捗と優先タスクを確認しましょう。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/tasks"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Plus className="h-4 w-4" />
            タスク追加
          </Link>
          <Link
            href="/logs"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <NotebookPen className="h-4 w-4 text-indigo-600" />
            学習を記録
          </Link>
        </div>
      </div>

      {/* 学習サマリー3カード */}
      <SummaryCards
        todayMinutes={todayMinutes}
        weeklyMinutes={weeklyMinutes}
        incompleteTaskCount={incompleteTaskCount}
      />

      {/* コールドスタート対策：未完了タスク0件時の初回オンボーディングカード */}
      {incompleteTaskCount === 0 && (
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-600 text-white hover:bg-indigo-600">
                スタートガイド
              </Badge>
              <span className="text-xs font-medium text-indigo-700">
                まずは2ステップで今日の学習プランを作成しましょう
              </span>
            </div>
            <CardTitle className="mt-2 flex items-center gap-2 text-lg text-slate-900">
              <Compass className="h-5 w-5 text-indigo-600" />
              StudyFlow のはじめかた
            </CardTitle>
            <CardDescription className="text-slate-600">
              未完了のタスクがまだ登録されていません。締切のある課題や試験範囲を登録すると、AIコーチが最適な学習順序を提案できます。
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-lg border border-indigo-100 bg-white p-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  <ListTodo className="h-4 w-4" />
                  Step 1
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                  締切のある課題を登録する
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  レポート提出や小テストなど、今抱えているタスクと締切日を1件以上追加します。
                </p>
              </div>
              <div className="mt-4">
                <Link
                  href="/tasks"
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  タスク管理へ進む
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  <Sparkles className="h-4 w-4" />
                  Step 2
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                  AIコーチに今日の作戦を作ってもらう
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  今日使える学習時間を選ぶだけで、締切と直近の記録をもとに優先順位と最初の5分を提案します。
                </p>
              </div>
              <div className="mt-4">
                <Link
                  href="/advice"
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/70 px-3 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  AIコーチを見る
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 最新 AI アドバイス概要カード */}
      {latestAdvice && latestAdviceRow ? (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
                  <Sparkles className="h-5 w-5 text-indigo-600" />
                  AIコーチからの最新アドバイス
                </CardTitle>
                <Badge
                  variant="secondary"
                  className="bg-slate-100 text-xs font-normal text-slate-600"
                >
                  {formatJstDateTime(latestAdviceRow.created_at)}
                </Badge>
                {typeof latestAdviceRow.available_minutes === "number" &&
                  latestAdviceRow.available_minutes > 0 && (
                    <Badge
                      variant="outline"
                      className="border-indigo-200 bg-indigo-50/60 text-xs text-indigo-700"
                    >
                      想定時間 {formatDurationMinutes(latestAdviceRow.available_minutes)}
                    </Badge>
                  )}
              </div>
              <CardDescription className="text-slate-600">
                現在のタスクと学習履歴をもとに生成された優先アクションです。
              </CardDescription>
            </div>

            <Link
              href="/advice"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              AIコーチで詳しく見る
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3.5 text-sm leading-relaxed text-slate-800">
              {latestAdvice.summary}
            </div>

            {latestAdvice.todayPlan.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  今日の優先タスクプラン
                </h3>
                <ol className="space-y-2.5">
                  {latestAdvice.todayPlan.map((item, index) => (
                    <li
                      key={`${item.taskTitle}-${index}`}
                      className="rounded-lg border border-slate-200 bg-slate-50/40 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                            {index + 1}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">
                            {item.taskTitle}
                          </span>
                          <Badge
                            variant="outline"
                            className="border-slate-200 bg-white font-normal text-slate-700"
                          >
                            {item.subject}
                          </Badge>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Clock className="h-3.5 w-3.5 text-indigo-600" />
                          目安 {formatDurationMinutes(item.allocatedMinutes)}
                        </span>
                      </div>

                      <div className="mt-2 flex items-start gap-1.5 rounded-md bg-white px-2.5 py-2 text-xs text-slate-700 ring-1 ring-slate-200/70">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>
                          <strong className="font-semibold text-slate-900">
                            最初の5分：
                          </strong>
                          {item.firstStep}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              AIコーチで今日の学習プランを作成
            </CardTitle>
            <CardDescription>
              まだAIアドバイスが生成されていません。今日の空き時間を選ぶだけで、優先順位と最初の一歩を提案します。
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              登録済みの未完了タスクと直近7日間の学習記録を自動で分析します。
            </p>
            <Link
              href="/advice"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Sparkles className="h-4 w-4" />
              プランを作成する
            </Link>
          </CardContent>
        </Card>
      )}

      {/* 締切が近いタスク上位5件 */}
      <UpcomingTasks
        tasks={upcomingTasks}
        totalIncompleteCount={incompleteTaskCount}
      />
    </div>
  );
}