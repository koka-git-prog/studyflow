"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { createStudyLog } from "@/actions/study-logs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { STUDY_DURATION_PRESETS, SUBJECT_PRESETS } from "@/lib/constants";
import type { FieldErrors } from "@/types/action";

export interface IncompleteTaskOption {
  id: string;
  title: string;
  subject: string;
}

interface QuickLogFormProps {
  incompleteTasks: IncompleteTaskOption[];
  defaultStudiedOn: string;
}

const NO_TASK_VALUE = "none";

/**
 * 15/30/60/90分プリセット＆タスク連動付きクイック学習記録フォーム
 */
export function QuickLogForm({
  incompleteTasks,
  defaultStudiedOn,
}: QuickLogFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [durationMinutes, setDurationMinutes] = useState<string>("30");
  const [selectedTaskId, setSelectedTaskId] = useState<string>(NO_TASK_VALUE);
  const [subject, setSubject] = useState<string>("一般");
  const [studiedOn, setStudiedOn] = useState<string>(defaultStudiedOn);
  const [memo, setMemo] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const numericDuration = Number(durationMinutes);
  const selectedTask = incompleteTasks.find(
    (task) => task.id === selectedTaskId
  );

  /**
   * 行ったタスク変更時に、そのタスクの科目名を自動反映する
   */
  const handleTaskChange = (value: string | null) => {
    if (!value) return;

    setSelectedTaskId(value);
    if (value !== NO_TASK_VALUE) {
      const matchedTask = incompleteTasks.find((task) => task.id === value);
      if (matchedTask && matchedTask.subject.trim().length > 0) {
        setSubject(matchedTask.subject);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    startTransition(async () => {
      const result = await createStudyLog({
        durationMinutes,
        taskId: selectedTaskId === NO_TASK_VALUE ? null : selectedTaskId,
        subject,
        studiedOn,
        memo,
      });

      if (!result.success) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        toast.error(result.error);
        return;
      }

      toast.success("学習記録を保存しました。");
      setMemo("");
      setSelectedTaskId(NO_TASK_VALUE);
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">クイック学習記録</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. 学習時間（プリセット + 自由入力） */}
          <div className="space-y-2">
            <Label htmlFor="durationMinutes">
              学習時間（分） <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              {STUDY_DURATION_PRESETS.map((preset) => {
                const isSelected = numericDuration === preset;
                return (
                  <Button
                    key={preset}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDurationMinutes(String(preset))}
                    disabled={isPending}
                  >
                    {preset}分
                  </Button>
                );
              })}
              <div className="flex items-center gap-1.5">
                <Input
                  id="durationMinutes"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1440}
                  step={1}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-24"
                  placeholder="45"
                  disabled={isPending}
                  required
                />
                <span className="text-sm text-muted-foreground">分</span>
              </div>
            </div>
            {fieldErrors.durationMinutes && (
              <p className="text-xs text-destructive">
                {fieldErrors.durationMinutes[0]}
              </p>
            )}
          </div>

          {/* 2. 行ったタスク（任意・選択時に科目を自動入力） */}
          <div className="space-y-2">
            <Label htmlFor="relatedTask">行ったタスク（任意）</Label>
            <Select
              value={selectedTaskId}
              onValueChange={handleTaskChange}
              disabled={isPending}
            >
              <SelectTrigger id="relatedTask" className="w-full">
                <SelectValue>
                  {selectedTask
                    ? `[${selectedTask.subject}] ${selectedTask.title}`
                    : "（指定なし・タスクに紐づけない）"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_TASK_VALUE}>
                  （指定なし・タスクに紐づけない）
                </SelectItem>
                {incompleteTasks.map((task) => (
                  <SelectItem key={task.id} value={task.id}>
                    [{task.subject}] {task.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.taskId && (
              <p className="text-xs text-destructive">{fieldErrors.taskId[0]}</p>
            )}
          </div>

          {/* 3. 科目 & 学習日 */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="subject">
                科目・カテゴリ <span className="text-destructive">*</span>
              </Label>
              <Input
                id="subject"
                type="text"
                maxLength={40}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="例: 講義レポート、英語・TOEIC"
                disabled={isPending}
                required
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUBJECT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSubject(preset)}
                    disabled={isPending}
                    className={`rounded-md border px-2 py-0.5 text-xs transition-colors ${
                      subject === preset
                        ? "border-primary bg-primary/10 font-medium text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              {fieldErrors.subject && (
                <p className="text-xs text-destructive">
                  {fieldErrors.subject[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="studiedOn">
                学習日 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="studiedOn"
                type="date"
                value={studiedOn}
                onChange={(e) => setStudiedOn(e.target.value)}
                disabled={isPending}
                required
              />
              {fieldErrors.studiedOn && (
                <p className="text-xs text-destructive">
                  {fieldErrors.studiedOn[0]}
                </p>
              )}
            </div>
          </div>

          {/* 4. ひとことメモ（任意） */}
          <div className="space-y-2">
            <Label htmlFor="memo">ひとこと振り返りメモ（任意）</Label>
            <Textarea
              id="memo"
              rows={2}
              maxLength={500}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="例: 参考文献の整理とアウトライン作成まで完了"
              disabled={isPending}
            />
            {fieldErrors.memo && (
              <p className="text-xs text-destructive">{fieldErrors.memo[0]}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  記録を保存する
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}