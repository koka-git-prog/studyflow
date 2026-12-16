import { NextResponse } from "next/server";

import { generateStudyAdvice } from "@/lib/ai/gemini";
import { adviceRequestSchema } from "@/lib/ai/schema";
import {
  AI_DAILY_LIMIT,
  AI_LOG_LOOKBACK_DAYS,
  AI_MAX_TASKS_CONTEXT,
  AI_MODEL_NAME,
} from "@/lib/constants";
import {
  getJstDateDaysAgo,
  getJstDateString,
  getJstStartOfDayUtcIso,
} from "@/lib/date";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

// Vercel Serverless Function タイムアウト対策（最大30秒）
export const maxDuration = 30;

/**
 * POST /api/ai/advice
 * 未完了タスクと直近7日間の学習記録をもとにAIアドバイスを生成・保存する
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "認証が必要です。再度ログインしてください。" },
        { status: 401 }
      );
    }

    // リクエストボディの検証（空ボディも許容）
    let rawBody: unknown = {};
    try {
      const text = await request.text();
      if (text.trim().length > 0) {
        rawBody = JSON.parse(text);
      }
    } catch {
      return NextResponse.json(
        { error: "リクエスト形式が不正です。" },
        { status: 400 }
      );
    }

    const parsedBody = adviceRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      const message =
        parsedBody.error.issues[0]?.message ?? "入力値が不正です。";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { availableMinutes } = parsedBody.data;
    const now = new Date();
    const todayStartUtcIso = getJstStartOfDayUtcIso(now);

    // 1. 本日（JST 00:00以降）の利用回数チェック（1日3回上限）
    const { count: todayCount, error: countError } = await supabase
      .from("ai_advices")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", todayStartUtcIso);

    if (countError) {
      console.error("[api/ai/advice] count query failed:", countError.message);
      return NextResponse.json(
        { error: "利用状況の確認に失敗しました。時間をおいて再度お試しください。" },
        { status: 500 }
      );
    }

    const usedToday = todayCount ?? 0;
    if (usedToday >= AI_DAILY_LIMIT) {
      return NextResponse.json(
        {
          error: `本日のAIアドバイス生成上限（1日${AI_DAILY_LIMIT}回）に達しました。明日0時以降に再度お試しください。`,
          remainingCount: 0,
        },
        { status: 429 }
      );
    }

    // 2. 未完了タスク（最大20件）と直近7日間の学習ログを並列取得
    const sevenDaysAgoStr = getJstDateDaysAgo(AI_LOG_LOOKBACK_DAYS - 1, now);
    const todayJst = getJstDateString(now);

    const [tasksResult, logsResult] = await Promise.all([
      supabase
        .from("tasks")
        .select("title, subject, due_date, estimated_minutes, status, memo")
        .eq("user_id", user.id)
        .neq("status", "done")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(AI_MAX_TASKS_CONTEXT),
      supabase
        .from("study_logs")
        .select("subject, duration_minutes, studied_on, memo")
        .eq("user_id", user.id)
        .gte("studied_on", sevenDaysAgoStr)
        .order("studied_on", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    if (tasksResult.error || logsResult.error) {
      console.error("[api/ai/advice] context fetch failed:", {
        tasksError: tasksResult.error?.message,
        logsError: logsResult.error?.message,
      });
      return NextResponse.json(
        { error: "学習データの取得に失敗しました。再度お試しください。" },
        { status: 500 }
      );
    }

    const incompleteTasks = tasksResult.data ?? [];
    if (incompleteTasks.length === 0) {
      return NextResponse.json(
        {
          error:
            "未完了のタスクが登録されていません。先に「タスク」画面から課題を1件以上登録してください。",
        },
        { status: 400 }
      );
    }

    const recentLogs = logsResult.data ?? [];

    // 3. Gemini API による学習プラン生成
    let advice;
    try {
      advice = await generateStudyAdvice({
        tasks: incompleteTasks,
        recentLogs,
        availableMinutes,
        todayJst,
      });
    } catch (aiError) {
      console.error(
        "[api/ai/advice] Gemini generation failed:",
        aiError instanceof Error ? aiError.message : aiError
      );
      return NextResponse.json(
        {
          error:
            "AIアドバイスの生成中にエラーが発生しました。少し時間をおいて再度お試しください。",
        },
        { status: 502 }
      );
    }

    // 4. 生成結果を DB に保存
    const { data: savedRow, error: insertError } = await supabase
      .from("ai_advices")
      .insert({
        user_id: user.id,
        available_minutes: availableMinutes,
        advice_json: advice as unknown as Json,
        model_name: AI_MODEL_NAME,
      })
      .select("id, created_at")
      .single();

    if (insertError || !savedRow) {
      console.error("[api/ai/advice] insert failed:", insertError?.message);
      return NextResponse.json(
        { error: "生成結果の保存に失敗しました。再度お試しください。" },
        { status: 500 }
      );
    }

    const remainingCount = Math.max(0, AI_DAILY_LIMIT - (usedToday + 1));

    return NextResponse.json(
      {
        id: savedRow.id,
        advice,
        remainingCount,
        createdAt: savedRow.created_at,
      },
      { status: 200 }
    );
  } catch (unexpectedError) {
    console.error("[api/ai/advice] unexpected error:", unexpectedError);
    return NextResponse.json(
      { error: "予期しないエラーが発生しました。" },
      { status: 500 }
    );
  }
}