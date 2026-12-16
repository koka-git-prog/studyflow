"use client";

import { BookOpenCheck, Loader2, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition, type ReactNode } from "react";

import { signOut } from "@/actions/auth";
import { MobileNav } from "@/components/layout/mobile-nav";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface AppShellProps {
  userDisplayName: string;
  userEmail: string;
  children: ReactNode;
}

/**
 * 認証後画面の共通レイアウトシェル（PC: 左サイドバー / モバイル: 上部ヘッダー + 下部ナビ）
 */
export function AppShell({
  userDisplayName,
  userEmail,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [isSignOutPending, startSignOutTransition] = useTransition();

  const currentNav =
    APP_NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href)) ??
    APP_NAV_ITEMS[0];

  function handleSignOut() {
    startSignOutTransition(async () => {
      await signOut();
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* PC サイドバー（md以上で固定表示） */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpenCheck className="h-4 w-4" />
            </span>
            <span>{APP_NAME}</span>
          </Link>
        </div>

        <nav aria-label="メインナビゲーション" className="flex-1 space-y-1 p-3">
          {APP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 truncate">
            <p className="truncate text-sm font-medium text-slate-900">
              {userDisplayName}
            </p>
            <p className="truncate text-xs text-slate-500">{userEmail}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-start text-slate-600"
            disabled={isSignOutPending}
            onClick={handleSignOut}
          >
            {isSignOutPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" />
            )}
            ログアウト
          </Button>
        </div>
      </aside>

      {/* メインエリア */}
      <div className="flex min-h-screen flex-col md:pl-60">
        {/* 上部ヘッダー */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:h-16 md:px-6">
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 font-bold text-slate-900 md:hidden"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
                <BookOpenCheck className="h-4 w-4" />
              </span>
              <span>{APP_NAME}</span>
            </Link>
            <h1 className="hidden text-base font-semibold text-slate-900 md:block">
              {currentNav.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline md:hidden">
              {userDisplayName}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-slate-600 md:hidden"
              disabled={isSignOutPending}
              onClick={handleSignOut}
            >
              {isSignOutPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-1.5 h-4 w-4" />
              )}
              ログアウト
            </Button>
          </div>
        </header>

        {/* ページコンテンツ（モバイルは下部ナビ分の余白を確保） */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 md:px-6 md:pb-10">
          {children}
        </main>
      </div>

      {/* スマホ下部ナビ */}
      <MobileNav />
    </div>
  );
}