import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Upload, MapPin, Calendar, CheckCircle } from 'lucide-react';
import { professionals } from '../data/mockData';

export default function Booking() {
  const { professionalId } = useParams();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    serviceType: '',
    description: '',
    location: '',
    preferredDate: '',
    images: [] as File[],
  });

  const professional = professionals.find((p) => p.id === professionalId);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData({
        ...formData,
        images: Array.from(e.target.files),
      });
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Sent!</h2>
          <p className="text-gray-600 mb-6">
            Your service request has been sent to {professional.name}. You'll receive a response
            shortly.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-900 transition-colors"
            >
              View My Bookings
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-white border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Professional Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center gap-4">
            <img
              src={professional.avatar}
              alt={professional.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div>
              <h2 className="font-semibold text-gray-900">{professional.name}</h2>
              <p className="text-gray-600">{professional.skill}</p>
              <p className="text-sm text-gray-500">{professional.location}</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Request Service</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Service Type */}
            <div>
              <label className="block text-gray-700 mb-2">Select Service Type</label>
              <select
                required
                value={formData.serviceType}
                onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Choose a service...</option>
                {professional.servicesOffered.map((service, index) => (
                  <option key={index} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-gray-700 mb-2">Describe the Issue</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Please describe what needs to be done..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              />
              <p className="text-sm text-gray-500 mt-1">Be as specific as possible</p>
            </div>

            {/* Location */}
            <div>
              <label className="block text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Service Location
              </label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Enter your address in Nairobi"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Preferred Date */}
            <div>
              <label className="block text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Preferred Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={formData.preferredDate}
                onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-gray-700 mb-2">
                <Upload className="w-4 h-4 inline mr-1" />
                Upload Images (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-600">Click to upload images</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Add photos to help the professional understand the job
                  </p>
                </label>
                {formData.images.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-700">
                      {formData.images.length} image(s) selected
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Estimated Cost */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Estimated Hourly Rate:</span>
                <span className="text-xl font-bold text-gray-900">
                  Ksh {professional.hourlyRate}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Final cost will be confirmed by the professional based on job requirements
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-secondary text-white px-6 py-4 rounded-lg font-medium hover:bg-orange-600 transition-colors text-lg"
            >
              Send Request
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
