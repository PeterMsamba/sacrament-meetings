import { deleteMeeting } from '@/lib/actions';

export default function DeleteMeetingButton({ id }: { id: number }) {
  const deleteWithId = deleteMeeting.bind(null, id);

  return (
    <form action={deleteWithId}>
      <button
        type="submit"
        aria-label={`Delete meeting ${id}`}
        className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600"
      >
        Delete
      </button>
    </form>
  );
}