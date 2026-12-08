import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getMeetings } from '@/lib/meetings-db';

export const metadata: Metadata = {
  title: 'Current Sunday Program',
  description:
    'View the sacrament meeting program and agenda for the current Sunday.',
};

export default async function CurrentMeetingPage() {
  await connection();

  const today = new Date();
  const dayOfWeek = today.getDay();
  const sundayDate = new Date(today);
  sundayDate.setDate(today.getDate() - dayOfWeek);

  // Format as 'YYYY-MM-DD'
  const formattedDate = sundayDate.toISOString().split('T')[0];

  const matchingMeetings = await getMeetings(formattedDate);

  if (matchingMeetings.length > 0) {
    redirect(`/meetings/${matchingMeetings[0].id}`);
  }

  // Fallback if no meeting is found for today's Sunday
  redirect('/meetings');
}