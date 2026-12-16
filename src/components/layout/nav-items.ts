import {
  CheckSquare,
  Clock,
  LayoutDashboard,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

/**
 * 認証後アプリのメイン4画面ナビゲーション定義
 */
export const APP_NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/dashboard",
    label: "ホーム",
    shortLabel: "ホーム",
    icon: LayoutDashboard,
  },
  {
    href: "/tasks",
    label: "タスク管理",
    shortLabel: "タスク",
    icon: CheckSquare,
  },
  {
    href: "/logs",
    label: "学習記録",
    shortLabel: "記録",
    icon: Clock,
  },
  {
    href: "/advice",
    label: "AIコーチ",
    shortLabel: "AIコーチ",
    icon: Sparkles,
  },
] as const;

export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}