import { useState } from 'react';
import { Search, Shield, Star, Users, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import CategoryCard from '../components/CategoryCard';
import ProfessionalCard from '../components/ProfessionalCard';
import { professionals } from '../data/mockData';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/search');
    }
  };

  const nearbyProfessionals = professionals.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-secondary rounded-lg p-2">
                <Shield className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold">FundiConnect</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
              >
                Dashboard
              </button>
              <button
                onClick={() => navigate('/pro-dashboard')}
                className="bg-secondary px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
              >
                For Professionals
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Find Trusted Professionals in Nairobi
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Connect with verified electricians, plumbers, and cleaners near you
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need?"
                className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-secondary/50"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-secondary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-orange-600 transition-colors"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Service Categories */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Browse by Category</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <CategoryCard
              icon="⚡"
              title="Electricians"
              count={professionals.filter((p) => p.skill === 'Electrician').length}
              skill="Electrician"
            />
            <CategoryCard
              icon="🚰"
              title="Plumbers"
              count={professionals.filter((p) => p.skill === 'Plumber').length}
              skill="Plumber"
            />
            <CategoryCard
              icon="🧹"
              title="Cleaners"
              count={professionals.filter((p) => p.skill === 'Cleaner').length}
              skill="Cleaner"
            />
          </div>
        </section>

        {/* Nearby Professionals */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Nearby Professionals</h2>
            <button
              onClick={() => navigate('/search')}
              className="text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all"
            >
              View all <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid gap-4">
            {nearbyProfessionals.map((professional) => (
              <ProfessionalCard key={professional.id} professional={professional} />
            ))}
          </div>
        </section>

        {/* Trust Section */}
        <section className="bg-blue-50 rounded-2xl p-8 md:p-12">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Why Choose FundiConnect?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Verified Professionals</h3>
              <p className="text-gray-600 text-sm">
                All our professionals are background-checked and verified for your safety
              </p>
            </div>
            <div className="text-center">
              <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Quality Guaranteed</h3>
              <p className="text-gray-600 text-sm">
                Read reviews and ratings from real customers to make informed decisions
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Local & Reliable</h3>
              <p className="text-gray-600 text-sm">
                Connect with trusted professionals in your neighborhood across Nairobi
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-secondary rounded-lg p-2">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg">FundiConnect</span>
          </div>
          <p className="text-gray-400 text-sm">
            Your trusted marketplace for blue-collar services in Nairobi
          </p>
          <p className="text-gray-500 text-xs mt-4">© 2026 FundiConnect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
