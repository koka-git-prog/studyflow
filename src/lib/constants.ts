import type { TaskStatus } from "@/types/database";

/**
 * アプリケーション基本情報
 */
export const APP_NAME = "StudyFlow";
export const APP_TAGLINE =
  "締切と学習記録から、AIが「今日やること」を決めてくれる大学生向け学習管理アプリ";

/**
 * AI学習アドバイスの運用制約（無料枠0円運用を担保）
 */
export const AI_DAILY_LIMIT = 3;
export const AI_MODEL_NAME = "gemini-3.5-flash-lite";
export const AI_MAX_TASKS_CONTEXT = 20;
export const AI_LOG_LOOKBACK_DAYS = 7;

/**
 * 大学生向け 科目・カテゴリ入力プリセット
 */
export const SUBJECT_PRESETS = [
  "講義レポート",
  "定期試験",
  "ゼミ・卒論",
  "英語・TOEIC",
  "資格勉強",
  "プログラミング",
  "就活対策",
  "一般",
] as const;

/**
 * タスク見積時間のクイック選択プリセット（分）
 */
export const TASK_ESTIMATE_PRESETS = [30, 60, 90, 120] as const;

/**
 * 学習記録のクイック選択プリセット（分）
 */
export const STUDY_DURATION_PRESETS = [15, 30, 60, 90] as const;

/**
 * AIアドバイス画面の「今日使える勉強時間」プリセット（分）
 */
export const AVAILABLE_MINUTES_PRESETS = [60, 120, 180, 240] as const;

/**
 * タスクステータスの日本語表示ラベル
 */
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "未着手",
  in_progress: "進行中",
  done: "完了",
};

/**
 * プロフィールアバター画像の設定定数
 */
export const AVATAR_BUCKET_NAME = "avatars";
export const AVATAR_MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const AVATAR_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/**
 * 質問・お問い合わせフォーム URL（Google フォーム等を環境変数で設定）
 */
export const CONTACT_FORM_URL =
  process.env.NEXT_PUBLIC_CONTACT_FORM_URL?.trim() ?? "";