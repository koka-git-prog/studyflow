"use client";

import { ChevronDown, ChevronUp, Clock, History } from "lucide-react";
import { useState } from "react";

import { AdviceCard } from "@/components/advice/advice-card";
import { Badge } from "@/components/ui/badge";
import { formatDurationMinutes, formatJstDateTime } from "@/lib/date";
import type { AiAdviceRecord } from "@/types/database";

interface AdviceHistoryProps {
  records: AiAdviceRecord[];
}

/**
 * 過去のAI学習アドバイス履歴（クリック開閉式アコーディオン一覧）
 */
export function AdviceHistory({ records }: AdviceHistoryProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (records.length === 0) {
    return null;
  }

  function handleToggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <section className="space-y-3.5">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-slate-500" />
        <h2 className="text-lg font-bold text-slate-900">
          過去のアドバイス履歴（{records.length}件）
        </h2>
      </div>

      <div className="space-y-3">
        {records.map((record) => {
          const isOpen = openId === record.id;

          return (
            <div
              key={record.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleToggle(record.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50 sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-700">
                      {formatJstDateTime(record.createdAt)}
                    </span>
                    <Badge
                      variant="secondary"
                      className="bg-slate-100 text-xs font-medium text-slate-600"
                    >
                      <Clock className="mr-1 h-3.5 w-3.5" />
                      {record.availableMinutes !== null
                        ? formatDurationMinutes(record.availableMinutes)
                        : "時間指定なし"}
                    </Badge>
                    <span className="text-xs font-medium text-slate-500 sm:text-sm">
                      提案 {record.advice.todayPlan.length}件
                    </span>
                  </div>
                  <p className="truncate text-sm font-medium text-slate-900 sm:text-base">
                    {record.advice.summary}
                  </p>
                </div>

                <div className="shrink-0 text-slate-400">
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </div>
              </button>

              {isOpen ? (
                <div className="border-t border-slate-100 bg-slate-50/50 p-3.5 sm:p-5">
                  <AdviceCard record={record} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}