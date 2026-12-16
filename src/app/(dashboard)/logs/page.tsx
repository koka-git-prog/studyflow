import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LogList } from "@/components/logs/log-list";
import { QuickLogForm } from "@/components/logs/quick-log-form";
import { APP_NAME } from "@/lib/constants";
import { getJstDateString } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";
import type { StudyLogWithTask } from "@/types/database";

export const metadata: Metadata = {
  title: `学習記録 | ${APP_NAME}`,
};

/**
 * 学習記録画面（/logs）
 */
export default async function LogsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const todayJst = getJstDateString();

  // 直近の学習履歴（関連タスクタイトルを結合）と、紐づけ候補の未完了タスクを並列取得
  const [logsResult, tasksResult] = await Promise.all([
    supabase
      .from("study_logs")
      .select("*, tasks(id, title)")
      .eq("user_id", user.id)
      .order("studied_on", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("tasks")
      .select("id, title, subject")
      .eq("user_id", user.id)
      .neq("status", "done")
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),
  ]);

  if (logsResult.error) {
    console.error("[logs/page] failed to fetch study_logs:", logsResult.error.message);
  }

  if (tasksResult.error) {
    console.error("[logs/page] failed to fetch tasks:", tasksResult.error.message);
  }

  const logs = (logsResult.data ?? []) as StudyLogWithTask[];
  const incompleteTasks = tasksResult.data ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">学習記録</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          日々の勉強時間と振り返りを記録して、学習の積み上げを可視化します。
        </p>
      </div>

      <QuickLogForm
        incompleteTasks={incompleteTasks}
        defaultStudiedOn={todayJst}
      />

      <LogList logs={logs} todayDateStr={todayJst} />
    </div>
  );
}