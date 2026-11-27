import { neon } from '@neondatabase/serverless';
import type {
  Hymn,
  MeetingType,
  PaginatedMeetingsResult,
  SacramentMeeting,
  SpeakerItem,
  WardBusinessItem,
} from './types';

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
  const databaseUrl = process.env.DATABASE_URL;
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

// Week 04 database mutation stubs
export async function addMeeting(
  meeting: Omit<SacramentMeeting, 'id'>
): Promise<SacramentMeeting> {
  void meeting;
  throw new Error('addMeeting is not implemented yet (Week 04)');
}

export async function updateMeeting(
  id: number,
  meeting: Partial<Omit<SacramentMeeting, 'id'>>
): Promise<SacramentMeeting | null> {
  void id;
  void meeting;
  throw new Error('updateMeeting is not implemented yet (Week 04)');
}

export async function deleteMeeting(id: number): Promise<boolean> {
  void id;
  throw new Error('deleteMeeting is not implemented yet (Week 04)');
}