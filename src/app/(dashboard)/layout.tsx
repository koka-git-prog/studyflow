import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { createClient } from "@/lib/supabase/server";


interface DashboardLayoutProps {
  children: ReactNode;
}

/**
 * 認証必須エリアの共通レイアウト
 * Middleware に加え、サーバーコンポーネント側でも getUser() で多層認証チェックを行う
 */
export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  const fallbackName = user.email ? user.email.split("@")[0] : "ユーザー";
  const displayName = profile?.display_name?.trim() || fallbackName;

  return (
    <AppShell userDisplayName={displayName} userEmail={user.email ?? ""}>
      {children}
    </AppShell>
  );
}