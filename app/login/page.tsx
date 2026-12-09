import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getBishopricSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Bishopric Sign In",
  description:
    "Sign in to access bishopric tools and manage sacrament meeting schedules.",
};

async function LoginContent() {
  const session = await getBishopricSession();
  if (session) {
    redirect("/meetings");
  }

  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="px-4 py-12">
      <Suspense fallback={<div className="text-center text-sm">Loading...</div>}>
        <LoginContent />
      </Suspense>
    </main>
  );
}