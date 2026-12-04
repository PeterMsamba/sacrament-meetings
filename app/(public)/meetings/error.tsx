'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface MeetingsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function MeetingsError({ error, reset }: MeetingsErrorProps) {
  useEffect(() => {
    console.error('Meetings route error:', error);
  }, [error]);

  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-900 space-y-4"
    >
      <h2 className="text-lg font-semibold">Something went wrong loading meetings</h2>
      <p className="text-sm text-red-800">
        {error.message || 'An unexpected error occurred while communicating with the server.'}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-600"
        >
          Try Again
        </button>
        <Link
          href="/meetings"
          className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-900 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-600"
        >
          Back to Meetings
        </Link>
      </div>
    </div>
  );
}