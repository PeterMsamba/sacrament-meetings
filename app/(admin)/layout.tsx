import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-amber-900">
            Leader Administration Area
          </p>
          <p className="text-xs text-amber-800">
            Authentication will be scaffolded in Week 05.
          </p>
        </div>
        <Link href="/meetings" className="text-xs font-medium text-amber-900 underline">
          Back to Public Meetings
        </Link>
      </div>
      {children}
    </div>
  );
}