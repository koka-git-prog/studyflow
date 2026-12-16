import { z } from "zod";

/**
 * ログインフォームの入力バリデーションスキーマ
 */
export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "メールアドレスを入力してください。")
    .email("有効なメールアドレス形式で入力してください。")
    .max(255, "メールアドレスは255文字以内で入力してください。"),
  password: z
    .string()
    .min(8, "パスワードは8文字以上で入力してください。")
    .max(72, "パスワードは72文字以内で入力してください。"),
});

/**
 * 新規登録フォームの入力バリデーションスキーマ
 */
export const signUpSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "表示名を入力してください。")
    .max(50, "表示名は50文字以内で入力してください。"),
  email: z
    .string()
    .trim()
    .min(1, "メールアドレスを入力してください。")
    .email("有効なメールアドレス形式で入力してください。")
    .max(255, "メールアドレスは255文字以内で入力してください。"),
  password: z
    .string()
    .min(8, "パスワードは8文字以上で入力してください。")
    .max(72, "パスワードは72文字以内で入力してください。"),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;

/**
 * オープンリダイレクト脆弱性を防ぐため、自サイト内の安全な相対パスのみ許可する
 */
export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback: string = "/dashboard"
): string {
  if (!nextPath) {
    return fallback;
  }

  const trimmed = nextPath.trim();

  // "/" 始まりかつプロトコル相対URL ("//evil.com") やバックスラッシュを拒否する
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n]/.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}