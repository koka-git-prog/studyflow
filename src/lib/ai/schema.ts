import { Type, type Schema } from "@google/genai";
import { z } from "zod";

import type { AdviceContent } from "@/types/database";

/**
 * POST /api/ai/advice のリクエストボディ検証スキーマ
 */
export const adviceRequestSchema = z.object({
  availableMinutes: z
    .number({
      message: "学習可能時間は数値で入力してください。",
    })
    .int("学習可能時間は整数（分）で入力してください。")
    .min(15, "学習可能時間は15分以上で指定してください。")
    .max(720, "学習可能時間は720分（12時間）以内で指定してください。")
    .nullable()
    .optional()
    .transform((val) => val ?? null),
});

export type AdviceRequestInput = z.output<typeof adviceRequestSchema>;

/**
 * AIアドバイスの「今日やるべき優先タスク」1件分の検証スキーマ
 */
export const advicePlanItemSchema = z.object({
  taskTitle: z.string().trim().min(1).max(120),
  subject: z.string().trim().min(1).max(60),
  allocatedMinutes: z.number().int().min(5).max(720),
  reason: z.string().trim().min(1).max(300),
  firstStep: z.string().trim().min(1).max(300),
});

/**
 * Gemini API 出力および DB 保存用 JSON の検証スキーマ
 */
export const adviceContentSchema = z.object({
  summary: z.string().trim().min(1).max(400),
  encouragement: z.string().trim().min(1).max(300),
  todayPlan: z.array(advicePlanItemSchema).min(1).max(5),
  recoveryTip: z.string().trim().min(1).max(400),
});

/**
 * DBの jsonb カラムやAPI応答から安全に AdviceContent を取り出すヘルパー
 */
export function parseAdviceContent(raw: unknown): AdviceContent | null {
  const parsed = adviceContentSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}

/**
 * Gemini API Structured Outputs 用 JSON Schema 定義
 */
export const ADVICE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description:
        "現状の未完了タスクと直近7日間の学習ペースを踏まえた現状分析・総評（日本語で1〜2文、120文字以内）",
    },
    encouragement: {
      type: Type.STRING,
      description:
        "大学生に寄り添い、気負わず行動を始められる温かい一言応援メッセージ（日本語で1文、80文字以内）",
    },
    todayPlan: {
      type: Type.ARRAY,
      description:
        "今日取り組むべき優先タスクの実行プラン（1〜3件。締切の緊急度・進行状況を考慮した優先順）",
      items: {
        type: Type.OBJECT,
        properties: {
          taskTitle: {
            type: Type.STRING,
            description:
              "対象となる未完了タスクのタイトル（提供されたタスク一覧の名称に合わせる）",
          },
          subject: {
            type: Type.STRING,
            description: "対象タスクの科目・カテゴリ名",
          },
          allocatedMinutes: {
            type: Type.INTEGER,
            description: "今日このタスクに配分する推奨時間（分・15〜360の整数）",
          },
          reason: {
            type: Type.STRING,
            description:
              "なぜ今日このタスクを優先すべきかの具体的な理由（日本語で1文）",
          },
          firstStep: {
            type: Type.STRING,
            description:
              "先延ばしを防ぐため、最初の5分で着手する超具体的な行動（日本語で1文）",
          },
        },
        required: [
          "taskTitle",
          "subject",
          "allocatedMinutes",
          "reason",
          "firstStep",
        ],
      },
    },
    recoveryTip: {
      type: Type.STRING,
      description:
        "計画倒れを防ぎ、無理なく学習ペースを維持・軌道修正するための具体的なコツ（日本語で1〜2文）",
    },
  },
  required: ["summary", "encouragement", "todayPlan", "recoveryTip"],
};