import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, SlidersHorizontal, List, Map, X } from 'lucide-react';
import ProfessionalCard from '../components/ProfessionalCard';
import { professionals } from '../data/mockData';

export default function SearchResults() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    skill: searchParams.get('skill') || '',
    rating: '',
    availability: '',
    sortBy: 'distance',
  });

  const filteredProfessionals = useMemo(() => {
    let result = [...professionals];

    // Filter by skill
    if (filters.skill) {
      result = result.filter((p) => p.skill === filters.skill);
    }

    // Filter by rating
    if (filters.rating) {
      const minRating = parseFloat(filters.rating);
      result = result.filter((p) => p.rating >= minRating);
    }

    // Filter by availability
    if (filters.availability) {
      result = result.filter((p) => p.availability === filters.availability);
    }

    // Sort
    if (filters.sortBy === 'distance') {
      result.sort((a, b) => a.distance - b.distance);
    } else if (filters.sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (filters.sortBy === 'price') {
      result.sort((a, b) => a.hourlyRate - b.hourlyRate);
    }

    return result;
  }, [filters]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {filters.skill || 'All Professionals'}
                </h1>
                <p className="text-sm text-gray-500">{filteredProfessionals.length} available</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Filters</span>
              </button>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-2 ${
                    viewMode === 'list' ? 'bg-primary text-white' : 'bg-white text-gray-700'
                  } transition-colors`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-2 border-l border-gray-300 ${
                    viewMode === 'map' ? 'bg-primary text-white' : 'bg-white text-gray-700'
                  } transition-colors`}
                >
                  <Map className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="border-t border-gray-200 bg-white">
            <div className="max-w-7xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Service</label>
                  <select
                    value={filters.skill}
                    onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">All Services</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Cleaner">Cleaner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Minimum Rating</label>
                  <select
                    value={filters.rating}
                    onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Any Rating</option>
                    <option value="4.5">4.5+ Stars</option>
                    <option value="4.0">4.0+ Stars</option>
                    <option value="3.5">3.5+ Stars</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Availability</label>
                  <select
                    value={filters.availability}
                    onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">All Availability</option>
                    <option value="Available Now">Available Now</option>
                    <option value="Available Today">Available Today</option>
                    <option value="Available Tomorrow">Available Tomorrow</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="distance">Distance</option>
                    <option value="rating">Rating</option>
                    <option value="price">Price</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {viewMode === 'list' ? (
          <div className="grid gap-4">
            {filteredProfessionals.map((professional) => (
              <ProfessionalCard key={professional.id} professional={professional} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] flex items-center justify-center">
            <div className="text-center text-gray-500">
              <Map className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium">Map View</p>
              <p className="text-sm mt-2">Interactive map with professional locations</p>
              <p className="text-xs mt-4 text-gray-400">
                (Map integration would be implemented with Google Maps API)
              </p>
            </div>
          </div>
        )}

        {filteredProfessionals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No professionals found matching your criteria</p>
            <button
              onClick={() =>
                setFilters({ skill: '', rating: '', availability: '', sortBy: 'distance' })
              }
              className="mt-4 text-primary font-medium hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
