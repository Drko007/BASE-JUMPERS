import { Star, MapPin, BadgeCheck } from 'lucide-react';
import { Professional } from '../data/types';
import { useNavigate } from 'react-router';

interface ProfessionalCardProps {
  professional: Professional;
}

export default function ProfessionalCard({ professional }: ProfessionalCardProps) {
  const navigate = useNavigate();

  const getSkillIcon = (skill: string) => {
    switch (skill) {
      case 'Electrician':
        return '⚡';
      case 'Plumber':
        return '🚰';
      case 'Cleaner':
        return '🧹';
      default:
        return '🛠️';
    }
  };

  return (
    <div
      onClick={() => navigate(`/professional/${professional.id}`)}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex gap-4">
        <div className="relative flex-shrink-0">
          <img
            src={professional.avatar}
            alt={professional.name}
            className="w-20 h-20 rounded-xl object-cover"
          />
          {professional.verified && (
            <div className="absolute -top-1 -right-1 bg-primary rounded-full p-1">
              <BadgeCheck className="w-4 h-4 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 truncate">{professional.name}</h3>
              <div className="flex items-center gap-1 text-gray-600 text-sm mt-0.5">
                <span>{getSkillIcon(professional.skill)}</span>
                <span>{professional.skill}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg flex-shrink-0">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-gray-900 text-sm">{professional.rating}</span>
              <span className="text-gray-500 text-sm">({professional.reviewCount})</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-sm mt-2">
            <MapPin className="w-4 h-4" />
            <span>{professional.distance} km away • {professional.location}</span>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="text-sm">
              <span
                className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  professional.availability === 'Available Now'
                    ? 'bg-green-100 text-green-700'
                    : professional.availability === 'Available Today'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {professional.availability}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/booking/${professional.id}`);
              }}
              className="bg-secondary text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
