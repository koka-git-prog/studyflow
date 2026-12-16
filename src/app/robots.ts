import type { MetadataRoute } from "next";

/**
 * ベースURLを安全に解決する
 */
function resolveBaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (rawUrl) {
    try {
      return new URL(rawUrl).origin;
    } catch {
      // フォールバックへ進む
    }
  }
  return "http://localhost:3000";
}

/**
 * 検索エンジンクローラー制御設定
 * 公開LP・認証画面はクロールを許可し、ログイン必須ページおよびAPIルートは除外する
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolveBaseUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/signup"],
        disallow: ["/dashboard", "/tasks", "/logs", "/advice", "/api/", "/auth/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}