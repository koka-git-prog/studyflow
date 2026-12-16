"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  sanitizeRedirectPath,
  signInSchema,
  signUpSchema,
} from "@/lib/validations/auth";
import {
  createErrorResult,
  createSuccessResult,
  formatZodFieldErrors,
  type ActionResult,
} from "@/types/action";

export interface SignUpSuccessData {
  needsEmailConfirmation: boolean;
  message: string;
}

/**
 * Supabase Auth の英語エラーメッセージをユーザー向けの安全な日本語へ変換する
 */
function mapAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "メールアドレスまたはパスワードが正しくありません。";
  }

  if (lower.includes("email not confirmed")) {
    return "メールアドレスの確認が完了していません。受信ボックスの確認リンクを開いてください。";
  }

  if (lower.includes("user already registered")) {
    return "このメールアドレスはすでに登録されています。ログインをお試しください。";
  }

  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "リクエストが集中しています。少し時間をおいてから再度お試しください。";
  }

  if (lower.includes("password should be at least")) {
    return "パスワードは8文字以上で設定してください。";
  }

  return "認証処理に失敗しました。入力内容をご確認のうえ再度お試しください。";
}

/**
 * メールアドレス＋パスワードでログインする
 */
export async function signInWithEmail(
  formData: FormData
): Promise<ActionResult<undefined>> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const rawNext = formData.get("next");

  const parsed = signInSchema.safeParse({
    email: typeof rawEmail === "string" ? rawEmail : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
  });

  if (!parsed.success) {
    return createErrorResult(
      "入力内容を確認してください。",
      formatZodFieldErrors(parsed.error)
    );
  }

  const nextPath = sanitizeRedirectPath(
    typeof rawNext === "string" ? rawNext : null
  );

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    console.error("[auth] signInWithEmail failed:", error.message);
    return createErrorResult(mapAuthErrorMessage(error.message));
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

/**
 * メールアドレス＋パスワードで新規アカウントを作成する
 */
export async function signUpWithEmail(
  formData: FormData
): Promise<ActionResult<SignUpSuccessData>> {
  const rawDisplayName = formData.get("displayName");
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  const parsed = signUpSchema.safeParse({
    displayName: typeof rawDisplayName === "string" ? rawDisplayName : "",
    email: typeof rawEmail === "string" ? rawEmail : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
  });

  if (!parsed.success) {
    return createErrorResult(
      "入力内容を確認してください。",
      formatZodFieldErrors(parsed.error)
    );
  }

  const { NEXT_PUBLIC_APP_URL } = getPublicEnv();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.displayName,
      },
      emailRedirectTo: `${NEXT_PUBLIC_APP_URL}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    console.error("[auth] signUpWithEmail failed:", error.message);
    return createErrorResult(mapAuthErrorMessage(error.message));
  }

  // Supabase のメール確認設定が OFF の場合は即座にセッションが確立される
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  // メール確認設定が ON の場合は確認メール案内を返す
  return createSuccessResult({
    needsEmailConfirmation: true,
    message:
      "確認メールを送信しました。メール内のリンクをクリックして登録を完了してください。",
  });
}

/**
 * Google OAuth ログインを開始する
 */
export async function signInWithGoogle(
  nextPath?: string
): Promise<ActionResult<undefined>> {
  const safeNext = sanitizeRedirectPath(nextPath);
  const { NEXT_PUBLIC_APP_URL } = getPublicEnv();
  const supabase = await createClient();

  const redirectTo = `${NEXT_PUBLIC_APP_URL}/auth/callback?next=${encodeURIComponent(
    safeNext
  )}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    console.error("[auth] signInWithGoogle failed:", error?.message);
    return createErrorResult(
      "Googleログインを開始できませんでした。メールアドレスでのログインをお試しください。"
    );
  }

  redirect(data.url);
}

/**
 * ログアウトしてログイン画面へ遷移する
 */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("[auth] signOut failed:", error.message);
  }

  revalidatePath("/", "layout");
  redirect("/login");
}