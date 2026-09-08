import { useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import type { Booking } from '../data/types';
import { useCreateReview } from '../hooks/queries';
import { ApiError } from '../services';
import Modal from './Modal';

interface Props {
  booking: Booking;
  customerId: string;
  onClose: () => void;
}

export default function ReviewDialog({ booking, customerId, onClose }: Props) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const createReview = useCreateReview();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    createReview.mutate(
      {
        bookingId: booking.id,
        professionalId: booking.professionalId,
        customerId,
        rating,
        comment,
      },
      {
        onSuccess: () => {
          toast.success('Thanks for your review');
          onClose();
        },
        onError: (err) => setError(err instanceof ApiError ? err.message : 'Could not save review'),
      }
    );
  };

  return (
    <Modal title="Rate this job" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-gray-600">{booking.serviceType}</p>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => setRating(n)}
              className="p-1"
            >
              <Star
                className={`h-8 w-8 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
              />
            </button>
          ))}
        </div>
        <textarea
          required
          minLength={5}
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How did it go?"
          className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={createReview.isPending}
          className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900 disabled:opacity-60"
        >
          {createReview.isPending ? 'Saving…' : 'Submit review'}
        </button>
      </form>
    </Modal>
  );
}
