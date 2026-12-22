import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { LogList } from "@/components/logs/log-list";
import { APP_NAME } from "@/lib/constants";
import { formatDurationMinutes, getJstDateString } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";
import type { StudyLogWithTask } from "@/types/database";

export const metadata: Metadata = {
  title: `すべての学習履歴 | ${APP_NAME}`,
};

/**
 * すべての学習履歴一覧画面（/logs/history）
 */
export default async function LogsHistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const todayJst = getJstDateString();

  const { data, error } = await supabase
    .from("study_logs")
    .select("*, tasks(id, title)")
    .eq("user_id", user.id)
    .order("studied_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error("[logs/history/page] failed to fetch study_logs:", error.message);
  }

  const logs = (data ?? []) as StudyLogWithTask[];
  const totalAllMinutes = logs.reduce(
    (sum, log) => sum + log.duration_minutes,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/logs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            学習記録に戻る
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            すべての学習履歴
          </h1>
          <p className="text-sm text-slate-600">
            これまでの累計学習時間: {formatDurationMinutes(totalAllMinutes)}（全
            {logs.length}件）
          </p>
        </div>
      </div>

      <LogList
        logs={logs}
        todayDateStr={todayJst}
        title="学習履歴一覧"
      />
    </div>
  );
}