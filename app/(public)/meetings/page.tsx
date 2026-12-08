import type { Metadata } from 'next';
import { Suspense } from 'react';
import MeetingCard from '@/components/MeetingCard';
import MeetingSearch from '@/components/MeetingSearch';
import Pagination from '@/components/Pagination';
import { getPaginatedMeetings } from '@/lib/meetings-db';

export const metadata: Metadata = {
  title: 'Meeting Schedule',
  description:
    'Browse, search, and review upcoming and past ward sacrament meeting schedules and programs.',
};

interface MeetingsPageProps {
  searchParams: Promise<{
    query?: string;
    page?: string;
  }>;
}

export default async function MeetingsPage({ searchParams }: MeetingsPageProps) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.query ?? '';
  const parsedPage = Number(resolvedParams.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const { meetings, totalCount, totalPages, currentPage } =
    await getPaginatedMeetings({
      query,
      page,
      pageSize: 5,
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Suspense
          fallback={
            <div className="h-10 w-full sm:max-w-md rounded-md bg-gray-100 animate-pulse" />
          }
        >
          <MeetingSearch />
        </Suspense>

        {query.trim() && (
          <p className="text-sm text-gray-600">
            Showing results for <span className="font-semibold text-gray-900">&ldquo;{query.trim()}&rdquo;</span>
          </p>
        )}
      </div>

      {meetings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="text-base font-medium text-gray-900">No meetings found</p>
          <p className="mt-1 text-sm text-gray-500">
            Try clearing or changing your search term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}

      <Suspense fallback={null}>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
        />
      </Suspense>
    </div>
  );
}