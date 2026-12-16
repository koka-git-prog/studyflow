"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import {
  createStudyLogSchema,
  deleteStudyLogSchema,
} from "@/lib/validations/study-log";
import {
  type ActionResult,
  createErrorResult,
  createSuccessResult,
  formatZodFieldErrors,
} from "@/types/action";
import type { StudyLogWithTask } from "@/types/database";

/**
 * 学習記録を新規作成する Server Action
 */
export async function createStudyLog(
  rawInput: unknown
): Promise<ActionResult<StudyLogWithTask>> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return createErrorResult("ログインセッションが切れました。再度ログインしてください。");
  }

  const parsed = createStudyLogSchema.safeParse(rawInput);
  if (!parsed.success) {
    return createErrorResult(
      "入力内容に不備があります。赤字の項目を確認してください。",
      formatZodFieldErrors(parsed.error)
    );
  }

  const { durationMinutes, taskId, subject, studiedOn, memo } = parsed.data;

  // 関連タスクが指定されている場合は、ログインユーザー本人のタスクか事前確認する
  if (taskId) {
    const { data: ownedTask, error: taskCheckError } = await supabase
      .from("tasks")
      .select("id")
      .eq("id", taskId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (taskCheckError || !ownedTask) {
      return createErrorResult(
        "選択された関連タスクが見つかりません。画面を再読み込みしてお試しください。",
        { taskId: ["有効なタスクを選択してください。"] }
      );
    }
  }

  const { data: createdLog, error: insertError } = await supabase
    .from("study_logs")
    .insert({
      user_id: user.id,
      task_id: taskId,
      subject,
      duration_minutes: durationMinutes,
      studied_on: studiedOn,
      memo,
    })
    .select("*, tasks(id, title)")
    .single();

  if (insertError || !createdLog) {
    console.error("[study-logs] createStudyLog failed:", insertError?.message);
    return createErrorResult(
      "学習記録の保存に失敗しました。時間をおいて再度お試しください。"
    );
  }

  revalidatePath("/logs");
  revalidatePath("/dashboard");

  return createSuccessResult(createdLog as StudyLogWithTask);
}

/**
 * 学習記録を削除する Server Action
 */
export async function deleteStudyLog(
  rawInput: unknown
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return createErrorResult("ログインセッションが切れました。再度ログインしてください。");
  }

  const parsed = deleteStudyLogSchema.safeParse(rawInput);
  if (!parsed.success) {
    return createErrorResult("削除対象の指定が不正です。");
  }

  const { id } = parsed.data;

  const { error: deleteError } = await supabase
    .from("study_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (deleteError) {
    console.error("[study-logs] deleteStudyLog failed:", deleteError.message);
    return createErrorResult(
      "学習記録の削除に失敗しました。時間をおいて再度お試しください。"
    );
  }

  revalidatePath("/logs");
  revalidatePath("/dashboard");

  return createSuccessResult({ id });
}