import { useNavigate, useParams } from 'react-router';
import { BadgeCheck, Briefcase, Calendar, Heart, MapPin, Phone, Star } from 'lucide-react';
import { toast } from 'sonner';
import BackLink from '../components/layout/BackLink';
import PageLoader from '../components/layout/PageLoader';
import ReviewCard from '../components/ReviewCard';
import NotFound from './NotFound';
import { useAuth } from '../auth/AuthContext';
import { useIsSaved, useProfessional, useReviews, useToggleSaved } from '../hooks/queries';
import { isVerified } from '../data/types';
import { formatKES } from '@/lib/format';
import { formatKenyanPhone } from '@/lib/phone';

export default function ProfessionalProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: professional, isLoading } = useProfessional(id);
  const { data: reviews = [] } = useReviews(id);
  const isCustomer = user?.role === 'customer';
  const { data: saved = false } = useIsSaved(isCustomer ? user?.id : undefined, id);
  const toggleSaved = useToggleSaved();

  if (isLoading) return <PageLoader />;
  if (!professional || (!isVerified(professional) && user?.role !== 'admin')) return <NotFound />;

  const handleSave = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/professional/${professional.id}`)}`);
      return;
    }
    toggleSaved.mutate(
      { userId: user.id, professionalId: professional.id },
      {
        onSuccess: (nowSaved) =>
          toast.success(nowSaved ? 'Saved to your list' : 'Removed from your list'),
      }
    );
  };

  // Contact details are only revealed after a booking is accepted (see docs/ARCHITECTURE.md).
  const canCall = user?.role === 'admin';

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <BackLink />

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="relative flex-shrink-0">
            <img
              src={professional.avatar}
              alt={professional.name}
              className="h-32 w-32 rounded-2xl object-cover"
            />
            {isVerified(professional) && (
              <div
                className="absolute -right-2 -top-2 rounded-full bg-primary p-2"
                title="Verified"
              >
                <BadgeCheck className="h-6 w-6 text-white" />
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="mb-1 text-2xl font-bold text-gray-900">{professional.name}</h1>
                <p className="mb-2 text-lg text-gray-600">{professional.skill}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {professional.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" />
                    {professional.yearsOfExperience} years experience
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2">
                <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                <div>
                  <div className="text-xl font-bold text-gray-900">{professional.rating}</div>
                  <div className="text-xs text-gray-500">{professional.reviewCount} reviews</div>
                </div>
              </div>
            </div>

            <p className="mb-4 text-gray-700">{professional.bio}</p>

            <div className="flex flex-wrap gap-3">
              {user?.role !== 'professional' && user?.role !== 'admin' && (
                <button
                  onClick={() => navigate(`/booking/${professional.id}`)}
                  className="flex items-center gap-2 rounded-lg bg-secondary px-6 py-3 font-medium text-white transition-colors hover:bg-orange-600"
                >
                  <Calendar className="h-5 w-5" />
                  Book service
                </button>
              )}
              {(isCustomer || !user) && (
                <button
                  onClick={handleSave}
                  disabled={toggleSaved.isPending}
                  aria-pressed={saved}
                  className={`flex items-center gap-2 rounded-lg border-2 px-6 py-3 font-medium transition-colors ${
                    saved
                      ? 'border-red-200 bg-red-50 text-red-600'
                      : 'border-primary text-primary hover:bg-primary hover:text-white'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${saved ? 'fill-red-500 text-red-500' : ''}`} />
                  {saved ? 'Saved' : 'Save'}
                </button>
              )}
              {canCall && (
                <a
                  href={`tel:${professional.phone}`}
                  className="flex items-center gap-2 rounded-lg border-2 border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <Phone className="h-5 w-5" />
                  {formatKenyanPhone(professional.phone)}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-200 pt-6 sm:grid-cols-4">
          <Stat label="Jobs completed" value={professional.completedJobs} />
          <Stat label="Average rating" value={professional.rating} />
          <Stat label="Per hour" value={formatKES(professional.hourlyRate)} />
          <Stat label="Status" value={professional.availability} accent />
        </div>
      </div>

      <section className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Services offered</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {professional.servicesOffered.map((service) => (
            <div key={service} className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-primary" />
              <span className="text-gray-700">{service}</span>
            </div>
          ))}
        </div>
      </section>

      {professional.portfolioImages.length > 0 && (
        <section className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Portfolio</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {professional.portfolioImages.map((image, index) => (
              <div key={image} className="aspect-square overflow-hidden rounded-xl">
                <img
                  src={image}
                  alt={`${professional.name} portfolio ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-110"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Reviews ({reviews.length})</h2>
        <div className="space-y-4">
          {reviews.length > 0 ? (
            reviews.map((review) => <ReviewCard key={review.id} review={review} />)
          ) : (
            <p className="py-8 text-center text-gray-500">No reviews yet</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="text-center">
      <div className={`text-2xl font-bold ${accent ? 'text-green-600' : 'text-gray-900'}`}>
        {value}
      </div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}
