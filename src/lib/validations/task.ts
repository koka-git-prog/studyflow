import { z } from "zod";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * "YYYY-MM-DD" 文字列がカレンダー上の実在する日付かを検証する
 */
function isValidCalendarDate(dateStr: string): boolean {
  if (!ISO_DATE_PATTERN.test(dateStr)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

/**
 * タスクID（UUID）の検証スキーマ
 */
export const taskIdSchema = z.string().uuid("無効なタスクIDです。");

/**
 * タスクステータスの検証スキーマ
 */
export const taskStatusSchema = z.enum(["todo", "in_progress", "done"], {
  message: "無効なステータスが指定されました。",
});

/**
 * タスク新規作成・編集フォームの入力バリデーションスキーマ
 */
export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "タスク名を入力してください。")
    .max(100, "タスク名は100文字以内で入力してください。"),
  subject: z
    .string()
    .trim()
    .min(1, "科目・カテゴリを入力してください。")
    .max(40, "科目・カテゴリは40文字以内で入力してください。"),
  dueDate: z
    .string()
    .trim()
    .nullable()
    .refine(
      (value) => value === null || isValidCalendarDate(value),
      "有効な締切日（YYYY-MM-DD）を入力してください。"
    ),
  estimatedMinutes: z
    .number({
      message: "見積時間は数値で入力してください。",
    })
    .int("見積時間は整数（分）で入力してください。")
    .min(1, "見積時間は1分以上で入力してください。")
    .max(1440, "見積時間は1440分（24時間）以内で入力してください。")
    .nullable(),
  status: taskStatusSchema,
  memo: z
    .string()
    .trim()
    .max(500, "補足メモは500文字以内で入力してください。")
    .nullable(),
});

export type TaskFormInput = z.infer<typeof taskFormSchema>;