import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  X,
  Heart,
  Calendar,
  Star,
  MessageCircle,
} from 'lucide-react';
import { bookings, professionals } from '../data/mockData';
import { Booking } from '../data/types';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'active' | 'past' | 'saved'>('active');

  const activeBookings = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'accepted' || b.status === 'in-progress'
  );
  const pastBookings = bookings.filter((b) => b.status === 'completed' || b.status === 'cancelled');
  const savedProfessionals = professionals.slice(0, 3);

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'accepted':
        return 'bg-blue-100 text-blue-700';
      case 'in-progress':
        return 'bg-purple-100 text-purple-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
    }
  };

  const getStatusIcon = (status: Booking['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'accepted':
      case 'in-progress':
        return <Calendar className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <X className="w-4 h-4" />;
    }
  };

  const BookingCard = ({ booking }: { booking: Booking }) => {
    const professional = professionals.find((p) => p.id === booking.professionalId);
    if (!professional) return null;

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
        <div className="flex gap-4">
          <img
            src={professional.avatar}
            alt={professional.name}
            className="w-16 h-16 rounded-xl object-cover cursor-pointer"
            onClick={() => navigate(`/professional/${professional.id}`)}
          />
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3
                  className="font-semibold text-gray-900 cursor-pointer hover:text-primary"
                  onClick={() => navigate(`/professional/${professional.id}`)}
                >
                  {professional.name}
                </h3>
                <p className="text-sm text-gray-600">{booking.serviceType}</p>
              </div>
              <span
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  booking.status
                )}`}
              >
                {getStatusIcon(booking.status)}
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            </div>

            <p className="text-sm text-gray-700 mt-2 line-clamp-2">{booking.description}</p>

            <div className="flex items-center justify-between mt-3">
              <div className="text-sm text-gray-500">
                {booking.scheduledDate
                  ? `Scheduled: ${new Date(booking.scheduledDate).toLocaleDateString()}`
                  : `Requested: ${new Date(booking.date).toLocaleDateString()}`}
              </div>
              {booking.price && (
                <div className="font-semibold text-gray-900">Ksh {booking.price}</div>
              )}
            </div>

            {booking.status === 'completed' && (
              <button className="mt-3 text-secondary font-medium text-sm flex items-center gap-1 hover:gap-2 transition-all">
                <Star className="w-4 h-4" />
                Leave a Review
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <h1 className="text-lg font-semibold text-gray-900">My Dashboard</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-blue-900 text-white rounded-xl p-6 mb-6">
          <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
          <p className="text-blue-100">Manage your bookings and saved professionals</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'active'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Active Requests ({activeBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'past'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Past Bookings ({pastBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'saved'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Saved ({savedProfessionals.length})
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {activeTab === 'active' && (
            <>
              {activeBookings.length > 0 ? (
                activeBookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No active bookings
                  </h3>
                  <p className="text-gray-500 mb-4">Start by finding a professional</p>
                  <button
                    onClick={() => navigate('/search')}
                    className="bg-secondary text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors"
                  >
                    Browse Professionals
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'past' && (
            <>
              {pastBookings.length > 0 ? (
                pastBookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <CheckCircle className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No past bookings</h3>
                  <p className="text-gray-500">Your booking history will appear here</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'saved' && (
            <>
              {savedProfessionals.length > 0 ? (
                savedProfessionals.map((professional) => (
                  <div
                    key={professional.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex gap-4">
                      <img
                        src={professional.avatar}
                        alt={professional.name}
                        className="w-16 h-16 rounded-xl object-cover cursor-pointer"
                        onClick={() => navigate(`/professional/${professional.id}`)}
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3
                              className="font-semibold text-gray-900 cursor-pointer hover:text-primary"
                              onClick={() => navigate(`/professional/${professional.id}`)}
                            >
                              {professional.name}
                            </h3>
                            <p className="text-sm text-gray-600">{professional.skill}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span className="text-sm font-semibold">{professional.rating}</span>
                              <span className="text-sm text-gray-500">
                                ({professional.reviewCount})
                              </span>
                            </div>
                          </div>
                          <button className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                            <Heart className="w-5 h-5 fill-red-500" />
                          </button>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => navigate(`/booking/${professional.id}`)}
                            className="flex-1 bg-secondary text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors text-sm"
                          >
                            Book Now
                          </button>
                          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                            <MessageCircle className="w-4 h-4 text-gray-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <Heart className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No saved professionals
                  </h3>
                  <p className="text-gray-500">Save your favorite professionals for quick access</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
