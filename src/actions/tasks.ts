"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import {
  taskFormSchema,
  taskIdSchema,
  taskStatusSchema,
  type TaskFormInput,
} from "@/lib/validations/task";
import {
  createErrorResult,
  createSuccessResult,
  formatZodFieldErrors,
  type ActionResult,
} from "@/types/action";
import type { Task, TaskStatus } from "@/types/database";

/**
 * 新規タスクを作成する
 */
export async function createTask(
  rawInput: TaskFormInput
): Promise<ActionResult<Task>> {
  const parsed = taskFormSchema.safeParse(rawInput);

  if (!parsed.success) {
    return createErrorResult(
      "入力内容を確認してください。",
      formatZodFieldErrors(parsed.error)
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return createErrorResult("ログインが必要です。再度ログインしてください。");
  }

  const nowIso = new Date().toISOString();
  const normalizedMemo =
    parsed.data.memo && parsed.data.memo.length > 0 ? parsed.data.memo : null;

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      subject: parsed.data.subject,
      due_date: parsed.data.dueDate,
      estimated_minutes: parsed.data.estimatedMinutes,
      status: parsed.data.status,
      memo: normalizedMemo,
      completed_at: parsed.data.status === "done" ? nowIso : null,
    })
    .select("*")
    .single();

  if (error || !data) {
    console.error("[tasks] createTask failed:", error?.message);
    return createErrorResult(
      "タスクの作成に失敗しました。時間をおいて再度お試しください。"
    );
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return createSuccessResult(data);
}

/**
 * 既存タスクを更新する
 */
export async function updateTask(
  rawTaskId: string,
  rawInput: TaskFormInput
): Promise<ActionResult<Task>> {
  const idParsed = taskIdSchema.safeParse(rawTaskId);
  if (!idParsed.success) {
    return createErrorResult("対象のタスクが見つかりませんでした。");
  }

  const parsed = taskFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return createErrorResult(
      "入力内容を確認してください。",
      formatZodFieldErrors(parsed.error)
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return createErrorResult("ログインが必要です。再度ログインしてください。");
  }

  // 完了日時の引き継ぎ判定のため現在のステータスを取得
  const { data: existingTask, error: fetchError } = await supabase
    .from("tasks")
    .select("id, status, completed_at")
    .eq("id", idParsed.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError || !existingTask) {
    console.error("[tasks] updateTask fetch failed:", fetchError?.message);
    return createErrorResult("対象のタスクが見つかりませんでした。");
  }

  let nextCompletedAt: string | null = null;
  if (parsed.data.status === "done") {
    nextCompletedAt =
      existingTask.status === "done" && existingTask.completed_at
        ? existingTask.completed_at
        : new Date().toISOString();
  }

  const normalizedMemo =
    parsed.data.memo && parsed.data.memo.length > 0 ? parsed.data.memo : null;

  const { data, error } = await supabase
    .from("tasks")
    .update({
      title: parsed.data.title,
      subject: parsed.data.subject,
      due_date: parsed.data.dueDate,
      estimated_minutes: parsed.data.estimatedMinutes,
      status: parsed.data.status,
      memo: normalizedMemo,
      completed_at: nextCompletedAt,
    })
    .eq("id", idParsed.data)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[tasks] updateTask failed:", error?.message);
    return createErrorResult(
      "タスクの更新に失敗しました。時間をおいて再度お試しください。"
    );
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return createSuccessResult(data);
}

/**
 * タスクの進行ステータス（完了 / 未着手 / 進行中）を切り替える
 */
export async function toggleTaskStatus(
  rawTaskId: string,
  rawNextStatus: TaskStatus
): Promise<ActionResult<Task>> {
  const idParsed = taskIdSchema.safeParse(rawTaskId);
  if (!idParsed.success) {
    return createErrorResult("対象のタスクが見つかりませんでした。");
  }

  const statusParsed = taskStatusSchema.safeParse(rawNextStatus);
  if (!statusParsed.success) {
    return createErrorResult("無効なステータスが指定されました。");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return createErrorResult("ログインが必要です。再度ログインしてください。");
  }

  const nextCompletedAt =
    statusParsed.data === "done" ? new Date().toISOString() : null;

  const { data, error } = await supabase
    .from("tasks")
    .update({
      status: statusParsed.data,
      completed_at: nextCompletedAt,
    })
    .eq("id", idParsed.data)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[tasks] toggleTaskStatus failed:", error?.message);
    return createErrorResult("ステータスの更新に失敗しました。");
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return createSuccessResult(data);
}

/**
 * タスクを削除する
 */
export async function deleteTask(
  rawTaskId: string
): Promise<ActionResult<{ id: string }>> {
  const idParsed = taskIdSchema.safeParse(rawTaskId);
  if (!idParsed.success) {
    return createErrorResult("対象のタスクが見つかりませんでした。");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return createErrorResult("ログインが必要です。再度ログインしてください。");
  }

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", idParsed.data)
    .eq("user_id", user.id);

  if (error) {
    console.error("[tasks] deleteTask failed:", error.message);
    return createErrorResult("タスクの削除に失敗しました。");
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return createSuccessResult({ id: idParsed.data });
}