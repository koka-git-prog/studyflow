"use client";

import {
  CheckSquare,
  Filter,
  ListTodo,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { TaskItem } from "@/components/tasks/task-item";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getDueDateStatus } from "@/lib/date";
import type { Task } from "@/types/database";

interface TaskListProps {
  initialTasks: Task[];
}

type TaskTabFilter = "incomplete" | "completed";

const ALL_SUBJECTS_VALUE = "__all__";

/**
 * 未完了タスクのソート（締切日の昇順 → 締切なしは末尾 → 進行中優先 → 作成日時降順）
 */
function compareIncompleteTasks(a: Task, b: Task): number {
  if (a.due_date && b.due_date) {
    if (a.due_date !== b.due_date) {
      return a.due_date.localeCompare(b.due_date);
    }
  } else if (a.due_date && !b.due_date) {
    return -1;
  } else if (!a.due_date && b.due_date) {
    return 1;
  }

  if (a.status !== b.status) {
    return a.status === "in_progress" ? -1 : 1;
  }

  return b.created_at.localeCompare(a.created_at);
}

/**
 * 完了済みタスクのソート（完了日時の新しい順）
 */
function compareCompletedTasks(a: Task, b: Task): number {
  const aCompleted = a.completed_at ?? a.updated_at;
  const bCompleted = b.completed_at ?? b.updated_at;
  return bCompleted.localeCompare(aCompleted);
}

/**
 * タスク一覧・フィルタ・タブ切替・作成/編集モーダル統合コンポーネント
 */
export function TaskList({ initialTasks }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTab, setActiveTab] = useState<TaskTabFilter>("incomplete");
  const [selectedSubject, setSelectedSubject] =
    useState<string>(ALL_SUBJECTS_VALUE);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const availableSubjects = useMemo(() => {
    const unique = new Set<string>();
    for (const task of tasks) {
      if (task.subject.trim().length > 0) {
        unique.add(task.subject);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "ja"));
  }, [tasks]);

  // 選択中の科目フィルタが削除等で消えた場合は自動で全体に戻す
  const effectiveSubject =
    selectedSubject === ALL_SUBJECTS_VALUE ||
    availableSubjects.includes(selectedSubject)
      ? selectedSubject
      : ALL_SUBJECTS_VALUE;

  const subjectFilteredTasks = useMemo(() => {
    if (effectiveSubject === ALL_SUBJECTS_VALUE) {
      return tasks;
    }
    return tasks.filter((task) => task.subject === effectiveSubject);
  }, [tasks, effectiveSubject]);

  const incompleteTasks = useMemo(() => {
    return subjectFilteredTasks
      .filter((task) => task.status !== "done")
      .sort(compareIncompleteTasks);
  }, [subjectFilteredTasks]);

  const completedTasks = useMemo(() => {
    return subjectFilteredTasks
      .filter((task) => task.status === "done")
      .sort(compareCompletedTasks);
  }, [subjectFilteredTasks]);

  const urgentCount = useMemo(() => {
    return tasks.filter((task) => {
      if (task.status === "done") {
        return false;
      }
      const { urgency } = getDueDateStatus(task.due_date);
      return urgency === "overdue" || urgency === "today" || urgency === "soon";
    }).length;
  }, [tasks]);

  const totalIncompleteCount = useMemo(
    () => tasks.filter((task) => task.status !== "done").length,
    [tasks]
  );

  function handleOpenCreate() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(task: Task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  function handleSaved(savedTask: Task, mode: "create" | "edit") {
    setTasks((prev) => {
      if (mode === "create") {
        return [savedTask, ...prev];
      }
      return prev.map((item) => (item.id === savedTask.id ? savedTask : item));
    });
  }

  function handleTaskUpdated(updatedTask: Task) {
    setTasks((prev) =>
      prev.map((item) => (item.id === updatedTask.id ? updatedTask : item))
    );
  }

  function handleTaskDeleted(deletedTaskId: string) {
    setTasks((prev) => prev.filter((item) => item.id !== deletedTaskId));
  }

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            タスク管理
          </h2>
          <p className="text-sm text-slate-600">
            未完了 {totalIncompleteCount}件
            {urgentCount > 0 ? (
              <span className="ml-2 font-medium text-amber-700">
                （うち締切3日以内・超過 {urgentCount}件）
              </span>
            ) : null}
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenCreate}
          className="w-full bg-indigo-600 text-white hover:bg-indigo-700 sm:w-auto"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          新しいタスク
        </Button>
      </div>

      {/* タブ・科目フィルタ */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as TaskTabFilter)}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="incomplete" className="flex-1 sm:flex-initial">
              未完了（{incompleteTasks.length}）
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex-1 sm:flex-initial">
              完了済み（{completedTasks.length}）
            </TabsTrigger>
          </TabsList>

          {availableSubjects.length > 0 ? (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 shrink-0 text-slate-400" />
              <Select
                value={effectiveSubject}
                onValueChange={(value) => {
                  if (value !== null) {
                    setSelectedSubject(value);
                  }
                }}
              >
                <SelectTrigger className="w-full bg-white sm:w-48">
                  <SelectValue>
                    {effectiveSubject === ALL_SUBJECTS_VALUE
                      ? "すべての科目"
                      : effectiveSubject}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_SUBJECTS_VALUE}>
                    すべての科目
                  </SelectItem>
                  {availableSubjects.map((subj) => (
                    <SelectItem key={subj} value={subj}>
                      {subj}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
        </div>

        {/* 未完了タスク一覧 */}
        <TabsContent value="incomplete" className="space-y-3">
          {incompleteTasks.length === 0 ? (
            <Card className="border-dashed border-slate-300 bg-white">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <ListTodo className="h-6 w-6" />
                </div>
                {effectiveSubject !== ALL_SUBJECTS_VALUE ? (
                  <>
                    <p className="text-sm font-medium text-slate-900">
                      「{effectiveSubject}」の未完了タスクはありません
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      科目フィルタを解除するか、新しいタスクを追加してください。
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => setSelectedSubject(ALL_SUBJECTS_VALUE)}
                    >
                      <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                      すべての科目を表示
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium text-slate-900">
                      未完了のタスクはまだありません
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      レポートの締切や試験範囲を登録して、学習計画を始めましょう。
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleOpenCreate}
                      className="mt-4 bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      <Plus className="mr-1.5 h-4 w-4" />
                      最初のタスクを追加する
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {incompleteTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                  onEditRequest={handleOpenEdit}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* 完了済みタスク一覧 */}
        <TabsContent value="completed" className="space-y-3">
          {completedTasks.length === 0 ? (
            <Card className="border-dashed border-slate-300 bg-white">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckSquare className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-slate-900">
                  完了済みのタスクはまだありません
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  タスク左側のチェックボックスを押すと、完了済みへ移動します。
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {completedTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                  onEditRequest={handleOpenEdit}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* 新規作成・編集モーダル */}
      <TaskFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialTask={editingTask}
        onSaved={handleSaved}
      />
    </div>
  );
}