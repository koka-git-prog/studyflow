import { CheckSquare, Clock, Flame } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDurationMinutes } from "@/lib/date";

export interface SummaryCardsProps {
  /** 本日（JST）の累計学習時間（分） */
  todayMinutes: number;
  /** 直近7日間（JST）の累計学習時間（分） */
  weeklyMinutes: number;
  /** 未完了タスクの総件数 */
  incompleteTaskCount: number;
}

/**
 * 学習時間（分）を安全な表示文字列へ変換する
 */
function formatMinutesSafely(minutes: number): string {
  const normalizedMinutes = Number.isFinite(minutes) && minutes > 0 ? Math.floor(minutes) : 0;
  if (normalizedMinutes === 0) {
    return "0分";
  }
  return formatDurationMinutes(normalizedMinutes);
}

/**
 * ダッシュボード上部の3枚サマリーカード
 * 「今日の学習時間」「今週（直近7日間）の学習時間」「未完了タスク数」を表示する
 */
export function SummaryCards({
  todayMinutes,
  weeklyMinutes,
  incompleteTaskCount,
}: SummaryCardsProps) {
  const safeTaskCount =
    Number.isFinite(incompleteTaskCount) && incompleteTaskCount > 0
      ? Math.floor(incompleteTaskCount)
      : 0;

  const cards = [
    {
      id: "today-study",
      title: "今日の学習時間",
      value: formatMinutesSafely(todayMinutes),
      description: "本日（JST）に記録した合計",
      icon: Clock,
      iconBgClass: "bg-indigo-50 text-indigo-600",
    },
    {
      id: "weekly-study",
      title: "今週の学習時間",
      value: formatMinutesSafely(weeklyMinutes),
      description: "直近7日間の累計学習時間",
      icon: Flame,
      iconBgClass: "bg-amber-50 text-amber-600",
    },
    {
      id: "incomplete-tasks",
      title: "未完了タスク",
      value: `${safeTaskCount} 件`,
      description: safeTaskCount === 0 ? "すべて完了しています" : "対応待ちの課題・タスク",
      icon: CheckSquare,
      iconBgClass: "bg-emerald-50 text-emerald-600",
    },
  ] as const;

  return (
    <section aria-label="学習サマリー" className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.id} className="border-slate-200 bg-white shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBgClass}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight text-slate-900">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}