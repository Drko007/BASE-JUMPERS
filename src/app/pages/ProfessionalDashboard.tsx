import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  BriefcaseIcon,
  DollarSign,
  Star,
  Upload,
  Edit,
  CheckCircle,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { bookings, professionals, reviews } from '../data/mockData';

export default function ProfessionalDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'requests' | 'profile' | 'earnings'>('requests');

  // Mock data for the current professional (using first professional as example)
  const currentProfessional = professionals[0];
  const professionalBookings = bookings;
  const professionalReviews = reviews.filter((r) => r.professionalId === currentProfessional.id);

  const pendingRequests = professionalBookings.filter((b) => b.status === 'pending');
  const acceptedJobs = professionalBookings.filter(
    (b) => b.status === 'accepted' || b.status === 'in-progress'
  );
  const completedJobs = professionalBookings.filter((b) => b.status === 'completed');

  const totalEarnings = completedJobs.reduce((sum, job) => sum + (job.price || 0), 0);

  const RequestCard = ({ booking }: { booking: any }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{booking.serviceType}</h3>
          <p className="text-sm text-gray-500">Requested on {booking.date}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            booking.status === 'pending'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-blue-100 text-blue-700'
          }`}
        >
          {booking.status}
        </span>
      </div>
      <p className="text-gray-700 text-sm mb-3">{booking.description}</p>
      <div className="text-sm text-gray-500 mb-4">
        <p>📍 {booking.location}</p>
      </div>
      {booking.status === 'pending' && (
        <div className="flex gap-2">
          <button className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors">
            Accept
          </button>
          <button className="flex-1 bg-white border-2 border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            Decline
          </button>
        </div>
      )}
      {booking.status === 'accepted' && (
        <button className="w-full bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-900 transition-colors">
          Mark as Complete
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary text-white sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 hover:text-blue-200"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <h1 className="text-lg font-semibold">Professional Dashboard</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">{pendingRequests.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-lg p-3">
                <BriefcaseIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Active Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{acceptedJobs.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 rounded-lg p-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {currentProfessional.completedJobs}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="bg-amber-100 rounded-lg p-3">
                <Star className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Rating</p>
                <p className="text-2xl font-bold text-gray-900">{currentProfessional.rating}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'requests'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Job Requests
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'profile'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            My Profile
          </button>
          <button
            onClick={() => setActiveTab('earnings')}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'earnings'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Earnings
          </button>
        </div>

        {/* Content */}
        {activeTab === 'requests' && (
          <div className="grid gap-4">
            {professionalBookings.length > 0 ? (
              professionalBookings.map((booking) => (
                <RequestCard key={booking.id} booking={booking} />
              ))
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <BriefcaseIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No job requests</h3>
                <p className="text-gray-500">New requests will appear here</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Profile Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                <button className="flex items-center gap-2 text-primary hover:text-blue-900">
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
              </div>

              <div className="flex gap-6 mb-6">
                <img
                  src={currentProfessional.avatar}
                  alt={currentProfessional.name}
                  className="w-24 h-24 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {currentProfessional.name}
                  </h3>
                  <p className="text-gray-600">{currentProfessional.skill}</p>
                  <p className="text-sm text-gray-500 mt-1">{currentProfessional.location}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Bio</label>
                  <p className="text-gray-900">{currentProfessional.bio}</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Hourly Rate</label>
                  <p className="text-gray-900 font-semibold">
                    Ksh {currentProfessional.hourlyRate}
                  </p>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Years of Experience</label>
                  <p className="text-gray-900">{currentProfessional.yearsOfExperience} years</p>
                </div>
              </div>
            </div>

            {/* Portfolio */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Portfolio</h2>
                <button className="flex items-center gap-2 bg-secondary text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors">
                  <Upload className="w-4 h-4" />
                  Add Photos
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {currentProfessional.portfolioImages.map((image, index) => (
                  <div key={index} className="aspect-square rounded-xl overflow-hidden">
                    <img
                      src={image}
                      alt={`Portfolio ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Recent Reviews ({professionalReviews.length})
              </h2>
              <div className="space-y-4">
                {professionalReviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-semibold text-gray-900">
                        {review.customerName}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8" />
                <h2 className="text-lg">Total Earnings</h2>
              </div>
              <p className="text-4xl font-bold">Ksh {totalEarnings.toLocaleString()}</p>
              <p className="text-green-100 mt-2">From {completedJobs.length} completed jobs</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Earnings</h2>
              <div className="space-y-3">
                {completedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{job.serviceType}</p>
                      <p className="text-sm text-gray-500">{job.date}</p>
                    </div>
                    <p className="font-semibold text-green-600">+Ksh {job.price}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
