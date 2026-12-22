"use client";

import {
  AlertCircle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Hourglass,
  Loader2,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteTask, toggleTaskStatus } from "@/actions/tasks";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TASK_STATUS_LABELS } from "@/lib/constants";
import {
  formatDurationMinutes,
  formatJstDateTime,
  formatShortDate,
  getDueDateStatus,
  type DueDateUrgency,
} from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types/database";

interface TaskItemProps {
  task: Task;
  onTaskUpdated: (updatedTask: Task) => void;
  onTaskDeleted: (deletedTaskId: string) => void;
  onEditRequest: (task: Task) => void;
}

function getDueBadgeStyle(urgency: DueDateUrgency): string {
  switch (urgency) {
    case "overdue":
      return "border-red-200 bg-red-50 text-red-700";
    case "today":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "soon":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "upcoming":
      return "border-slate-200 bg-slate-100 text-slate-700";
    case "none":
    default:
      return "border-slate-200 bg-white text-slate-500";
  }
}

function DueUrgencyIcon({ urgency }: { urgency: DueDateUrgency }) {
  switch (urgency) {
    case "overdue":
      return <AlertCircle className="mr-1 h-3 w-3 shrink-0" />;
    case "today":
      return <Clock className="mr-1 h-3 w-3 shrink-0" />;
    case "soon":
      return <CalendarClock className="mr-1 h-3 w-3 shrink-0" />;
    default:
      return <Calendar className="mr-1 h-3 w-3 shrink-0" />;
  }
}

/**
 * 個別タスクカード（完了チェック確認・進行中切替・期限バッジ・編集・削除確認）
 */
export function TaskItem({
  task,
  onTaskUpdated,
  onTaskDeleted,
  onEditRequest,
}: TaskItemProps) {
  const router = useRouter();
  const [isStatusPending, startStatusTransition] = useTransition();
  const [isDeletePending, startDeleteTransition] = useTransition();
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const isDone = task.status === "done";
  const dueStatus = getDueDateStatus(task.due_date);

  function handleChangeStatus(nextStatus: TaskStatus) {
    startStatusTransition(async () => {
      const result = await toggleTaskStatus(task.id, nextStatus);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      if (nextStatus === "done") {
        toast.success(`「${task.title}」を完了にしました。`);
      } else if (nextStatus === "in_progress") {
        toast.success(`「${task.title}」を進行中にしました。`);
      } else {
        toast.success(`「${task.title}」を未完了に戻しました。`);
      }

      onTaskUpdated(result.data);
      router.refresh();
    });
  }

  function handleConfirmComplete() {
    setIsCompleteDialogOpen(false);
    handleChangeStatus("done");
  }

  function handleConfirmDelete() {
    startDeleteTransition(async () => {
      const result = await deleteTask(task.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("タスクを削除しました。");
      setIsDeleteDialogOpen(false);
      onTaskDeleted(task.id);
      router.refresh();
    });
  }

  return (
    <>
      <div
        className={cn(
          "group rounded-xl border bg-white p-4 shadow-xs transition-all",
          isDone
            ? "border-slate-200/80 bg-slate-50/60"
            : "border-slate-200 hover:border-slate-300"
        )}
      >
        <div className="flex items-start gap-3">
          {/* 完了チェックボックス */}
          <div className="pt-0.5">
            <Checkbox
              id={`task-check-${task.id}`}
              checked={isDone}
              disabled={isStatusPending || isDeletePending}
              onCheckedChange={(checked) => {
                const nextChecked = Boolean(checked);
                if (nextChecked) {
                  setIsCompleteDialogOpen(true);
                } else {
                  handleChangeStatus("todo");
                }
              }}
              aria-label={`${task.title}を${isDone ? "未完了に戻す" : "完了にする"}`}
              className="h-5 w-5"
            />
          </div>

          {/* タスク情報 */}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <label
                htmlFor={`task-check-${task.id}`}
                className={cn(
                  "cursor-pointer text-sm font-semibold leading-snug break-words sm:text-base",
                  isDone ? "text-slate-400 line-through" : "text-slate-900"
                )}
              >
                {task.title}
              </label>

              {/* 操作ボタン群 */}
              <div className="flex shrink-0 items-center gap-1">
                {!isDone && task.status === "todo" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isStatusPending || isDeletePending}
                    onClick={() => handleChangeStatus("in_progress")}
                    className="h-8 px-2 text-xs text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    title="進行中にする"
                  >
                    {isStatusPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <Play className="mr-1 h-3 w-3" />
                        着手
                      </>
                    )}
                  </Button>
                ) : null}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isStatusPending || isDeletePending}
                  onClick={() => onEditRequest(task)}
                  aria-label="タスクを編集"
                  className="h-8 w-8 text-slate-500 hover:text-slate-900"
                >
                  <Pencil className="h-4 w-4" />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isStatusPending || isDeletePending}
                  onClick={() => setIsDeleteDialogOpen(true)}
                  aria-label="タスクを削除"
                  className="h-8 w-8 text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* メタ情報バッジ */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <Badge
                variant="secondary"
                className="bg-slate-100 font-medium text-slate-700"
              >
                {task.subject}
              </Badge>

              {task.status === "in_progress" ? (
                <Badge
                  variant="outline"
                  className="border-indigo-200 bg-indigo-50 font-medium text-indigo-700"
                >
                  {TASK_STATUS_LABELS.in_progress}
                </Badge>
              ) : null}

              {isDone ? (
                <Badge
                  variant="outline"
                  className="border-emerald-200 bg-emerald-50 font-medium text-emerald-700"
                >
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  {task.completed_at
                    ? `${formatJstDateTime(task.completed_at)} 完了`
                    : TASK_STATUS_LABELS.done}
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className={cn(
                    "font-medium",
                    getDueBadgeStyle(dueStatus.urgency)
                  )}
                >
                  <DueUrgencyIcon urgency={dueStatus.urgency} />
                  {task.due_date &&
                  (dueStatus.urgency === "overdue" ||
                    dueStatus.urgency === "today" ||
                    dueStatus.urgency === "soon")
                    ? `${formatShortDate(task.due_date)}（${dueStatus.label}）`
                    : dueStatus.label}
                </Badge>
              )}

              {task.estimated_minutes !== null ? (
                <span className="inline-flex items-center text-slate-500">
                  <Hourglass className="mr-1 h-3 w-3" />
                  目安 {formatDurationMinutes(task.estimated_minutes)}
                </span>
              ) : null}
            </div>

            {/* 補足メモ */}
            {task.memo ? (
              <p
                className={cn(
                  "whitespace-pre-wrap rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed",
                  isDone ? "text-slate-400" : "text-slate-600"
                )}
              >
                {task.memo}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* 完了確認ダイアログ */}
      <AlertDialog
        open={isCompleteDialogOpen}
        onOpenChange={setIsCompleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>このタスクを完了にしますか？</AlertDialogTitle>
            <AlertDialogDescription>
              「{task.title}」を完了済みに移動します。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isStatusPending}>
              キャンセル
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isStatusPending}
              onClick={(event) => {
                event.preventDefault();
                handleConfirmComplete();
              }}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              このタスクを完了する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 削除確認ダイアログ */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>タスクを削除しますか？</AlertDialogTitle>
            <AlertDialogDescription>
              「{task.title}
              」を削除します。この操作は取り消せません（紐づいていた学習記録自体は履歴に残ります）。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletePending}>
              キャンセル
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeletePending}
              onClick={(event) => {
                event.preventDefault();
                handleConfirmDelete();
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {isDeletePending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  削除中...
                </>
              ) : (
                "削除する"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}