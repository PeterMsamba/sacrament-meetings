import { neon } from '@neondatabase/serverless';
import type {
  Hymn,
  MeetingType,
  PaginatedMeetingsResult,
  SacramentMeeting,
  SpeakerItem,
  WardBusinessItem,
} from './types';

export type NewMeetingInput = Omit<SacramentMeeting, 'id'>;
export type UpdateMeetingInput = Partial<Omit<SacramentMeeting, 'id'>>;

interface MeetingRow {
  id: number;
  date: string | Date;
  meeting_type: MeetingType;
  presiding: string;
  conducting: string;
  announcements: string[] | null;
  opening_hymn: Hymn;
  opening_prayer: string;
  ward_business: WardBusinessItem[] | null;
  stake_business: boolean | null;
  sacrament_hymn: Hymn;
  speakers: SpeakerItem[] | null;
  closing_hymn: Hymn;
  closing_prayer: string;
}

function getSql() {
  const databaseUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(databaseUrl);
}

function formatDateOnly(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function mapRowToMeeting(row: MeetingRow): SacramentMeeting {
  return {
    id: row.id,
    date: formatDateOnly(row.date),
    meetingType: row.meeting_type,
    presiding: row.presiding,
    conducting: row.conducting,
    announcements: row.announcements ?? [],
    openingHymn: row.opening_hymn,
    openingPrayer: row.opening_prayer,
    wardBusiness: row.ward_business ?? [],
    stakeBusiness: Boolean(row.stake_business),
    sacramentHymn: row.sacrament_hymn,
    speakers: row.speakers ?? [],
    closingHymn: row.closing_hymn,
    closingPrayer: row.closing_prayer,
  };
}

export interface GetMeetingsOptions {
  date?: string | null;
  query?: string | null;
  page?: number;
  pageSize?: number;
}

export async function getMeetings(
  dateOrOptions?: string | null | GetMeetingsOptions
): Promise<SacramentMeeting[]> {
  const options: GetMeetingsOptions =
    typeof dateOrOptions === 'string' ||
    dateOrOptions === null ||
    dateOrOptions === undefined
      ? { date: dateOrOptions }
      : dateOrOptions;

  const sql = getSql();

  if (options.date) {
    const rows = (await sql`
      SELECT *
      FROM meetings
      WHERE date = ${options.date}
      ORDER BY date DESC, id DESC
    `) as MeetingRow[];
    return rows.map(mapRowToMeeting);
  }

  const trimmedQuery = options.query?.trim() ?? '';
  if (trimmedQuery) {
    const pattern = `%${trimmedQuery}%`;
    const rows = (await sql`
      SELECT *
      FROM meetings
      WHERE
        presiding ILIKE ${pattern}
        OR conducting ILIKE ${pattern}
        OR meeting_type ILIKE ${pattern}
        OR speakers::text ILIKE ${pattern}
      ORDER BY date DESC, id DESC
    `) as MeetingRow[];
    return rows.map(mapRowToMeeting);
  }

  const rows = (await sql`
    SELECT *
    FROM meetings
    ORDER BY date DESC, id DESC
  `) as MeetingRow[];

  return rows.map(mapRowToMeeting);
}

export async function getPaginatedMeetings(options?: {
  query?: string | null;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedMeetingsResult> {
  const sql = getSql();
  const pageSize = options?.pageSize ?? 5;
  const requestedPage =
    options?.page && options.page > 0 ? Math.floor(options.page) : 1;
  const trimmedQuery = options?.query?.trim() ?? '';

  if (trimmedQuery) {
    const pattern = `%${trimmedQuery}%`;
    const countRows = (await sql`
      SELECT COUNT(*)::int AS count
      FROM meetings
      WHERE
        presiding ILIKE ${pattern}
        OR conducting ILIKE ${pattern}
        OR meeting_type ILIKE ${pattern}
        OR speakers::text ILIKE ${pattern}
    `) as { count: number }[];

    const totalCount = countRows[0]?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const currentPage = Math.min(requestedPage, totalPages);
    const offset = (currentPage - 1) * pageSize;

    const rows = (await sql`
      SELECT *
      FROM meetings
      WHERE
        presiding ILIKE ${pattern}
        OR conducting ILIKE ${pattern}
        OR meeting_type ILIKE ${pattern}
        OR speakers::text ILIKE ${pattern}
      ORDER BY date DESC, id DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `) as MeetingRow[];

    return {
      meetings: rows.map(mapRowToMeeting),
      totalCount,
      totalPages,
      currentPage,
    };
  }

  const countRows = (await sql`
    SELECT COUNT(*)::int AS count
    FROM meetings
  `) as { count: number }[];

  const totalCount = countRows[0]?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const offset = (currentPage - 1) * pageSize;

  const rows = (await sql`
    SELECT *
    FROM meetings
    ORDER BY date DESC, id DESC
    LIMIT ${pageSize} OFFSET ${offset}
  `) as MeetingRow[];

  return {
    meetings: rows.map(mapRowToMeeting),
    totalCount,
    totalPages,
    currentPage,
  };
}

export async function getMeetingById(
  id: number
): Promise<SacramentMeeting | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT *
    FROM meetings
    WHERE id = ${id}
    LIMIT 1
  `) as MeetingRow[];

  if (rows.length === 0) {
    return null;
  }

  return mapRowToMeeting(rows[0]);
}

export async function addMeeting(
  meeting: NewMeetingInput
): Promise<SacramentMeeting> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO meetings (
      date,
      meeting_type,
      presiding,
      conducting,
      announcements,
      opening_hymn,
      opening_prayer,
      ward_business,
      stake_business,
      sacrament_hymn,
      speakers,
      closing_hymn,
      closing_prayer
    )
    VALUES (
      ${meeting.date},
      ${meeting.meetingType},
      ${meeting.presiding},
      ${meeting.conducting},
      ${meeting.announcements ?? []},
      ${JSON.stringify(meeting.openingHymn)}::jsonb,
      ${meeting.openingPrayer},
      ${JSON.stringify(meeting.wardBusiness)}::jsonb,
      ${meeting.stakeBusiness},
      ${JSON.stringify(meeting.sacramentHymn)}::jsonb,
      ${JSON.stringify(meeting.speakers)}::jsonb,
      ${JSON.stringify(meeting.closingHymn)}::jsonb,
      ${meeting.closingPrayer}
    )
    RETURNING *
  `) as MeetingRow[];

  return mapRowToMeeting(rows[0]);
}

export async function updateMeeting(
  id: number,
  meeting: UpdateMeetingInput
): Promise<SacramentMeeting | null> {
  const existing = await getMeetingById(id);
  if (!existing) {
    return null;
  }

  const nextDate = meeting.date ?? existing.date;
  const nextMeetingType = meeting.meetingType ?? existing.meetingType;
  const nextPresiding = meeting.presiding ?? existing.presiding;
  const nextConducting = meeting.conducting ?? existing.conducting;
  const nextAnnouncements = meeting.announcements ?? existing.announcements ?? [];
  const nextOpeningHymn = meeting.openingHymn ?? existing.openingHymn;
  const nextOpeningPrayer = meeting.openingPrayer ?? existing.openingPrayer;
  const nextWardBusiness = meeting.wardBusiness ?? existing.wardBusiness;
  const nextStakeBusiness = meeting.stakeBusiness ?? existing.stakeBusiness;
  const nextSacramentHymn = meeting.sacramentHymn ?? existing.sacramentHymn;
  const nextSpeakers = meeting.speakers ?? existing.speakers;
  const nextClosingHymn = meeting.closingHymn ?? existing.closingHymn;
  const nextClosingPrayer = meeting.closingPrayer ?? existing.closingPrayer;

  const sql = getSql();
  const rows = (await sql`
    UPDATE meetings
    SET
      date = ${nextDate},
      meeting_type = ${nextMeetingType},
      presiding = ${nextPresiding},
      conducting = ${nextConducting},
      announcements = ${nextAnnouncements},
      opening_hymn = ${JSON.stringify(nextOpeningHymn)}::jsonb,
      opening_prayer = ${nextOpeningPrayer},
      ward_business = ${JSON.stringify(nextWardBusiness)}::jsonb,
      stake_business = ${nextStakeBusiness},
      sacrament_hymn = ${JSON.stringify(nextSacramentHymn)}::jsonb,
      speakers = ${JSON.stringify(nextSpeakers)}::jsonb,
      closing_hymn = ${JSON.stringify(nextClosingHymn)}::jsonb,
      closing_prayer = ${nextClosingPrayer}
    WHERE id = ${id}
    RETURNING *
  `) as MeetingRow[];

  if (rows.length === 0) {
    return null;
  }

  return mapRowToMeeting(rows[0]);
}

export async function deleteMeeting(id: number): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`
    DELETE FROM meetings
    WHERE id = ${id}
    RETURNING id
  `) as { id: number }[];

  return rows.length > 0;
}