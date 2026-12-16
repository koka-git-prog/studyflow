import {
  Clock,
  Footprints,
  Lightbulb,
  MessageCircleHeart,
  Sparkles,
  Target,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDurationMinutes, formatJstDateTime } from "@/lib/date";
import type { AiAdviceRecord } from "@/types/database";

interface AdviceCardProps {
  record: AiAdviceRecord;
  isLatest?: boolean;
}

/**
 * 構造化されたAI学習アドバイス（総評・優先プラン・最初の5分・リカバリー策）の描画カード
 */
export function AdviceCard({ record, isLatest = false }: AdviceCardProps) {
  const { advice, availableMinutes, createdAt } = record;
  const totalAllocatedMinutes = advice.todayPlan.reduce(
    (sum, item) => sum + item.allocatedMinutes,
    0
  );

  return (
    <Card className="border-slate-200 bg-white shadow-xs">
      <CardHeader className="border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-slate-900">
                {isLatest ? "最新の学習プラン" : "過去の学習プラン"}
              </CardTitle>
              <p className="text-xs text-slate-500">
                生成日時: {formatJstDateTime(createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {isLatest ? (
              <Badge className="bg-indigo-600 text-white hover:bg-indigo-600">
                最新
              </Badge>
            ) : null}
            <Badge
              variant="outline"
              className="border-slate-200 bg-slate-50 text-slate-700"
            >
              <Clock className="mr-1 h-3 w-3 text-slate-500" />
              {availableMinutes !== null
                ? `確保時間: ${formatDurationMinutes(availableMinutes)}`
                : "時間指定なし"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-5">
        {/* 1. 現状の総評 */}
        <section className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
          <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-indigo-900">
            <Target className="h-4 w-4 text-indigo-600" />
            現状分析・今日の作戦
          </h3>
          <p className="text-sm leading-relaxed text-slate-800">
            {advice.summary}
          </p>
        </section>

        {/* 2. 今日やるべき優先プラン */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              今日やるべき優先プラン（{advice.todayPlan.length}件）
            </h3>
            <span className="text-xs font-medium text-slate-500">
              合計目安: {formatDurationMinutes(totalAllocatedMinutes)}
            </span>
          </div>

          <div className="space-y-3">
            {advice.todayPlan.map((item, index) => (
              <div
                key={`${item.taskTitle}-${index}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
              >
                {/* タスクタイトル・科目・配分時間 */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                        {item.taskTitle}
                      </h4>
                      <Badge
                        variant="secondary"
                        className="mt-1 bg-slate-100 text-xs font-medium text-slate-700"
                      >
                        {item.subject}
                      </Badge>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className="border-indigo-200 bg-indigo-50 font-semibold text-indigo-700"
                  >
                    <Clock className="mr-1 h-3 w-3" />
                    目安 {formatDurationMinutes(item.allocatedMinutes)}
                  </Badge>
                </div>

                {/* 優先理由 */}
                <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  <span className="font-semibold text-slate-800">理由：</span>
                  {item.reason}
                </p>

                {/* 最初の5分アクション（強調ハイライト） */}
                <div className="mt-3 rounded-lg border border-amber-200/80 bg-amber-50/80 px-3 py-2.5">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-950 sm:text-sm">
                    <Footprints className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      <strong className="font-bold text-amber-900">
                        最初の5分アクション：
                      </strong>
                      {item.firstStep}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ペース維持・リカバリーのコツ */}
        <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            計画倒れ防止・ペース維持のコツ
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            {advice.recoveryTip}
          </p>
        </section>

        {/* 4. 応援メッセージ */}
        <section className="flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3">
          <MessageCircleHeart className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-sm font-medium leading-relaxed text-emerald-950">
            {advice.encouragement}
          </p>
        </section>
      </CardContent>
    </Card>
  );
}