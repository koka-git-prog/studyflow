import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdviceGenerator } from "@/components/advice/advice-generator";
import { parseAdviceContent } from "@/lib/ai/schema";
import { AI_DAILY_LIMIT, APP_NAME } from "@/lib/constants";
import { getJstStartOfDayUtcIso } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";
import type { AiAdviceRecord } from "@/types/database";

export const metadata: Metadata = {
  title: `AIコーチ | ${APP_NAME}`,
};

/**
 * AI学習アドバイス画面（/advice）
 */
export default async function AdvicePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const todayStartUtcIso = getJstStartOfDayUtcIso();

  // 直近10件のアドバイス履歴・本日の利用回数・未完了タスク件数を並列取得
  const [historyResult, todayCountResult, incompleteTasksCountResult] =
    await Promise.all([
      supabase
        .from("ai_advices")
        .select(
          "id, user_id, available_minutes, advice_json, model_name, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("ai_advices")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("created_at", todayStartUtcIso),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .neq("status", "done"),
    ]);

  if (historyResult.error) {
    console.error(
      "[advice/page] failed to fetch ai_advices:",
      historyResult.error.message
    );
  }

  const parsedRecords: AiAdviceRecord[] = [];
  for (const row of historyResult.data ?? []) {
    const parsedAdvice = parseAdviceContent(row.advice_json);
    if (!parsedAdvice) {
      continue;
    }

    parsedRecords.push({
      id: row.id,
      userId: row.user_id,
      availableMinutes: row.available_minutes,
      advice: parsedAdvice,
      modelName: row.model_name,
      createdAt: row.created_at,
    });
  }

  const usedToday = todayCountResult.count ?? 0;
  const remainingCount = Math.max(0, AI_DAILY_LIMIT - usedToday);
  const incompleteTaskCount = incompleteTasksCountResult.count ?? 0;

  return (
    <AdviceGenerator
      userId={user.id}
      initialRecords={parsedRecords}
      initialRemainingCount={remainingCount}
      incompleteTaskCount={incompleteTaskCount}
    />
  );
}