import { Star } from 'lucide-react';
import type { Review } from '../data/types';
import { formatRelative } from '@/lib/format';

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <img
          src={review.customerAvatar}
          alt=""
          className="h-12 w-12 rounded-full object-cover"
          loading="lazy"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">{review.customerName}</h4>
              <p className="text-sm text-gray-500">{formatRelative(review.date)}</p>
            </div>
            <div className="flex items-center gap-1 rounded bg-amber-50 px-2 py-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold">{review.rating}</span>
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">{review.comment}</p>
          <p className="mt-2 text-xs text-gray-500">Service: {review.serviceType}</p>
        </div>
      </div>
    </div>
  );
}
