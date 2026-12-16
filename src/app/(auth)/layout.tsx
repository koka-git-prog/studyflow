import { BookOpenCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { APP_NAME } from "@/lib/constants";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <span>{APP_NAME}</span>
          </Link>
          <p className="text-sm text-slate-600">
            締切と学習記録から、AIが今日の作戦を提案
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}