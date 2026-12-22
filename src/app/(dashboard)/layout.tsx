import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * 認証後ダッシュボード領域の共通レイアウト
 * セッション検証・プロフィール情報（表示名・アバターURL）取得を行い、AppShell を描画する
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[dashboard/layout] Failed to fetch profile:", error.message);
  }

  const userDisplayName =
    profile?.display_name?.trim() ||
    (user.email ? user.email.split("@")[0] : "ユーザー");
  const userEmail = user.email ?? "";
  const userAvatarUrl = profile?.avatar_url ?? null;

  return (
    <AppShell
      userDisplayName={userDisplayName}
      userEmail={userEmail}
      userAvatarUrl={userAvatarUrl}
    >
      {children}
    </AppShell>
  );
}