import Link from 'next/link';

export default function EditMeetingNotFound() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm space-y-3">
      <h1 className="text-xl font-bold text-gray-900">Meeting not found</h1>
      <p className="text-sm text-gray-600">
        We could not find a sacrament meeting with that ID to edit. It may have been removed or never existed.
      </p>
      <div>
        <Link
          href="/meetings"
          className="inline-block rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          Back to Meetings
        </Link>
      </div>
    </div>
  );
}