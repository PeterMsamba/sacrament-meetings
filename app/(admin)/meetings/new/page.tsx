import type { Metadata } from 'next';
import { createMeeting } from '@/lib/actions';
import MeetingForm from '@/components/MeetingForm';

export const metadata: Metadata = {
  title: 'Create Meeting',
  description:
    'Schedule a new ward sacrament meeting program with presiding leaders, hymns, and speakers.',
};

export default function NewMeetingPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Meeting</h1>
        <p className="text-sm text-gray-600">
          Schedule a new sacrament meeting program.
        </p>
      </div>
      <MeetingForm action={createMeeting} submitLabel="Create Meeting" />
    </div>
  );
}