/**
 * 日本標準時（JST: UTC+9）基準の日付ユーティリティ
 * Vercel などの UTC 稼働サーバーでも日付境界がズレないよう一元管理する
 */

const JST_OFFSET_MINUTES = 9 * 60;
const JST_OFFSET_MS = JST_OFFSET_MINUTES * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Date インスタンスの妥当性を検証する内部ヘルパー
 */
function assertValidDate(date: Date, context: string): void {
  if (Number.isNaN(date.getTime())) {
    throw new Error(`${context}: 無効な日時が渡されました。`);
  }
}

/**
 * 指定日時（デフォルトは現在）を JST の "YYYY-MM-DD" 文字列に変換する
 */
export function getJstDateString(date: Date = new Date()): string {
  assertValidDate(date, "getJstDateString");

  const jstTime = new Date(date.getTime() + JST_OFFSET_MS);
  const year = jstTime.getUTCFullYear();
  const month = String(jstTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(jstTime.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * 指定日（デフォルトは今日）の JST 00:00:00 に相当する UTC ISO文字列を返す
 * 例: JST 2026-12-06 00:00:00 -> "2026-12-05T15:00:00.000Z"
 * Supabase の timestamptz カラムに対する「本日の実行回数」集計に使用する
 */
export function getJstStartOfDayUtcIso(date: Date = new Date()): string {
  const jstDateStr = getJstDateString(date);
  const startOfDay = new Date(`${jstDateStr}T00:00:00+09:00`);
  return startOfDay.toISOString();
}

/**
 * JST基準で N 日前の日付文字列（"YYYY-MM-DD"）を返す
 * 例: 今日を含む直近7日間を取得したい場合は daysAgo = 6 を指定する
 */
export function getJstDateDaysAgo(
  daysAgo: number,
  baseDate: Date = new Date()
): string {
  assertValidDate(baseDate, "getJstDateDaysAgo");

  if (!Number.isInteger(daysAgo) || daysAgo < 0) {
    throw new Error("getJstDateDaysAgo: daysAgo は0以上の整数である必要があります。");
  }

  const target = new Date(baseDate.getTime() - daysAgo * MS_PER_DAY);
  return getJstDateString(target);
}

/**
 * "YYYY-MM-DD" 形式の文字列を UTC 00:00:00 のエポックミリ秒に変換する
 */
function parseIsoDateToUtcMs(dateStr: string): number | null {
  if (!ISO_DATE_PATTERN.test(dateStr)) {
    return null;
  }

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return utcDate.getTime();
}

/**
 * 締切日の緊急度ステータス種別
 */
export type DueDateUrgency = "none" | "overdue" | "today" | "soon" | "upcoming";

export interface DueDateStatus {
  urgency: DueDateUrgency;
  daysRemaining: number | null;
  label: string;
}

/**
 * タスク締切日（"YYYY-MM-DD" | null）から JST 基準の残り日数と表示ラベルを算出する
 */
export function getDueDateStatus(
  dueDate: string | null,
  now: Date = new Date()
): DueDateStatus {
  if (!dueDate) {
    return {
      urgency: "none",
      daysRemaining: null,
      label: "締切なし",
    };
  }

  const dueMs = parseIsoDateToUtcMs(dueDate);
  if (dueMs === null) {
    return {
      urgency: "none",
      daysRemaining: null,
      label: dueDate,
    };
  }

  const todayStr = getJstDateString(now);
  const todayMs = parseIsoDateToUtcMs(todayStr);
  if (todayMs === null) {
    return {
      urgency: "none",
      daysRemaining: null,
      label: dueDate,
    };
  }

  const diffDays = Math.round((dueMs - todayMs) / MS_PER_DAY);

  if (diffDays < 0) {
    return {
      urgency: "overdue",
      daysRemaining: diffDays,
      label: `${Math.abs(diffDays)}日超過`,
    };
  }

  if (diffDays === 0) {
    return {
      urgency: "today",
      daysRemaining: 0,
      label: "今日まで",
    };
  }

  if (diffDays <= 3) {
    return {
      urgency: "soon",
      daysRemaining: diffDays,
      label: `あと${diffDays}日`,
    };
  }

  const [, month, day] = dueDate.split("-");
  return {
    urgency: "upcoming",
    daysRemaining: diffDays,
    label: `${Number(month)}/${Number(day)}（あと${diffDays}日）`,
  };
}

/**
 * "YYYY-MM-DD" を短い日本語表記（例: "12/6"）に変換する
 */
export function formatShortDate(dateStr: string): string {
  const parsed = parseIsoDateToUtcMs(dateStr);
  if (parsed === null) {
    return dateStr;
  }

  const [, month, day] = dateStr.split("-");
  return `${Number(month)}/${Number(day)}`;
}

/**
 * ISO タイムスタンプを JST の "YYYY/MM/DD HH:mm" 表記に変換する
 */
export function formatJstDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const jstTime = new Date(date.getTime() + JST_OFFSET_MS);
  const year = jstTime.getUTCFullYear();
  const month = String(jstTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(jstTime.getUTCDate()).padStart(2, "0");
  const hours = String(jstTime.getUTCHours()).padStart(2, "0");
  const minutes = String(jstTime.getUTCMinutes()).padStart(2, "0");

  return `${year}/${month}/${day} ${hours}:${minutes}`;
}

/**
 * 分数を読みやすい日本語表現（例: 90 -> "1時間30分"）へ変換する
 */
export function formatDurationMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return "0分";
  }

  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;

  if (hours === 0) {
    return `${mins}分`;
  }

  if (mins === 0) {
    return `${hours}時間`;
  }

  return `${hours}時間${mins}分`;
}