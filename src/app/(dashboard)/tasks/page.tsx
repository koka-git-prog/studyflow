import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TaskList } from "@/components/tasks/task-list";
import { APP_NAME } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: `タスク管理 | ${APP_NAME}`,
};

/**
 * タスク管理画面（/tasks）
 */
export default async function TasksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[tasks/page] failed to fetch tasks:", error.message);
  }

  return <TaskList initialTasks={tasks ?? []} />;
}