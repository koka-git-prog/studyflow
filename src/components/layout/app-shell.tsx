"use client";

import { BookOpenCheck, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { APP_NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items";
import { UserAccountMenu } from "@/components/layout/user-account-menu";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface AppShellProps {
  userDisplayName: string;
  userEmail: string;
  userAvatarUrl?: string | null;
  children: ReactNode;
}

const SIDEBAR_STORAGE_KEY = "studyflow:sidebar-open";

/**
 * 認証後画面の共通レイアウトシェル（PC: 開閉式左サイドバー / モバイル: 上部ヘッダー + 下部ナビ）
 */
export function AppShell({
  userDisplayName,
  userEmail,
  userAvatarUrl = null,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  // 初期表示で閉じた状態にしたい場合は false に変更してください
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") {
        setIsSidebarOpen(true);
      } else if (saved === "false") {
        setIsSidebarOpen(false);
      }
    } catch {
      // localStorage が使えない環境では初期状態のままにする
    }
  }, []);

  function handleToggleSidebar() {
    setIsSidebarOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // 保存できない環境では状態切替のみ行う
      }
      return next;
    });
  }

  const currentNav =
    APP_NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href)) ??
    APP_NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* PC サイドバー（md以上で開閉表示） */}
      <aside
        id="pc-sidebar"
        aria-hidden={!isSidebarOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200 bg-white transition-all duration-200 ease-in-out md:flex",
          isSidebarOpen
            ? "visible translate-x-0"
            : "invisible -translate-x-full pointer-events-none"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpenCheck className="h-4 w-4" />
            </span>
            <span>{APP_NAME}</span>
          </Link>

          <button
            type="button"
            onClick={handleToggleSidebar}
            aria-expanded={isSidebarOpen}
            aria-controls="pc-sidebar"
            aria-label="サイドバーを閉じる"
            title="メニューを閉じる"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <PanelLeftClose className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="メインナビゲーション" className="flex-1 space-y-1.5 p-3">
          {APP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors",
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

        <div className="border-t border-slate-200 px-5 py-4">
          <p className="truncate text-sm font-semibold text-slate-900">
            {userDisplayName}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{userEmail}</p>
        </div>
      </aside>

      {/* メインエリア */}
      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200 ease-in-out",
          isSidebarOpen ? "md:pl-60" : "md:pl-0"
        )}
      >
        {/* 上部ヘッダー */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:h-16 md:px-6">
          <div className="flex items-center gap-3">
            {/* モバイル用ロゴ */}
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 font-bold text-slate-900 md:hidden"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
                <BookOpenCheck className="h-4 w-4" />
              </span>
              <span>{APP_NAME}</span>
            </Link>

            {/* PC用：サイドバーが閉じているときに開くボタンとロゴを表示 */}
            {!isSidebarOpen ? (
              <div className="hidden items-center gap-3 md:flex">
                <button
                  type="button"
                  onClick={handleToggleSidebar}
                  aria-expanded={isSidebarOpen}
                  aria-controls="pc-sidebar"
                  aria-label="サイドバーを開く"
                  title="メニューを開く"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <PanelLeftOpen className="h-5 w-5" />
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
                    <BookOpenCheck className="h-4 w-4" />
                  </span>
                  <span>{APP_NAME}</span>
                </Link>
                <span className="text-slate-300">|</span>
              </div>
            ) : null}

            <h1 className="hidden text-lg font-bold text-slate-900 md:block">
              {currentNav.label}
            </h1>
          </div>

          <div className="flex items-center">
            <UserAccountMenu
              displayName={userDisplayName}
              email={userEmail}
              avatarUrl={userAvatarUrl}
            />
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