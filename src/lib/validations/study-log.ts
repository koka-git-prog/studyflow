import { z } from "zod";

import { getJstDateString } from "@/lib/date";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * YYYY-MM-DD 文字列が実在する日付か検証する
 */
function isValidCalendarDate(dateStr: string): boolean {
  if (!ISO_DATE_PATTERN.test(dateStr)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * 学習記録作成用バリデーションスキーマ
 */
export const createStudyLogSchema = z.object({
  durationMinutes: z.preprocess(
    (val) => {
      if (typeof val === "string") {
        const trimmed = val.trim();
        if (trimmed === "") return undefined;
        return Number(trimmed);
      }
      return val;
    },
    z
      .number({
        message: "学習時間を数値で入力してください。",
      })
      .int("学習時間は整数（分）で入力してください。")
      .min(1, "学習時間は1分以上で入力してください。")
      .max(1440, "学習時間は1440分（24時間）以内で入力してください。")
  ),
  taskId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((val) => {
      if (!val || val === "none") return null;
      return val;
    })
    .refine((val) => val === null || UUID_PATTERN.test(val), {
      message: "選択されたタスクの形式が不正です。",
    }),
  subject: z
    .string()
    .trim()
    .min(1, "科目名を入力してください。")
    .max(40, "科目名は40文字以内で入力してください。")
    .default("一般"),
  studiedOn: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : getJstDateString()))
    .refine((val) => isValidCalendarDate(val), {
      message: "学習日は有効な日付（YYYY-MM-DD）で指定してください。",
    }),
  memo: z
    .string()
    .max(500, "ひとことメモは500文字以内で入力してください。")
    .nullable()
    .optional()
    .transform((val) => {
      if (!val) return null;
      const trimmed = val.trim();
      return trimmed.length > 0 ? trimmed : null;
    }),
});

/**
 * 学習記録削除用バリデーションスキーマ
 */
export const deleteStudyLogSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(UUID_PATTERN, "削除対象の学習記録IDが不正です。"),
});

export type CreateStudyLogInput = z.input<typeof createStudyLogSchema>;
export type ParsedCreateStudyLogInput = z.output<typeof createStudyLogSchema>;