import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { APP_NAME } from "@/lib/constants";
import { sanitizeRedirectPath } from "@/lib/validations/auth";

export const metadata: Metadata = {
  title: `ログイン | ${APP_NAME}`,
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const safeNext = params.next ? sanitizeRedirectPath(params.next) : undefined;
  const initialError =
    params.error === "auth_callback_failed"
      ? "認証の確認に失敗しました。もう一度ログインしてください。"
      : undefined;

  return (
    <AuthForm mode="login" nextPath={safeNext} initialError={initialError} />
  );
}