"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckSquare,
  Clock,
  Loader2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AdviceCard } from "@/components/advice/advice-card";
import { AdviceHistory } from "@/components/advice/advice-history";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AI_DAILY_LIMIT,
  AI_MODEL_NAME,
  AVAILABLE_MINUTES_PRESETS,
} from "@/lib/constants";
import { formatDurationMinutes } from "@/lib/date";
import type { AdviceContent, AiAdviceRecord } from "@/types/database";

interface AdviceGeneratorProps {
  userId: string;
  initialRecords: AiAdviceRecord[];
  initialRemainingCount: number;
  incompleteTaskCount: number;
}

interface AdviceApiSuccessResponse {
  id: string;
  advice: AdviceContent;
  remainingCount: number;
  createdAt: string;
}

interface AdviceApiErrorResponse {
  error?: string;
  remainingCount?: number;
}

/**
 * AI学習アドバイス生成フォーム＋最新結果＋履歴の統合ワークスペース
 */
export function AdviceGenerator({
  userId,
  initialRecords,
  initialRemainingCount,
  incompleteTaskCount,
}: AdviceGeneratorProps) {
  const router = useRouter();

  const [records, setRecords] = useState<AiAdviceRecord[]>(initialRecords);
  const [remainingCount, setRemainingCount] = useState<number>(
    initialRemainingCount
  );
  const [selectedMinutes, setSelectedMinutes] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasIncompleteTasks = incompleteTaskCount > 0;
  const hasRemainingQuota = remainingCount > 0;
  const canGenerate = hasIncompleteTasks && hasRemainingQuota && !isGenerating;

  const latestRecord = records[0] ?? null;
  const pastRecords = records.slice(1);

  async function handleGenerate() {
    if (!canGenerate) {
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/ai/advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          availableMinutes: selectedMinutes,
        }),
      });

      const data = (await response.json()) as
        | AdviceApiSuccessResponse
        | AdviceApiErrorResponse;

      if (!response.ok) {
        const errData = data as AdviceApiErrorResponse;
        if (typeof errData.remainingCount === "number") {
          setRemainingCount(errData.remainingCount);
        }
        const message =
          errData.error ??
          "AIアドバイスの生成に失敗しました。時間をおいて再度お試しください。";
        setErrorMessage(message);
        toast.error(message);
        return;
      }

      const successData = data as AdviceApiSuccessResponse;
      const newRecord: AiAdviceRecord = {
        id: successData.id,
        userId,
        availableMinutes: selectedMinutes,
        advice: successData.advice,
        modelName: AI_MODEL_NAME,
        createdAt: successData.createdAt,
      };

      setRecords((prev) => [newRecord, ...prev]);
      setRemainingCount(successData.remainingCount);
      toast.success("今日の学習プランを作成しました！");
      router.refresh();
    } catch {
      const fallbackMessage =
        "通信エラーが発生しました。ネットワーク接続を確認して再度お試しください。";
      setErrorMessage(fallbackMessage);
      toast.error(fallbackMessage);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* ページヘッダー＆残り回数バッジ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            AI学習コーチ
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            未完了タスク（現在 {incompleteTaskCount}件）と直近7日間の学習記録から、今日やるべき優先順位を提案します。
          </p>
        </div>

        <Badge
          variant="outline"
          className={`w-fit px-3.5 py-1.5 text-xs font-semibold sm:text-sm ${
            hasRemainingQuota
              ? "border-indigo-200 bg-indigo-50 text-indigo-700"
              : "border-slate-300 bg-slate-100 text-slate-600"
          }`}
        >
          <Sparkles className="mr-1.5 h-4 w-4" />
          本日の残り回数: {remainingCount} / {AI_DAILY_LIMIT}回
        </Badge>
      </div>

      {/* 作戦作成フォームカード */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold text-slate-900 sm:text-xl">
            今日の作戦を立てる
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-slate-600">
            今日確保できそうな勉強時間を選ぶと、その時間内に収まる現実的な配分を提案します（未指定でも作成できます）。
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* 未完了タスク0件時のオンボーディング誘導 */}
          {!hasIncompleteTasks ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-base font-bold text-amber-950">
                    <CheckSquare className="h-4 w-4 text-amber-600" />
                    まずは未完了タスクを1件以上登録しましょう
                  </p>
                  <p className="text-sm leading-relaxed text-amber-900">
                    AIが優先順位を分析するために、レポートの締切や試験勉強などのタスクが必要です。
                  </p>
                </div>
                <Link
                  href="/tasks"
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-indigo-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  タスクを登録する
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : null}

          {/* 今日使える勉強時間セレクタ */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 sm:text-base">
              <Clock className="h-4 w-4 text-slate-500" />
              今日使える勉強時間（任意）
            </label>
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant={selectedMinutes === null ? "default" : "outline"}
                size="sm"
                disabled={isGenerating}
                onClick={() => setSelectedMinutes(null)}
                className={
                  selectedMinutes === null
                    ? "bg-indigo-600 text-sm text-white hover:bg-indigo-700"
                    : "text-sm"
                }
              >
                指定なし（おまかせ）
              </Button>

              {AVAILABLE_MINUTES_PRESETS.map((minutes) => {
                const isSelected = selectedMinutes === minutes;
                return (
                  <Button
                    key={minutes}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    disabled={isGenerating}
                    onClick={() => setSelectedMinutes(minutes)}
                    className={
                      isSelected
                        ? "bg-indigo-600 text-sm text-white hover:bg-indigo-700"
                        : "text-sm"
                    }
                  >
                    {formatDurationMinutes(minutes)}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* エラーメッセージ表示 */}
          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {/* 実行ボタン */}
          <div className="space-y-2.5">
            <Button
              type="button"
              size="lg"
              disabled={!canGenerate}
              onClick={handleGenerate}
              className="w-full bg-indigo-600 text-base font-semibold text-white hover:bg-indigo-700 sm:w-auto"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  今日の学習プランを作成中...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  今日の優先プランを作成する
                </>
              )}
            </Button>

            {!hasRemainingQuota ? (
              <p className="text-sm text-slate-500">
                本日の生成上限（1日{AI_DAILY_LIMIT}回）に達しました。毎日0時に回数がリセットされます。
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                ※ 1日{AI_DAILY_LIMIT}回まで無料で生成できます（あと{remainingCount}回利用可能）。
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 生成中スケルトン表示 */}
      {isGenerating ? (
        <Card className="border-indigo-200 bg-white">
          <CardHeader className="space-y-2 pb-4">
            <div className="flex items-center gap-2 text-base font-semibold text-indigo-700">
              <Loader2 className="h-4 w-4 animate-spin" />
              未完了タスクと直近7日間の学習記録を分析しています...
            </div>
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full rounded-xl" />
            <div className="space-y-3">
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
            <Skeleton className="h-16 w-full rounded-xl" />
          </CardContent>
        </Card>
      ) : null}

      {/* 最新のアドバイス結果 */}
      {!isGenerating && latestRecord ? (
        <AdviceCard record={latestRecord} isLatest />
      ) : null}

      {/* 初回未生成時のガイド */}
      {!isGenerating && !latestRecord && hasIncompleteTasks ? (
        <Card className="border-dashed border-slate-300 bg-white">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Sparkles className="h-6 w-6" />
            </div>
            <p className="text-base font-semibold text-slate-900">
              まだAIアドバイスは作成されていません
            </p>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
              上の「今日の優先プランを作成する」ボタンを押すと、締切の緊急度と直近の学習ペースをもとに「最初の5分でやるべきこと」まで提案します。
            </p>
          </CardContent>
        </Card>
      ) : null}

      {/* 過去のアドバイス履歴 */}
      <AdviceHistory records={pastRecords} />
    </div>
  );
}