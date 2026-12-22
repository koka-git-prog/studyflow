"use client";

import { Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";

import {
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from "@/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { FieldErrors } from "@/types/action";

interface AuthFormProps {
  mode: "login" | "signup";
  nextPath?: string;
  initialError?: string;
}

export function AuthForm({ mode, nextPath, initialError }: AuthFormProps) {
  const isSignup = mode === "signup";

  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError ?? null
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null
  );

  const [isEmailPending, startEmailTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();

  const isBusy = isEmailPending || isGooglePending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setConfirmationMessage(null);

    const formData = new FormData(event.currentTarget);

    startEmailTransition(async () => {
      if (isSignup) {
        const result = await signUpWithEmail(formData);
        if (!result) {
          return;
        }
        if (!result.success) {
          setErrorMessage(result.error);
          setFieldErrors(result.fieldErrors ?? {});
          return;
        }
        if (result.data.needsEmailConfirmation) {
          setConfirmationMessage(result.data.message);
        }
      } else {
        const result = await signInWithEmail(formData);
        if (!result) {
          return;
        }
        if (!result.success) {
          setErrorMessage(result.error);
          setFieldErrors(result.fieldErrors ?? {});
        }
      }
    });
  }

  function handleGoogleAuth() {
    setErrorMessage(null);
    setFieldErrors({});
    setConfirmationMessage(null);

    startGoogleTransition(async () => {
      const result = await signInWithGoogle(nextPath);
      if (result && !result.success) {
        setErrorMessage(result.error);
      }
    });
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl">
          {isSignup ? "新規アカウント登録" : "ログイン"}
        </CardTitle>
        <CardDescription>
          {isSignup
            ? "メールアドレスまたは Google アカウントで30秒で始められます"
            : "登録済みのアカウントで学習管理を再開しましょう"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {confirmationMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{confirmationMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {!isSignup && nextPath && (
            <input type="hidden" name="next" value={nextPath} />
          )}

          {isSignup && (
            <div className="space-y-1.5">
              <Label htmlFor="displayName">表示名</Label>
              <Input
                id="displayName"
                name="displayName"
                type="text"
                placeholder="例: たくみ"
                autoComplete="name"
                disabled={isBusy}
                required
              />
              {fieldErrors.displayName?.[0] && (
                <p className="text-xs text-red-600">
                  {fieldErrors.displayName[0]}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">メールアドレス</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="student@example.com"
              autoComplete="email"
              disabled={isBusy}
              required
            />
            {fieldErrors.email?.[0] && (
              <p className="text-xs text-red-600">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">パスワード</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="8文字以上"
              autoComplete={isSignup ? "new-password" : "current-password"}
              disabled={isBusy}
              required
            />
            {fieldErrors.password?.[0] && (
              <p className="text-xs text-red-600">{fieldErrors.password[0]}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            disabled={isBusy}
          >
            {isEmailPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                処理中...
              </>
            ) : isSignup ? (
              "無料でアカウントを作成する"
            ) : (
              "ログイン"
            )}
          </Button>
        </form>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-500">または</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={isBusy}
          onClick={handleGoogleAuth}
        >
          {isGooglePending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Google へ移動中...
            </>
          ) : (
            "Google アカウントで続ける"
          )}
        </Button>
      </CardContent>

      <CardFooter className="flex-col items-center gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
        {isSignup ? (
          <p>
            すでにアカウントをお持ちですか？{" "}
            <Link
              href="/login"
              className="font-medium text-indigo-600 hover:underline"
            >
              ログイン
            </Link>
          </p>
        ) : (
          <p>
            初めてご利用ですか？{" "}
            <Link
              href="/signup"
              className="font-medium text-indigo-600 hover:underline"
            >
              新規登録
            </Link>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <Link href="/terms" className="hover:text-slate-800 hover:underline">
            利用規約
          </Link>
          <span aria-hidden="true">・</span>
          <Link
            href="/privacy"
            className="hover:text-slate-800 hover:underline"
          >
            プライバシーポリシー
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}