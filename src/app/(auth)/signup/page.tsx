import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `新規登録 | ${APP_NAME}`,
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}