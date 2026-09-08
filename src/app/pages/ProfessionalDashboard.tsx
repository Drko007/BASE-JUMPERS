import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle,
  Clock,
  Edit,
  MapPin,
  Star,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '../components/EmptyState';
import PageLoader from '../components/layout/PageLoader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useAuth } from '../auth/AuthContext';
import {
  useMyProfessionalProfile,
  useProfessionalBookings,
  useReviews,
  useSetBookingStatus,
  useUpdateProfessionalProfile,
} from '../hooks/queries';
import {
  AVAILABILITIES,
  type Availability,
  type Booking,
  type Professional,
  type ProfessionalStatus,
} from '../data/types';
import { formatDateTime, formatKES } from '@/lib/format';
import { ApiError } from '../services';

type Tab = 'requests' | 'profile' | 'earnings';

const STATUS_NOTICE: Record<Exclude<ProfessionalStatus, 'verified'>, string> = {
  pending:
    'Your profile is awaiting verification. You will be visible to customers once our team has reviewed your ID and licence.',
  rejected: 'Your verification was not approved. Contact support to find out what is missing.',
  suspended: 'Your account is suspended. Contact support for details.',
};

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('requests');
  const [editing, setEditing] = useState(false);
  const [completing, setCompleting] = useState<Booking | null>(null);

  const { data: pro, isLoading } = useMyProfessionalProfile(user?.id);
  const { data: bookings = [] } = useProfessionalBookings(pro?.id);
  const { data: reviews = [] } = useReviews(pro?.id);
  const setStatus = useSetBookingStatus();

  if (isLoading) return <PageLoader />;
  if (!pro) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          icon={<AlertTriangle className="h-16 w-16" />}
          title="No professional profile"
          description="This account is not linked to a professional profile yet."
        />
      </div>
    );
  }

  const pending = bookings.filter((b) => b.status === 'pending');
  const activeJobs = bookings.filter((b) => b.status === 'accepted' || b.status === 'in-progress');
  const completed = bookings.filter((b) => b.status === 'completed');
  const totalEarnings = completed.reduce((s, b) => s + (b.price ?? 0), 0);

  const change = (booking: Booking, status: Booking['status'], price?: number) =>
    setStatus.mutate(
      { id: booking.id, status, price },
      {
        onSuccess: () => {
          const msg: Partial<Record<Booking['status'], string>> = {
            accepted: 'Job accepted. The customer has been notified.',
            declined: 'Request declined',
            'in-progress': 'Job started',
            completed: 'Job marked complete',
          };
          toast.success(msg[status] ?? 'Updated');
          setCompleting(null);
        },
        onError: (err) => toast.error(err instanceof ApiError ? err.message : 'Update failed'),
      }
    );

  const RequestCard = ({ booking }: { booking: Booking }) => (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-900">{booking.serviceType}</h3>
          <p className="text-sm text-gray-500">
            {booking.scheduledDate
              ? `Wanted ${formatDateTime(booking.scheduledDate)}`
              : `Requested ${formatDateTime(booking.createdAt)}`}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>
      <p className="mb-3 text-sm text-gray-700">{booking.description}</p>
      <p className="mb-4 flex items-center gap-1 text-sm text-gray-500">
        <MapPin className="h-4 w-4" /> {booking.location}
      </p>
      {booking.price !== undefined && (
        <p className="mb-3 text-sm font-semibold text-gray-900">{formatKES(booking.price)}</p>
      )}
      {booking.status === 'pending' && (
        <div className="flex gap-2">
          <button
            onClick={() => change(booking, 'accepted')}
            disabled={setStatus.isPending}
            className="flex-1 rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-60"
          >
            Accept
          </button>
          <button
            onClick={() => change(booking, 'declined')}
            disabled={setStatus.isPending}
            className="flex-1 rounded-lg border-2 border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            Decline
          </button>
        </div>
      )}
      {booking.status === 'accepted' && (
        <div className="flex gap-2">
          <button
            onClick={() => change(booking, 'in-progress')}
            disabled={setStatus.isPending}
            className="flex-1 rounded-lg border-2 border-primary bg-white px-4 py-2 font-medium text-primary hover:bg-blue-50 disabled:opacity-60"
          >
            Start job
          </button>
          <button
            onClick={() => setCompleting(booking)}
            className="flex-1 rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-blue-900"
          >
            Mark complete
          </button>
        </div>
      )}
      {booking.status === 'in-progress' && (
        <button
          onClick={() => setCompleting(booking)}
          className="w-full rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-blue-900"
        >
          Mark complete
        </button>
      )}
    </article>
  );

  const stats = [
    {
      icon: <Clock className="h-6 w-6 text-yellow-600" />,
      bg: 'bg-yellow-100',
      label: 'Pending requests',
      value: pending.length,
    },
    {
      icon: <Briefcase className="h-6 w-6 text-blue-600" />,
      bg: 'bg-blue-100',
      label: 'Active jobs',
      value: activeJobs.length,
    },
    {
      icon: <CheckCircle className="h-6 w-6 text-green-600" />,
      bg: 'bg-green-100',
      label: 'Completed',
      value: pro.completedJobs,
    },
    {
      icon: <Star className="h-6 w-6 text-amber-600" />,
      bg: 'bg-amber-100',
      label: 'Rating',
      value: pro.rating,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Professional dashboard</h1>

      {pro.status !== 'verified' && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <p>{STATUS_NOTICE[pro.status]}</p>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`${s.bg} rounded-lg p-3`}>{s.icon}</div>
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto" role="tablist">
        {(
          [
            ['requests', 'Job requests'],
            ['profile', 'My profile'],
            ['earnings', 'Earnings'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`whitespace-nowrap rounded-lg px-6 py-3 font-medium transition-colors ${
              tab === key
                ? 'bg-primary text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="grid gap-4">
          {bookings.length ? (
            bookings.map((b) => <RequestCard key={b.id} booking={b} />)
          ) : (
            <EmptyState
              icon={<Briefcase className="h-16 w-16" />}
              title="No job requests yet"
              description="New requests from customers will appear here"
            />
          )}
        </div>
      )}

      {tab === 'profile' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start justify-between">
              <h2 className="text-xl font-bold text-gray-900">Profile information</h2>
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 text-primary hover:text-blue-900"
              >
                <Edit className="h-4 w-4" /> Edit
              </button>
            </div>
            <div className="mb-6 flex gap-6">
              <img src={pro.avatar} alt="" className="h-24 w-24 rounded-xl object-cover" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{pro.name}</h3>
                <p className="text-gray-600">{pro.skill}</p>
                <p className="mt-1 text-sm text-gray-500">{pro.location}</p>
              </div>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-sm text-gray-500">Bio</dt>
                <dd className="text-gray-900">{pro.bio || '—'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Hourly rate</dt>
                <dd className="font-semibold text-gray-900">{formatKES(pro.hourlyRate)}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Experience</dt>
                <dd className="text-gray-900">{pro.yearsOfExperience} years</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Availability</dt>
                <dd className="text-gray-900">{pro.availability}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Services</dt>
                <dd className="text-gray-900">{pro.servicesOffered.join(', ') || '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Recent reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-500">No reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {reviews.slice(0, 3).map((r) => (
                  <div key={r.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex" aria-label={`${r.rating} out of 5`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-4 w-4 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{r.customerName}</span>
                    </div>
                    <p className="text-sm text-gray-700">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'earnings' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-gradient-to-r from-green-600 to-green-700 p-6 text-white">
            <div className="mb-2 flex items-center gap-3">
              <TrendingUp className="h-8 w-8" />
              <h2 className="text-lg">Total earnings</h2>
            </div>
            <p className="text-4xl font-bold">{formatKES(totalEarnings)}</p>
            <p className="mt-2 text-green-100">From {completed.length} completed jobs</p>
          </div>
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">Completed jobs</h2>
            {completed.length === 0 ? (
              <p className="text-sm text-gray-500">Nothing completed yet.</p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {completed.map((job) => (
                  <li key={job.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-gray-900">{job.serviceType}</p>
                      <p className="text-sm text-gray-500">{formatDateTime(job.createdAt)}</p>
                    </div>
                    <p className="font-semibold text-green-600">+{formatKES(job.price ?? 0)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {editing && <EditProfileDialog pro={pro} onClose={() => setEditing(false)} />}
      {completing && (
        <CompleteJobDialog
          booking={completing}
          defaultPrice={pro.hourlyRate * 2}
          busy={setStatus.isPending}
          onClose={() => setCompleting(null)}
          onConfirm={(price) => change(completing, 'completed', price)}
        />
      )}
    </div>
  );
}

function EditProfileDialog({ pro, onClose }: { pro: Professional; onClose: () => void }) {
  const update = useUpdateProfessionalProfile();
  const [form, setForm] = useState({
    bio: pro.bio,
    hourlyRate: String(pro.hourlyRate),
    yearsOfExperience: String(pro.yearsOfExperience),
    location: pro.location,
    availability: pro.availability as Availability,
    servicesOffered: pro.servicesOffered.join('\n'),
  });
  const field =
    'w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    update.mutate(
      {
        id: pro.id,
        patch: {
          bio: form.bio.trim(),
          hourlyRate: Math.max(0, Number(form.hourlyRate) || 0),
          yearsOfExperience: Math.max(0, Number(form.yearsOfExperience) || 0),
          location: form.location.trim(),
          availability: form.availability,
          servicesOffered: form.servicesOffered
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          toast.success('Profile updated');
          onClose();
        },
        onError: () => toast.error('Could not save profile'),
      }
    );
  };

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm text-gray-700">
          Bio
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className={`${field} mt-1 resize-none`}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm text-gray-700">
            Hourly rate (KES)
            <input
              type="number"
              min={0}
              step={50}
              value={form.hourlyRate}
              onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
              className={`${field} mt-1`}
            />
          </label>
          <label className="block text-sm text-gray-700">
            Years of experience
            <input
              type="number"
              min={0}
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
              className={`${field} mt-1`}
            />
          </label>
        </div>
        <label className="block text-sm text-gray-700">
          Location
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className={`${field} mt-1`}
          />
        </label>
        <label className="block text-sm text-gray-700">
          Availability
          <select
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value as Availability })}
            className={`${field} mt-1`}
          >
            {AVAILABILITIES.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-gray-700">
          Services (one per line)
          <textarea
            rows={4}
            value={form.servicesOffered}
            onChange={(e) => setForm({ ...form, servicesOffered: e.target.value })}
            className={`${field} mt-1 resize-none`}
          />
        </label>
        <button
          type="submit"
          disabled={update.isPending}
          className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900 disabled:opacity-60"
        >
          {update.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </Modal>
  );
}

function CompleteJobDialog({
  booking,
  defaultPrice,
  busy,
  onClose,
  onConfirm,
}: {
  booking: Booking;
  defaultPrice: number;
  busy: boolean;
  onClose: () => void;
  onConfirm: (price: number) => void;
}) {
  const [price, setPrice] = useState(String(booking.price ?? defaultPrice));
  return (
    <Modal title="Mark job complete" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(Math.max(0, Number(price) || 0));
        }}
        className="space-y-4"
      >
        <p className="text-sm text-gray-600">
          Confirm the final amount for <strong>{booking.serviceType}</strong>. The customer will be
          asked to pay this via M-Pesa.
        </p>
        <label className="block text-sm text-gray-700">
          Final price (KES)
          <input
            type="number"
            min={0}
            step={50}
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900 disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Confirm completion'}
        </button>
      </form>
    </Modal>
  );
}
