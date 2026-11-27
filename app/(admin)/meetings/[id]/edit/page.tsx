import { Suspense } from 'react';

async function EditMeetingContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-gray-900">
        Edit Meeting #{id} — Coming in Week 04
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        The meeting edit form and database update action will be added in Week 04.
      </p>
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
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm animate-pulse h-28" />
      }
    >
      <EditMeetingContent params={params} />
    </Suspense>
  );
}