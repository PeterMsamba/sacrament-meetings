import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { updateMeeting } from '@/lib/actions';
import { getMeetingById } from '@/lib/meetings-db';
import MeetingForm from '@/components/MeetingForm';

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
      description: 'The requested sacrament meeting record could not be found.',
    };
  }

  return {
    title: `Edit Meeting #${numericId}`,
    description: `Update speakers, hymns, prayers, and ward business for sacrament meeting #${numericId}.`,
  };
}

async function EditMeetingContent({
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

  const boundUpdateAction = updateMeeting.bind(null, numericId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Edit Meeting #{numericId}
        </h1>
        <p className="text-sm text-gray-600">
          Update the program details for {meeting.date}.
        </p>
      </div>
      <MeetingForm
        action={boundUpdateAction}
        initialMeeting={meeting}
        submitLabel="Save Changes"
      />
    </div>
  );
}

export default function EditMeetingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm animate-pulse h-48" />
      }
    >
      <EditMeetingContent params={params} />
    </Suspense>
  );
}