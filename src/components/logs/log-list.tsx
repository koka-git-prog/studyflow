"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  Loader2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { deleteStudyLog } from "@/actions/study-logs";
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
import { Card, CardContent } from "@/components/ui/card";
import { formatDurationMinutes, formatShortDate } from "@/lib/date";
import type { StudyLogWithTask } from "@/types/database";

interface LogListProps {
  logs: StudyLogWithTask[];
  todayDateStr: string;
  /** 親コンポーネントで全件から計算済みの「今日の合計学習時間（分）」（未指定時は logs から算出） */
  todayTotalMinutes?: number;
  /** 全履歴の総件数（未指定時は logs.length を表示） */
  totalCount?: number;
  /** セクション見出し（デフォルト: "最近の学習履歴"） */
  title?: string;
  /** 「すべての履歴を見る →」リンクを表示するかどうか */
  showAllHistoryLink?: boolean;
}

/**
 * 学習履歴一覧および削除ダイアログ
 */
export function LogList({
  logs,
  todayDateStr,
  todayTotalMinutes,
  totalCount,
  title = "最近の学習履歴",
  showAllHistoryLink = false,
}: LogListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<StudyLogWithTask | null>(
    null
  );

  const computedTodayTotalMinutes =
    typeof todayTotalMinutes === "number"
      ? todayTotalMinutes
      : logs
          .filter((log) => log.studied_on === todayDateStr)
          .reduce((sum, log) => sum + log.duration_minutes, 0);

  const displayTotalCount =
    typeof totalCount === "number" ? totalCount : logs.length;

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;

    startTransition(async () => {
      const result = await deleteStudyLog({ id: targetId });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("学習記録を削除しました。");
      setDeleteTarget(null);
      router.refresh();
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{title}</h2>
          <Badge variant="secondary">{displayTotalCount}件</Badge>
        </div>

        <div className="flex items-center gap-1.5 rounded-md border bg-muted/40 px-3 py-1.5 text-sm">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-muted-foreground">今日の合計:</span>
          <span className="font-semibold">
            {formatDurationMinutes(computedTodayTotalMinutes)}
          </span>
        </div>
      </div>

      {logs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="mb-3 h-10 w-10 text-muted-foreground/60" />
            <p className="text-sm font-medium">まだ学習記録がありません</p>
            <p className="mt-1 text-xs text-muted-foreground">
              上のフォームから学習時間を選んで最初の記録を保存してみましょう。
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2.5">
            {logs.map((log) => (
              <Card
                key={log.id}
                className="transition-colors hover:bg-muted/20"
              >
                <CardContent className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatShortDate(log.studied_on)}
                      </span>

                      <Badge variant="secondary">{log.subject}</Badge>

                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {formatDurationMinutes(log.duration_minutes)}
                      </span>
                    </div>

                    {log.tasks && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CheckSquare className="h-3.5 w-3.5 shrink-0 text-primary/80" />
                        <span className="truncate">{log.tasks.title}</span>
                      </div>
                    )}

                    {log.memo && (
                      <p className="whitespace-pre-wrap break-words rounded-md bg-muted/50 px-2.5 py-1.5 text-sm text-foreground/90">
                        {log.memo}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteTarget(log)}
                    aria-label="学習記録を削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {showAllHistoryLink && (
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-muted-foreground">
                直近{logs.length}件を表示しています
              </p>
              <Link
                href="/logs/history"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-indigo-600 shadow-xs transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                すべての履歴を見る
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* 削除確認ダイアログ */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>この学習記録を削除しますか？</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && (
                <>
                  {formatShortDate(deleteTarget.studied_on)} の「
                  {deleteTarget.subject}」（
                  {formatDurationMinutes(deleteTarget.duration_minutes)}
                  ）の記録を削除します。この操作は取り消せません。
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              キャンセル
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? (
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
    </section>
  );
}