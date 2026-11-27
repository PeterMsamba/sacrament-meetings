import Link from 'next/link';

export default function PublicMeetingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Ward Meetings
          </h2>
          <p className="text-sm text-gray-500">
            View upcoming agendas and sacrament meeting programs.
          </p>
        </div>
        <nav aria-label="Meetings navigation" className="flex items-center gap-4 text-sm">
          <Link href="/meetings" className="text-blue-700 hover:underline font-medium">
            All Meetings
          </Link>
          <Link href="/meetings/current" className="text-blue-700 hover:underline font-medium">
            This Sunday
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}