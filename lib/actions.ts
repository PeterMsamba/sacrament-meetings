'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  addMeeting,
  deleteMeeting as deleteMeetingFromDb,
  updateMeeting as updateMeetingInDb,
} from './meetings-db';
import type {
  Hymn,
  MeetingType,
  SpeakerItem,
  WardBusinessItem,
} from './types';

export interface MeetingFormState {
  message?: string;
  errors?: {
    date?: string[];
    meetingType?: string[];
    presiding?: string[];
    conducting?: string[];
    openingHymn?: string[];
    openingPrayer?: string[];
    sacramentHymn?: string[];
    closingHymn?: string[];
    closingPrayer?: string[];
    announcements?: string[];
    speakers?: string[];
    wardBusiness?: string[];
  };
}

const MeetingFormSchema = z.object({
  date: z
    .string()
    .trim()
    .min(1, 'Meeting date is required.')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.'),
  meetingType: z.enum(
    ['testimony', 'regular', 'stake', 'general', 'special'],
    { message: 'Please select a valid meeting type.' }
  ),
  presiding: z
    .string()
    .trim()
    .min(2, 'Presiding leader is required (at least 2 characters).'),
  conducting: z
    .string()
    .trim()
    .min(2, 'Conducting leader is required (at least 2 characters).'),
  openingHymn: z.string().trim().min(1, 'Opening hymn is required.'),
  openingPrayer: z.string().trim().min(2, 'Opening prayer is required.'),
  sacramentHymn: z.string().trim().min(1, 'Sacrament hymn is required.'),
  closingHymn: z.string().trim().min(1, 'Closing hymn is required.'),
  closingPrayer: z.string().trim().min(2, 'Closing prayer is required.'),
  announcements: z.string().optional(),
  speakers: z.string().optional(),
  wardBusiness: z.string().optional(),
  stakeBusiness: z.string().optional(),
});

function parseHymnInput(raw: string, fallbackTitle: string): Hymn {
  const match = raw.match(/^(\d+)\s*[-–:]\s*(.+)$/);
  if (match) {
    return {
      number: Number(match[1]),
      title: match[2].trim(),
    };
  }
  const numericOnly = Number(raw);
  if (Number.isInteger(numericOnly) && numericOnly > 0) {
    return {
      number: numericOnly,
      title: fallbackTitle,
    };
  }
  return {
    number: 0,
    title: raw.trim(),
  };
}

function parseLinesToAnnouncements(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseLinesToSpeakers(raw?: string): SpeakerItem[] {
  if (!raw) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, topicPart, typePart] = line.split('|');
      const normalizedType = typePart?.trim().toLowerCase();
      const speakerType: SpeakerItem['type'] =
        normalizedType === 'musical-number' || normalizedType === 'musical'
          ? 'musical-number'
          : 'speaker';

      return {
        name: (namePart ?? line).trim(),
        topic: (topicPart ?? '').trim(),
        type: speakerType,
      };
    });
}

function parseLinesToWardBusiness(raw?: string): WardBusinessItem[] {
  if (!raw) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((description) => ({ description }));
}

function extractFormFields(formData: FormData) {
  return {
    date: String(formData.get('date') ?? ''),
    meetingType: String(formData.get('meetingType') ?? ''),
    presiding: String(formData.get('presiding') ?? ''),
    conducting: String(formData.get('conducting') ?? ''),
    openingHymn: String(formData.get('openingHymn') ?? ''),
    openingPrayer: String(formData.get('openingPrayer') ?? ''),
    sacramentHymn: String(formData.get('sacramentHymn') ?? ''),
    closingHymn: String(formData.get('closingHymn') ?? ''),
    closingPrayer: String(formData.get('closingPrayer') ?? ''),
    announcements: String(formData.get('announcements') ?? ''),
    speakers: String(formData.get('speakers') ?? ''),
    wardBusiness: String(formData.get('wardBusiness') ?? ''),
    stakeBusiness: String(formData.get('stakeBusiness') ?? ''),
  };
}

export async function createMeeting(
  _prevState: MeetingFormState,
  formData: FormData
): Promise<MeetingFormState> {
  const parsed = MeetingFormSchema.safeParse(extractFormFields(formData));

  if (!parsed.success) {
    return {
      message: 'Please fix the validation errors below.',
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    await addMeeting({
      date: data.date,
      meetingType: data.meetingType as MeetingType,
      presiding: data.presiding,
      conducting: data.conducting,
      announcements: parseLinesToAnnouncements(data.announcements),
      openingHymn: parseHymnInput(data.openingHymn, 'Opening Hymn'),
      openingPrayer: data.openingPrayer,
      wardBusiness: parseLinesToWardBusiness(data.wardBusiness),
      stakeBusiness: data.stakeBusiness === 'on' || data.stakeBusiness === 'true',
      sacramentHymn: parseHymnInput(data.sacramentHymn, 'Sacrament Hymn'),
      speakers: parseLinesToSpeakers(data.speakers),
      closingHymn: parseHymnInput(data.closingHymn, 'Closing Hymn'),
      closingPrayer: data.closingPrayer,
    });
  } catch (err) {
    console.error('Failed to create meeting:', err);
    throw new Error('Could not create the meeting due to a database error.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function updateMeeting(
  id: number,
  _prevState: MeetingFormState,
  formData: FormData
): Promise<MeetingFormState> {
  if (!Number.isInteger(id) || id <= 0) {
    return {
      message: 'Invalid meeting ID.',
    };
  }

  const parsed = MeetingFormSchema.safeParse(extractFormFields(formData));

  if (!parsed.success) {
    return {
      message: 'Please fix the validation errors below.',
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    const updated = await updateMeetingInDb(id, {
      date: data.date,
      meetingType: data.meetingType as MeetingType,
      presiding: data.presiding,
      conducting: data.conducting,
      announcements: parseLinesToAnnouncements(data.announcements),
      openingHymn: parseHymnInput(data.openingHymn, 'Opening Hymn'),
      openingPrayer: data.openingPrayer,
      wardBusiness: parseLinesToWardBusiness(data.wardBusiness),
      stakeBusiness: data.stakeBusiness === 'on' || data.stakeBusiness === 'true',
      sacramentHymn: parseHymnInput(data.sacramentHymn, 'Sacrament Hymn'),
      speakers: parseLinesToSpeakers(data.speakers),
      closingHymn: parseHymnInput(data.closingHymn, 'Closing Hymn'),
      closingPrayer: data.closingPrayer,
    });

    if (!updated) {
      return {
        message: 'Meeting not found.',
      };
    }
  } catch (err) {
    console.error(`Failed to update meeting ${id}:`, err);
    throw new Error('Could not update the meeting due to a database error.');
  }

  revalidatePath('/meetings');
  revalidatePath(`/meetings/${id}`);
  redirect('/meetings');
}

export async function deleteMeeting(id: number): Promise<void> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid meeting ID.');
  }

  try {
    await deleteMeetingFromDb(id);
  } catch (err) {
    console.error(`Failed to delete meeting ${id}:`, err);
    throw new Error('Could not delete the meeting due to a database error.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}