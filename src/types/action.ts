import type { ZodError } from "zod";

/**
 * フィールド単位のバリデーションエラーマップ
 */
export type FieldErrors = Record<string, string[]>;

/**
 * 全 Server Actions で共通利用する判別共用体レスポンス型
 */
export type ActionResult<T = undefined> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
      fieldErrors?: FieldErrors;
    };

/**
 * 成功レスポンスを生成するヘルパー
 */
export function createSuccessResult<T>(data: T): ActionResult<T> {
  return {
    success: true,
    data,
  };
}

/**
 * エラーレスポンスを生成するヘルパー
 */
export function createErrorResult(
  error: string,
  fieldErrors?: FieldErrors
): ActionResult<never> {
  return fieldErrors
    ? { success: false, error, fieldErrors }
    : { success: false, error };
}

/**
 * ZodError をフィールド名ごとのエラーメッセージ配列へ変換する
 * Zod v3 / v4 双方で安全に動作するよう issues 配列から直接集計する
 */
export function formatZodFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    const existing = fieldErrors[key];

    if (existing) {
      existing.push(issue.message);
    } else {
      fieldErrors[key] = [issue.message];
    }
  }

  return fieldErrors;
}