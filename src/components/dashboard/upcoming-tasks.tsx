"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

import { toggleTaskStatus } from "@/actions/tasks";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDurationMinutes, getDueDateStatus } from "@/lib/date";
import type { Task } from "@/types/database";

export interface UpcomingTasksProps {
  /** 締切が近い未完了タスク（最大5件） */
  tasks: Task[];
  /** 未完了タスクの総件数 */
  totalIncompleteCount: number;
}

type DueUrgency = ReturnType<typeof getDueDateStatus>["urgency"];

/**
 * 締切の緊急度に応じたバッジのスタイルを返す
 */
function getDueBadgeClassName(urgency: DueUrgency): string {
  switch (urgency) {
    case "overdue":
      return "border-red-200 bg-red-100 text-red-800 hover:bg-red-100";
    case "today":
      return "border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-100";
    case "soon":
      return "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-50";
    case "upcoming":
      return "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-100";
    case "none":
    default:
      return "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-50";
  }
}

/**
 * ダッシュボード用：締切が近い未完了タスク一覧＆ワンクリック完了チェック
 */
export function UpcomingTasks({
  tasks,
  totalIncompleteCount,
}: UpcomingTasksProps) {
  const router = useRouter();
  const [submittingIds, setSubmittingIds] = useState<string[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const handleCompleteTask = async (task: Task) => {
    if (submittingIds.includes(task.id) || completedIds.includes(task.id)) {
      return;
    }

    setSubmittingIds((prev) => [...prev, task.id]);

    try {
      const result = await toggleTaskStatus(task.id, "done");

      if (!result.success) {
        toast.error(result.error || "タスクの完了更新に失敗しました。");
        return;
      }

      setCompletedIds((prev) => [...prev, task.id]);
      toast.success(`「${task.title}」を完了にしました！`);
      router.refresh();
    } catch {
      toast.error("通信エラーが発生しました。時間をおいて再度お試しください。");
    } finally {
      setSubmittingIds((prev) => prev.filter((id) => id !== task.id));
    }
  };

  const remainingCount = Math.max(0, totalIncompleteCount - tasks.length);

  return (
    <Card className="border-slate-200 bg-white shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
            <CalendarClock className="h-5 w-5 text-indigo-600" />
            締切が近いタスク
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-slate-600">
            {tasks.length > 0
              ? `未完了タスク全${totalIncompleteCount}件のうち、優先度の高い上位${tasks.length}件を表示しています。`
              : "現在、未完了のタスクはありません。"}
          </CardDescription>
        </div>

        <Link
          href="/tasks"
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-3 py-1.5 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          すべて見る
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardHeader>

      <CardContent>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
            <p className="text-base font-semibold text-slate-800">
              登録されている未完了タスクはありません
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              レポートや試験勉強のタスクを登録すると、締切順に表示されます。
            </p>
            <Link
              href="/tasks"
              className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Plus className="h-4 w-4" />
              タスクを追加する
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {tasks.map((task) => {
                const isSubmitting = submittingIds.includes(task.id);
                const isCompleted = completedIds.includes(task.id);
                const dueStatus = getDueDateStatus(task.due_date);

                return (
                  <li
                    key={task.id}
                    className={`flex items-start gap-3.5 p-4 transition-colors sm:items-center sm:p-4.5 ${
                      isCompleted ? "bg-slate-50 opacity-60" : "bg-white hover:bg-slate-50/70"
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isCompleted}
                      aria-label={`「${task.title}」を完了にする`}
                      disabled={isSubmitting || isCompleted}
                      onClick={() => handleCompleteTask(task)}
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed sm:mt-0"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-base font-semibold leading-snug ${
                            isCompleted
                              ? "text-slate-400 line-through"
                              : "text-slate-900"
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.status === "in_progress" && !isCompleted && (
                          <Badge
                            variant="secondary"
                            className="bg-indigo-50 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                          >
                            進行中
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600">
                        <Badge
                          variant="outline"
                          className="border-slate-200 bg-slate-50 font-medium text-slate-700"
                        >
                          {task.subject}
                        </Badge>

                        <Badge
                          variant="outline"
                          className={getDueBadgeClassName(dueStatus.urgency)}
                        >
                          {dueStatus.label}
                        </Badge>

                        {typeof task.estimated_minutes === "number" &&
                          task.estimated_minutes > 0 && (
                            <span className="inline-flex items-center gap-1 text-slate-600">
                              <Clock className="h-3.5 w-3.5" />
                              目安 {formatDurationMinutes(task.estimated_minutes)}
                            </span>
                          )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {remainingCount > 0 && (
              <div className="pt-1 text-right">
                <Link
                  href="/tasks"
                  className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
                >
                  他 {remainingCount} 件の未完了タスクを確認する
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}