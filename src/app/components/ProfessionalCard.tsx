import { Link, useNavigate } from 'react-router';
import { BadgeCheck, MapPin, Star } from 'lucide-react';
import { isVerified, type Professional } from '../data/types';
import { formatKES } from '@/lib/format';

const SKILL_ICONS: Record<string, string> = {
  Electrician: '⚡',
  Plumber: '🚰',
  Cleaner: '🧹',
};

const AVAILABILITY_STYLES: Record<Professional['availability'], string> = {
  'Available Now': 'bg-green-100 text-green-700',
  'Available Today': 'bg-blue-100 text-blue-700',
  'Available Tomorrow': 'bg-gray-100 text-gray-600',
  Busy: 'bg-red-100 text-red-700',
};

export default function ProfessionalCard({ professional }: { professional: Professional }) {
  const navigate = useNavigate();

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex gap-4">
        <div className="relative flex-shrink-0">
          <img
            src={professional.avatar}
            alt=""
            className="h-20 w-20 rounded-xl object-cover"
            loading="lazy"
          />
          {isVerified(professional) && (
            <div className="absolute -right-1 -top-1 rounded-full bg-primary p-1" title="Verified">
              <BadgeCheck className="h-4 w-4 text-white" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-semibold text-gray-900">
                <Link to={`/professional/${professional.id}`} className="hover:text-primary">
                  {professional.name}
                </Link>
              </h3>
              <div className="mt-0.5 flex items-center gap-1 text-sm text-gray-600">
                <span aria-hidden>{SKILL_ICONS[professional.skill] ?? '🛠️'}</span>
                <span>{professional.skill}</span>
                <span className="text-gray-400">·</span>
                <span>{formatKES(professional.hourlyRate)}/hr</span>
              </div>
            </div>
            <div className="flex flex-shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold text-gray-900">{professional.rating}</span>
              <span className="text-sm text-gray-500">({professional.reviewCount})</span>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1 text-sm text-gray-500">
            <MapPin className="h-4 w-4" />
            <span>
              {professional.distance} km away • {professional.location}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span
              className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${AVAILABILITY_STYLES[professional.availability]}`}
            >
              {professional.availability}
            </span>
            <button
              onClick={() => navigate(`/booking/${professional.id}`)}
              className="rounded-lg bg-secondary px-4 py-2 font-medium text-white transition-colors hover:bg-orange-600"
            >
              Book now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
