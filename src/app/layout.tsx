import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { Toaster } from "@/components/ui/sonner";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/**
 * 環境変数 NEXT_PUBLIC_APP_URL から安全に metadataBase を解決する
 */
function resolveMetadataBase(): URL {
  const rawUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (rawUrl) {
    try {
      return new URL(rawUrl);
    } catch {
      // 不正なURL形式の場合はローカル開発用デフォルトへフォールバック
    }
  }
  return new URL("http://localhost:3000");
}

const APP_DESCRIPTION = `${APP_TAGLINE}。レポートや試験の締切と直近7日間の学習記録をAIが分析し、今日使える空き時間から優先タスクと最初の5分アクションを提案します。`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4f46e5",
};

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: `${APP_NAME} | ${APP_TAGLINE}`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: [
    "StudyFlow",
    "大学生",
    "学習管理",
    "タスク管理",
    "勉強記録",
    "AIコーチ",
    "レポート締切",
    "試験対策",
  ],
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: APP_NAME,
    title: `${APP_NAME} | ${APP_TAGLINE}`,
    description: APP_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} | ${APP_TAGLINE}`,
    description: APP_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${notoSansJp.variable} font-sans`}>
      <body className="min-h-screen bg-slate-50 font-sans text-base leading-relaxed text-slate-900 antialiased">
        {children}
        <Toaster richColors position="top-right" />
        <Analytics />
      </body>
    </html>
  );
}