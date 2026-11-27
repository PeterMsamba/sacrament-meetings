import { NextResponse } from 'next/server';
import { getMeetingById } from '@/lib/meetings-db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json(
      { error: 'Invalid meeting ID format. Must be a positive integer.' },
      { status: 400 }
    );
  }

  try {
    const meeting = await getMeetingById(numericId);

    if (!meeting) {
      return NextResponse.json(
        { error: `Meeting with ID ${numericId} not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(meeting);
  } catch (err) {
    console.error('Error fetching meeting by ID:', err);
    return NextResponse.json(
      { error: 'Failed to fetch meeting' },
      { status: 500 }
    );
  }
}