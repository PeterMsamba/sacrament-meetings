import { Suspense } from "react";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";
import { getBishopricSession } from "@/lib/auth";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await getBishopricSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div>
      <div className="border-b border-gray-200 bg-gray-50 px-4 py-2">
        <div className="mx-auto flex max-w-5xl items-center justify-between text-sm">
          <span className="text-gray-700">
            Signed in as <strong>{session.username}</strong>
          </span>
          <SignOutButton />
        </div>
      </div>
      {children}
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Checking access...</div>}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}