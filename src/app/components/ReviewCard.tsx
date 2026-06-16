import { Star } from 'lucide-react';
import { Review } from '../data/types';

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-start gap-3">
        <img
          src={review.customerAvatar}
          alt={review.customerName}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">{review.customerName}</h4>
              <p className="text-sm text-gray-500">{formatDate(review.date)}</p>
            </div>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-sm">{review.rating}</span>
            </div>
          </div>
          <p className="text-gray-700 mt-2 text-sm leading-relaxed">{review.comment}</p>
          <p className="text-xs text-gray-500 mt-2">Service: {review.serviceType}</p>
        </div>
      </div>
    </div>
  );
}
