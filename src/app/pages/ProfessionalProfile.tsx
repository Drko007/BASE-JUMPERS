import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Star,
  MapPin,
  Briefcase,
  BadgeCheck,
  Phone,
  MessageCircle,
  Calendar,
} from 'lucide-react';
import { professionals, reviews } from '../data/mockData';
import ReviewCard from '../components/ReviewCard';

export default function ProfessionalProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const professional = professionals.find((p) => p.id === id);
  const professionalReviews = reviews.filter((r) => r.professionalId === id);

  if (!professional) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Professional not found</h2>
          <button onClick={() => navigate('/')} className="text-primary hover:underline">
            Return home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="relative flex-shrink-0">
              <img
                src={professional.avatar}
                alt={professional.name}
                className="w-32 h-32 rounded-2xl object-cover"
              />
              {professional.verified && (
                <div className="absolute -top-2 -right-2 bg-primary rounded-full p-2">
                  <BadgeCheck className="w-6 h-6 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">{professional.name}</h1>
                  <p className="text-lg text-gray-600 mb-2">{professional.skill}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{professional.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      <span>{professional.yearsOfExperience} years exp.</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-xl">
                  <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                  <div>
                    <div className="text-xl font-bold text-gray-900">{professional.rating}</div>
                    <div className="text-xs text-gray-500">{professional.reviewCount} reviews</div>
                  </div>
                </div>
              </div>

              <p className="text-gray-700 mb-4">{professional.bio}</p>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => navigate(`/booking/${professional.id}`)}
                  className="flex items-center gap-2 bg-secondary text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors"
                >
                  <Calendar className="w-5 h-5" />
                  Book Service
                </button>
                <button className="flex items-center gap-2 bg-white border-2 border-primary text-primary px-6 py-3 rounded-lg font-medium hover:bg-primary hover:text-white transition-colors">
                  <MessageCircle className="w-5 h-5" />
                  Message
                </button>
                <button className="flex items-center gap-2 bg-white border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  <Phone className="w-5 h-5" />
                  Call
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{professional.completedJobs}</div>
              <div className="text-sm text-gray-500">Jobs Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{professional.rating}</div>
              <div className="text-sm text-gray-500">Average Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                Ksh {professional.hourlyRate}
              </div>
              <div className="text-sm text-gray-500">Per Hour</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{professional.availability}</div>
              <div className="text-sm text-gray-500">Status</div>
            </div>
          </div>
        </div>

        {/* Services Offered */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Services Offered</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {professional.servicesOffered.map((service, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-3 bg-blue-50 rounded-lg"
              >
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-gray-700">{service}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Portfolio</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {professional.portfolioImages.map((image, index) => (
              <div key={index} className="aspect-square rounded-xl overflow-hidden">
                <img
                  src={image}
                  alt={`Portfolio ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Reviews ({professionalReviews.length})
          </h2>
          <div className="space-y-4">
            {professionalReviews.length > 0 ? (
              professionalReviews.map((review) => <ReviewCard key={review.id} review={review} />)
            ) : (
              <p className="text-gray-500 text-center py-8">No reviews yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
