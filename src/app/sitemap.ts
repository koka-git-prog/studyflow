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
 * 公開ページのサイトマップ生成
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = resolveBaseUrl();
  const lastModified = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/login`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}