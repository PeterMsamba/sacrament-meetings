'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import type { MeetingFormState } from '@/lib/actions';
import type { SacramentMeeting } from '@/lib/types';

interface MeetingFormProps {
  action: (
    prevState: MeetingFormState,
    formData: FormData
  ) => Promise<MeetingFormState>;
  initialMeeting?: SacramentMeeting;
  submitLabel: string;
}

const initialState: MeetingFormState = {};

function formatHymn(hymn?: { number: number; title: string }): string {
  if (!hymn || !hymn.title) return '';
  return hymn.number > 0 ? `${hymn.number} - ${hymn.title}` : hymn.title;
}

function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors || errors.length === 0) {
    return <div id={id} aria-live="polite" className="sr-only" />;
  }

  return (
    <p
      id={id}
      aria-live="polite"
      className="mt-1 text-sm font-medium text-red-700"
    >
      {errors[0]}
    </p>
  );
}

export default function MeetingForm({
  action,
  initialMeeting,
  submitLabel,
}: MeetingFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  const defaultSpeakers =
    initialMeeting?.speakers
      .map((s) =>
        s.topic ? `${s.name} | ${s.topic} | ${s.type}` : `${s.name} | | ${s.type}`
      )
      .join('\n') ?? '';

  const defaultWardBusiness =
    initialMeeting?.wardBusiness.map((b) => b.description).join('\n') ?? '';

  const defaultAnnouncements = initialMeeting?.announcements?.join('\n') ?? '';

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
    >
      {state.message && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
        >
          {state.message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="date"
            className="block text-sm font-medium text-gray-900"
          >
            Meeting Date (YYYY-MM-DD)
          </label>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={initialMeeting?.date ?? ''}
            aria-describedby="date-error"
            aria-invalid={Boolean(state.errors?.date?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="date-error" errors={state.errors?.date} />
        </div>

        <div>
          <label
            htmlFor="meetingType"
            className="block text-sm font-medium text-gray-900"
          >
            Meeting Type
          </label>
          <select
            id="meetingType"
            name="meetingType"
            defaultValue={initialMeeting?.meetingType ?? 'regular'}
            aria-describedby="meetingType-error"
            aria-invalid={Boolean(state.errors?.meetingType?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="regular">Regular Sacrament</option>
            <option value="testimony">Fast &amp; Testimony</option>
            <option value="stake">Stake Conference</option>
            <option value="general">General Conference</option>
            <option value="special">Special</option>
          </select>
          <FieldError id="meetingType-error" errors={state.errors?.meetingType} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="presiding"
            className="block text-sm font-medium text-gray-900"
          >
            Presiding
          </label>
          <input
            id="presiding"
            name="presiding"
            type="text"
            defaultValue={initialMeeting?.presiding ?? ''}
            aria-describedby="presiding-error"
            aria-invalid={Boolean(state.errors?.presiding?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="presiding-error" errors={state.errors?.presiding} />
        </div>

        <div>
          <label
            htmlFor="conducting"
            className="block text-sm font-medium text-gray-900"
          >
            Conducting
          </label>
          <input
            id="conducting"
            name="conducting"
            type="text"
            defaultValue={initialMeeting?.conducting ?? ''}
            aria-describedby="conducting-error"
            aria-invalid={Boolean(state.errors?.conducting?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="conducting-error" errors={state.errors?.conducting} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="openingHymn"
            className="block text-sm font-medium text-gray-900"
          >
            Opening Hymn (e.g., 2 - The Spirit of God)
          </label>
          <input
            id="openingHymn"
            name="openingHymn"
            type="text"
            defaultValue={formatHymn(initialMeeting?.openingHymn)}
            aria-describedby="openingHymn-error"
            aria-invalid={Boolean(state.errors?.openingHymn?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="openingHymn-error" errors={state.errors?.openingHymn} />
        </div>

        <div>
          <label
            htmlFor="openingPrayer"
            className="block text-sm font-medium text-gray-900"
          >
            Opening Prayer
          </label>
          <input
            id="openingPrayer"
            name="openingPrayer"
            type="text"
            defaultValue={initialMeeting?.openingPrayer ?? ''}
            aria-describedby="openingPrayer-error"
            aria-invalid={Boolean(state.errors?.openingPrayer?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="openingPrayer-error" errors={state.errors?.openingPrayer} />
        </div>
      </div>

      <div>
        <label
          htmlFor="sacramentHymn"
          className="block text-sm font-medium text-gray-900"
        >
          Sacrament Hymn (e.g., 169 - As Now We Take the Sacrament)
        </label>
        <input
          id="sacramentHymn"
          name="sacramentHymn"
          type="text"
          defaultValue={formatHymn(initialMeeting?.sacramentHymn)}
          aria-describedby="sacramentHymn-error"
          aria-invalid={Boolean(state.errors?.sacramentHymn?.length)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <FieldError id="sacramentHymn-error" errors={state.errors?.sacramentHymn} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="closingHymn"
            className="block text-sm font-medium text-gray-900"
          >
            Closing Hymn
          </label>
          <input
            id="closingHymn"
            name="closingHymn"
            type="text"
            defaultValue={formatHymn(initialMeeting?.closingHymn)}
            aria-describedby="closingHymn-error"
            aria-invalid={Boolean(state.errors?.closingHymn?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="closingHymn-error" errors={state.errors?.closingHymn} />
        </div>

        <div>
          <label
            htmlFor="closingPrayer"
            className="block text-sm font-medium text-gray-900"
          >
            Closing Prayer
          </label>
          <input
            id="closingPrayer"
            name="closingPrayer"
            type="text"
            defaultValue={initialMeeting?.closingPrayer ?? ''}
            aria-describedby="closingPrayer-error"
            aria-invalid={Boolean(state.errors?.closingPrayer?.length)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <FieldError id="closingPrayer-error" errors={state.errors?.closingPrayer} />
        </div>
      </div>

      <div>
        <label
          htmlFor="speakers"
          className="block text-sm font-medium text-gray-900"
        >
          Speakers &amp; Musical Numbers (one per line: Name | Topic | speaker or musical-number)
        </label>
        <textarea
          id="speakers"
          name="speakers"
          rows={4}
          defaultValue={defaultSpeakers}
          aria-describedby="speakers-error"
          aria-invalid={Boolean(state.errors?.speakers?.length)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <FieldError id="speakers-error" errors={state.errors?.speakers} />
      </div>

      <div>
        <label
          htmlFor="wardBusiness"
          className="block text-sm font-medium text-gray-900"
        >
          Ward Business (one item per line)
        </label>
        <textarea
          id="wardBusiness"
          name="wardBusiness"
          rows={3}
          defaultValue={defaultWardBusiness}
          aria-describedby="wardBusiness-error"
          aria-invalid={Boolean(state.errors?.wardBusiness?.length)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <FieldError id="wardBusiness-error" errors={state.errors?.wardBusiness} />
      </div>

      <div>
        <label
          htmlFor="announcements"
          className="block text-sm font-medium text-gray-900"
        >
          Announcements (one per line)
        </label>
        <textarea
          id="announcements"
          name="announcements"
          rows={3}
          defaultValue={defaultAnnouncements}
          aria-describedby="announcements-error"
          aria-invalid={Boolean(state.errors?.announcements?.length)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <FieldError id="announcements-error" errors={state.errors?.announcements} />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="stakeBusiness"
          name="stakeBusiness"
          type="checkbox"
          defaultChecked={initialMeeting?.stakeBusiness ?? false}
          className="h-4 w-4 rounded border-gray-300 text-blue-700 focus:ring-2 focus:ring-blue-600"
        />
        <label htmlFor="stakeBusiness" className="text-sm font-medium text-gray-900">
          Stake business to be presented
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {isPending ? 'Saving...' : submitLabel}
        </button>
        <Link
          href="/meetings"
          className="rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}