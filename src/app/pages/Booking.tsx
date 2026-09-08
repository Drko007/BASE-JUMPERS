import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Calendar, CheckCircle, MapPin, Upload } from 'lucide-react';
import BackLink from '../components/layout/BackLink';
import PageLoader from '../components/layout/PageLoader';
import NotFound from './NotFound';
import { useAuth } from '../auth/AuthContext';
import { useCreateBooking, useProfessional } from '../hooks/queries';
import { isVerified } from '../data/types';
import { ApiError } from '../services';
import { formatKES } from '@/lib/format';

const MAX_IMAGES = 5;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const inputClass =
  'w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20';

export default function Booking() {
  const { professionalId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: professional, isLoading } = useProfessional(professionalId);
  const createBooking = useCreateBooking();

  const [form, setForm] = useState({
    serviceType: '',
    description: '',
    location: '',
    scheduledDate: '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) return <PageLoader />;
  if (!professional || !isVerified(professional) || !user) return <NotFound />;

  const handleImages = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const tooBig = files.find((f) => f.size > MAX_IMAGE_BYTES);
    if (tooBig) {
      setError(`${tooBig.name} is larger than 5 MB`);
      return;
    }
    setError(null);
    setImages(files.slice(0, MAX_IMAGES));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    createBooking.mutate(
      {
        professionalId: professional.id,
        customerId: user.id,
        serviceType: form.serviceType,
        description: form.description,
        location: form.location,
        scheduledDate: form.scheduledDate || undefined,
        images,
      },
      {
        onError: (err) =>
          setError(err instanceof ApiError ? err.message : 'Could not send request. Try again.'),
      }
    );
  };

  if (createBooking.isSuccess) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Request sent</h1>
          <p className="mb-6 text-gray-600">
            {professional.name} has been notified. You'll get an SMS when they respond.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-blue-900"
            >
              View my bookings
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full rounded-lg border-2 border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
            >
              Back to home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const minDate = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <BackLink />

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <img src={professional.avatar} alt="" className="h-16 w-16 rounded-xl object-cover" />
          <div>
            <h2 className="font-semibold text-gray-900">{professional.name}</h2>
            <p className="text-gray-600">{professional.skill}</p>
            <p className="text-sm text-gray-500">{professional.location}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Request service</h1>

        {error && (
          <div role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="serviceType" className="mb-2 block text-gray-700">
              Service type
            </label>
            <select
              id="serviceType"
              required
              value={form.serviceType}
              onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
              className={inputClass}
            >
              <option value="">Choose a service…</option>
              {professional.servicesOffered.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block text-gray-700">
              Describe the job
            </label>
            <textarea
              id="description"
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What needs to be done? Include anything the fundi should bring."
              rows={4}
              className={`${inputClass} resize-none`}
            />
            <p className="mt-1 text-sm text-gray-500">Be as specific as possible</p>
          </div>

          <div>
            <label htmlFor="location" className="mb-2 block text-gray-700">
              <MapPin className="mr-1 inline h-4 w-4" />
              Service location
            </label>
            <input
              id="location"
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Estate, building and house number, e.g. Kilimani, Rose Apartments B4"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="scheduledDate" className="mb-2 block text-gray-700">
              <Calendar className="mr-1 inline h-4 w-4" />
              Preferred date and time
            </label>
            <input
              id="scheduledDate"
              type="datetime-local"
              required
              min={minDate}
              value={form.scheduledDate}
              onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <span className="mb-2 block text-gray-700">
              <Upload className="mr-1 inline h-4 w-4" />
              Photos (optional, up to {MAX_IMAGES})
            </span>
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center transition-colors hover:border-primary">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImages}
                className="hidden"
                id="image-upload"
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                <Upload className="mx-auto mb-2 h-12 w-12 text-gray-400" />
                <p className="text-gray-600">Tap to add photos</p>
                <p className="mt-1 text-sm text-gray-500">
                  Photos help the professional quote accurately
                </p>
              </label>
              {images.length > 0 && (
                <ul className="mt-4 space-y-1 text-sm text-gray-700">
                  {images.map((f) => (
                    <li key={f.name}>{f.name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="rounded-lg bg-blue-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Indicative hourly rate</span>
              <span className="text-xl font-bold text-gray-900">
                {formatKES(professional.hourlyRate)}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              The professional will confirm the final price before starting. Payment is by M-Pesa
              once the job is complete.
            </p>
          </div>

          <button
            type="submit"
            disabled={createBooking.isPending}
            className="w-full rounded-lg bg-secondary px-6 py-4 text-lg font-medium text-white transition-colors hover:bg-orange-600 disabled:opacity-60"
          >
            {createBooking.isPending ? 'Sending…' : 'Send request'}
          </button>
        </form>
      </div>
    </div>
  );
}
