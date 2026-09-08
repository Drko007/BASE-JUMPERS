import { Calendar, CheckCircle, Clock, X } from 'lucide-react';
import type { BookingStatus } from '../data/types';
import { humanizeStatus } from '@/lib/format';

const STYLES: Record<BookingStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-blue-100 text-blue-700',
  'in-progress': 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  declined: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700',
};

function Icon({ status }: { status: BookingStatus }) {
  const cls = 'h-3.5 w-3.5';
  switch (status) {
    case 'pending':
      return <Clock className={cls} />;
    case 'accepted':
    case 'in-progress':
      return <Calendar className={cls} />;
    case 'completed':
      return <CheckCircle className={cls} />;
    default:
      return <X className={cls} />;
  }
}

export default function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${STYLES[status]}`}
    >
      <Icon status={status} />
      {humanizeStatus(status)}
    </span>
  );
}
