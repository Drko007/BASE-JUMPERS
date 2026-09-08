import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Calendar, CheckCircle, Flag, Heart, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '../components/EmptyState';
import PageLoader from '../components/layout/PageLoader';
import StatusBadge from '../components/StatusBadge';
import ReviewDialog from '../components/ReviewDialog';
import ReportDialog from '../components/ReportDialog';
import { useAuth } from '../auth/AuthContext';
import {
  useCustomerBookings,
  useProfessionals,
  useSavedProfessionals,
  useSetBookingStatus,
  useToggleSaved,
} from '../hooks/queries';
import { ACTIVE_BOOKING_STATUSES, type Booking, type Professional } from '../data/types';
import { formatDateTime, formatKES } from '@/lib/format';

type Tab = 'active' | 'past' | 'saved';

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('active');
  const [reviewFor, setReviewFor] = useState<Booking | null>(null);
  const [reportFor, setReportFor] = useState<Booking | null>(null);

  const { data: bookings = [], isLoading } = useCustomerBookings(user?.id);
  const { data: saved = [] } = useSavedProfessionals(user?.id);
  // Bookings only carry professionalId; pull the directory once and join client-side.
  const { data: pros = [] } = useProfessionals({ includeUnverified: true });
  const setStatus = useSetBookingStatus();
  const toggleSaved = useToggleSaved();

  const proById = new Map(pros.map((p) => [p.id, p]));
  const active = bookings.filter((b) => ACTIVE_BOOKING_STATUSES.includes(b.status));
  const past = bookings.filter((b) => !ACTIVE_BOOKING_STATUSES.includes(b.status));

  const cancel = (booking: Booking) => {
    if (!window.confirm('Cancel this request?')) return;
    setStatus.mutate(
      { id: booking.id, status: 'cancelled' },
      { onSuccess: () => toast.success('Request cancelled') }
    );
  };

  const BookingCard = ({ booking }: { booking: Booking }) => {
    const pro = proById.get(booking.professionalId);
    return (
      <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex gap-4">
          {pro && (
            <Link to={`/professional/${pro.id}`} className="flex-shrink-0">
              <img src={pro.avatar} alt="" className="h-16 w-16 rounded-xl object-cover" />
            </Link>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-gray-900">
                  {pro ? (
                    <Link to={`/professional/${pro.id}`} className="hover:text-primary">
                      {pro.name}
                    </Link>
                  ) : (
                    'Professional'
                  )}
                </h3>
                <p className="text-sm text-gray-600">{booking.serviceType}</p>
              </div>
              <StatusBadge status={booking.status} />
            </div>

            <p className="mt-2 line-clamp-2 text-sm text-gray-700">{booking.description}</p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-gray-500">
                {booking.scheduledDate
                  ? `Scheduled ${formatDateTime(booking.scheduledDate)}`
                  : `Requested ${formatDateTime(booking.createdAt)}`}
              </span>
              {booking.price !== undefined && (
                <span className="font-semibold text-gray-900">{formatKES(booking.price)}</span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {booking.status === 'pending' && (
                <button
                  onClick={() => cancel(booking)}
                  disabled={setStatus.isPending}
                  className="flex items-center gap-1 text-sm text-red-600 hover:underline"
                >
                  <X className="h-4 w-4" /> Cancel request
                </button>
              )}
              {booking.status === 'completed' && !booking.reviewed && (
                <button
                  onClick={() => setReviewFor(booking)}
                  className="flex items-center gap-1 text-sm font-medium text-secondary hover:underline"
                >
                  <Star className="h-4 w-4" /> Leave a review
                </button>
              )}
              {booking.status !== 'pending' && booking.status !== 'cancelled' && (
                <button
                  onClick={() => setReportFor(booking)}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:underline"
                >
                  <Flag className="h-4 w-4" /> Report a problem
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  };

  const SavedCard = ({ pro }: { pro: Professional }) => (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex gap-4">
        <Link to={`/professional/${pro.id}`}>
          <img src={pro.avatar} alt="" className="h-16 w-16 rounded-xl object-cover" />
        </Link>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">
                <Link to={`/professional/${pro.id}`} className="hover:text-primary">
                  {pro.name}
                </Link>
              </h3>
              <p className="text-sm text-gray-600">{pro.skill}</p>
              <div className="mt-1 flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold">{pro.rating}</span>
                <span className="text-gray-500">({pro.reviewCount})</span>
              </div>
            </div>
            <button
              onClick={() =>
                toggleSaved.mutate(
                  { userId: user!.id, professionalId: pro.id },
                  { onSuccess: () => toast.success('Removed from saved') }
                )
              }
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
              aria-label={`Remove ${pro.name} from saved`}
            >
              <Heart className="h-5 w-5 fill-red-500" />
            </button>
          </div>
          <button
            onClick={() => navigate(`/booking/${pro.id}`)}
            className="mt-3 w-full rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
          >
            Book now
          </button>
        </div>
      </div>
    </article>
  );

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'active', label: 'Active', count: active.length },
    { key: 'past', label: 'Past', count: past.length },
    { key: 'saved', label: 'Saved', count: saved.length },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 rounded-xl bg-gradient-to-r from-primary to-blue-900 p-6 text-white">
        <h1 className="mb-1 text-2xl font-bold">Welcome back, {user?.name.split(' ')[0]}</h1>
        <p className="text-blue-100">Manage your bookings and saved professionals</p>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap rounded-lg px-6 py-3 font-medium transition-colors ${
              tab === t.key
                ? 'bg-primary text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="space-y-4">
          {tab === 'active' &&
            (active.length ? (
              active.map((b) => <BookingCard key={b.id} booking={b} />)
            ) : (
              <EmptyState
                icon={<Calendar className="h-16 w-16" />}
                title="No active bookings"
                description="Start by finding a professional"
                action={
                  <Link
                    to="/search"
                    className="inline-block rounded-lg bg-secondary px-6 py-3 font-medium text-white hover:bg-orange-600"
                  >
                    Browse professionals
                  </Link>
                }
              />
            ))}
          {tab === 'past' &&
            (past.length ? (
              past.map((b) => <BookingCard key={b.id} booking={b} />)
            ) : (
              <EmptyState
                icon={<CheckCircle className="h-16 w-16" />}
                title="No past bookings"
                description="Your booking history will appear here"
              />
            ))}
          {tab === 'saved' &&
            (saved.length ? (
              saved.map((p) => <SavedCard key={p.id} pro={p} />)
            ) : (
              <EmptyState
                icon={<Heart className="h-16 w-16" />}
                title="No saved professionals"
                description="Save your favourite professionals for quick access"
              />
            ))}
        </div>
      )}

      {reviewFor && user && (
        <ReviewDialog booking={reviewFor} customerId={user.id} onClose={() => setReviewFor(null)} />
      )}
      {reportFor && user && (
        <ReportDialog booking={reportFor} reporterId={user.id} onClose={() => setReportFor(null)} />
      )}
    </div>
  );
}
