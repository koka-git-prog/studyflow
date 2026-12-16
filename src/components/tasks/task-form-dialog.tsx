"use client";

import { Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { createTask, updateTask } from "@/actions/tasks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  SUBJECT_PRESETS,
  TASK_ESTIMATE_PRESETS,
  TASK_STATUS_LABELS,
} from "@/lib/constants";
import { formatDurationMinutes } from "@/lib/date";
import type { FieldErrors } from "@/types/action";
import type { Task, TaskStatus } from "@/types/database";

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTask?: Task | null;
  onSaved: (savedTask: Task, mode: "create" | "edit") => void;
}

const STATUS_OPTIONS: readonly TaskStatus[] = ["todo", "in_progress", "done"];

/**
 * タスクの新規作成・編集モーダル
 */
export function TaskFormDialog({
  open,
  onOpenChange,
  initialTask = null,
  onSaved,
}: TaskFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isEditMode = Boolean(initialTask);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<string>(SUBJECT_PRESETS[0]);
  const [dueDate, setDueDate] = useState("");
  const [estimatedMinutesInput, setEstimatedMinutesInput] = useState("");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [memo, setMemo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!open) {
      return;
    }

    setFormError(null);
    setFieldErrors({});

    if (initialTask) {
      setTitle(initialTask.title);
      setSubject(initialTask.subject);
      setDueDate(initialTask.due_date ?? "");
      setEstimatedMinutesInput(
        initialTask.estimated_minutes !== null
          ? String(initialTask.estimated_minutes)
          : ""
      );
      setStatus(initialTask.status);
      setMemo(initialTask.memo ?? "");
    } else {
      setTitle("");
      setSubject(SUBJECT_PRESETS[0]);
      setDueDate("");
      setEstimatedMinutesInput("");
      setStatus("todo");
      setMemo("");
    }
  }, [open, initialTask]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const trimmedMinutes = estimatedMinutesInput.trim();
    const parsedMinutes =
      trimmedMinutes.length > 0 ? Number(trimmedMinutes) : null;

    if (
      parsedMinutes !== null &&
      (!Number.isFinite(parsedMinutes) || Number.isNaN(parsedMinutes))
    ) {
      setFieldErrors({
        estimatedMinutes: ["見積時間は半角数字で入力してください。"],
      });
      return;
    }

    const payload = {
      title,
      subject,
      dueDate: dueDate.trim().length > 0 ? dueDate.trim() : null,
      estimatedMinutes: parsedMinutes,
      status,
      memo: memo.trim().length > 0 ? memo : null,
    };

    startTransition(async () => {
      const result = initialTask
        ? await updateTask(initialTask.id, payload)
        : await createTask(payload);

      if (!result.success) {
        setFormError(result.error);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        return;
      }

      toast.success(
        initialTask ? "タスクを更新しました。" : "タスクを追加しました。"
      );
      onSaved(result.data, initialTask ? "edit" : "create");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "タスクを編集" : "新しいタスクを追加"}
          </DialogTitle>
          <DialogDescription>
            レポート・試験・資格勉強などの締切と目安時間を登録しておくと、AIコーチが優先順位を提案しやすくなります。
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {formError}
            </div>
          ) : null}

          {/* タスク名 */}
          <div className="space-y-1.5">
            <Label htmlFor="task-title">
              タスク名 <span className="text-red-600">*</span>
            </Label>
            <Input
              id="task-title"
              type="text"
              placeholder="例: データベース論 第3回レポート提出"
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isPending}
              required
            />
            {fieldErrors.title?.[0] ? (
              <p className="text-xs text-red-600">{fieldErrors.title[0]}</p>
            ) : null}
          </div>

          {/* 科目・カテゴリ */}
          <div className="space-y-1.5">
            <Label htmlFor="task-subject">
              科目・カテゴリ <span className="text-red-600">*</span>
            </Label>
            <Input
              id="task-subject"
              type="text"
              placeholder="例: 講義レポート、線形代数学、TOEIC"
              maxLength={40}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={isPending}
              required
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SUBJECT_PRESETS.map((preset) => {
                const selected = subject === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={isPending}
                    onClick={() => setSubject(preset)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            {fieldErrors.subject?.[0] ? (
              <p className="text-xs text-red-600">{fieldErrors.subject[0]}</p>
            ) : null}
          </div>

          {/* 締切日 & ステータス */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="task-due-date">締切日（任意）</Label>
                {dueDate ? (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDueDate("")}
                    className="inline-flex items-center gap-0.5 text-xs text-slate-500 hover:text-slate-800"
                  >
                    <X className="h-3 w-3" />
                    クリア
                  </button>
                ) : null}
              </div>
              <Input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={isPending}
              />
              {fieldErrors.dueDate?.[0] ? (
                <p className="text-xs text-red-600">{fieldErrors.dueDate[0]}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-status">進行ステータス</Label>
              <Select
                value={status}
                onValueChange={(value) => {
                  if (value !== null) {
                    setStatus(value as TaskStatus);
                  }
                }}
                disabled={isPending}
              >
                <SelectTrigger id="task-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {TASK_STATUS_LABELS[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors.status?.[0] ? (
                <p className="text-xs text-red-600">{fieldErrors.status[0]}</p>
              ) : null}
            </div>
          </div>

          {/* 見積時間（分） */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="task-estimated-minutes">
                見積もり時間・分（任意）
              </Label>
              {estimatedMinutesInput ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setEstimatedMinutesInput("")}
                  className="inline-flex items-center gap-0.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3 w-3" />
                  クリア
                </button>
              ) : null}
            </div>
            <Input
              id="task-estimated-minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={1440}
              placeholder="例: 60"
              value={estimatedMinutesInput}
              onChange={(e) => setEstimatedMinutesInput(e.target.value)}
              disabled={isPending}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {TASK_ESTIMATE_PRESETS.map((minutes) => {
                const selected = estimatedMinutesInput === String(minutes);
                return (
                  <button
                    key={minutes}
                    type="button"
                    disabled={isPending}
                    onClick={() => setEstimatedMinutesInput(String(minutes))}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {formatDurationMinutes(minutes)}
                  </button>
                );
              })}
            </div>
            {fieldErrors.estimatedMinutes?.[0] ? (
              <p className="text-xs text-red-600">
                {fieldErrors.estimatedMinutes[0]}
              </p>
            ) : null}
          </div>

          {/* 補足メモ */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="task-memo">補足メモ（任意）</Label>
              <span className="text-xs text-slate-400">{memo.length}/500</span>
            </div>
            <Textarea
              id="task-memo"
              rows={3}
              maxLength={500}
              placeholder="提出形式（PDF・Moodle提出）、範囲（第1〜4章）などをメモできます"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              disabled={isPending}
            />
            {fieldErrors.memo?.[0] ? (
              <p className="text-xs text-red-600">{fieldErrors.memo[0]}</p>
            ) : null}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : isEditMode ? (
                "変更を保存"
              ) : (
                "タスクを追加"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}