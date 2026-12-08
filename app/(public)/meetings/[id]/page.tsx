import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMeetingById } from '@/lib/meetings-db';
import MeetingDetail from '@/components/MeetingDetail';
import DeleteMeetingButton from '@/components/DeleteMeetingButton';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    return {
      title: 'Meeting Not Found',
      description: 'The requested sacrament meeting program could not be found.',
    };
  }

  return {
    title: `Sacrament Meeting #${numericId}`,
    description: `View the full sacrament meeting agenda, speakers, hymns, and ward business for meeting #${numericId}.`,
  };
}

async function MeetingDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const meeting = await getMeetingById(numericId);
  if (!meeting) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/meetings"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          &larr; Back to Meetings
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/meetings/${meeting.id}/edit`}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50"
          >
            Edit
          </Link>
          <DeleteMeetingButton id={meeting.id} />
        </div>
      </div>

      <MeetingDetail meeting={meeting} />
    </div>
  );
}

export default function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm animate-pulse h-64" />
      }
    >
      <MeetingDetailContent params={params} />
    </Suspense>
  );
}