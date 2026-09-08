import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import type { Booking } from '../data/types';
import { useCreateReport } from '../hooks/queries';
import { ApiError } from '../services';
import Modal from './Modal';

const REASONS = [
  'No-show',
  'Poor quality work',
  'Overcharged',
  'Unprofessional behaviour',
  'Other',
];

interface Props {
  booking: Booking;
  reporterId: string;
  onClose: () => void;
}

export default function ReportDialog({ booking, reporterId, onClose }: Props) {
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const createReport = useCreateReport();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    createReport.mutate(
      {
        reporterId,
        bookingId: booking.id,
        professionalId: booking.professionalId,
        reason,
        details,
      },
      {
        onSuccess: () => {
          toast.success('Report submitted. Our team will follow up.');
          onClose();
        },
        onError: (err) => setError(err instanceof ApiError ? err.message : 'Could not submit'),
      }
    );
  };

  return (
    <Modal title="Report a problem" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="reason" className="mb-1 block text-sm text-gray-700">
            What happened?
          </label>
          <select
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <textarea
          required
          minLength={10}
          rows={4}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Tell us the details so we can help"
          className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={createReport.isPending}
          className="w-full rounded-lg bg-red-600 px-6 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {createReport.isPending ? 'Submitting…' : 'Submit report'}
        </button>
      </form>
    </Modal>
  );
}
