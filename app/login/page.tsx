import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getBishopricSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Bishopric Sign In",
  description:
    "Sign in to access bishopric tools and manage sacrament meeting schedules.",
};

export default async function LoginPage() {
  const session = await getBishopricSession();
  if (session) {
    redirect("meetings");
  }

  return (
    <main className="px-4 py-12">
      <LoginForm />
    </main>
  );
}