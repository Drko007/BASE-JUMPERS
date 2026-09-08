import { useState, type FormEvent } from 'react';
import { ArrowRight, Search, Shield, Star, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import CategoryCard from '../components/CategoryCard';
import ProfessionalCard from '../components/ProfessionalCard';
import PageLoader from '../components/layout/PageLoader';
import { useProfessionals } from '../hooks/queries';
import { SKILLS } from '../data/types';
import { env } from '@/lib/env';

const CATEGORY_META = {
  Electrician: { icon: '⚡', title: 'Electricians' },
  Plumber: { icon: '🚰', title: 'Plumbers' },
  Cleaner: { icon: '🧹', title: 'Cleaners' },
} as const;

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: professionals = [], isLoading } = useProfessionals();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const nearby = professionals.slice(0, 3);

  return (
    <div>
      <section className="bg-gradient-to-br from-primary to-blue-900 px-4 py-16 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-3xl font-bold md:text-4xl">
            Find trusted professionals in Nairobi
          </h1>
          <p className="mb-8 text-lg text-blue-100">
            Connect with verified electricians, plumbers, and cleaners near you
          </p>

          <form onSubmit={handleSearch} className="mx-auto max-w-2xl" role="search">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <label htmlFor="home-search" className="sr-only">
                What service do you need?
              </label>
              <input
                id="home-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need?"
                className="w-full rounded-xl py-4 pl-12 pr-28 text-lg text-gray-900 focus:outline-none focus:ring-4 focus:ring-secondary/50"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-secondary px-6 py-2.5 font-medium text-white transition-colors hover:bg-orange-600"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <section className="mb-16" aria-labelledby="categories">
          <h2 id="categories" className="mb-6 text-2xl font-bold text-gray-900">
            Browse by category
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {SKILLS.map((skill) => (
              <CategoryCard
                key={skill}
                icon={CATEGORY_META[skill].icon}
                title={CATEGORY_META[skill].title}
                count={professionals.filter((p) => p.skill === skill).length}
                skill={skill}
              />
            ))}
          </div>
        </section>

        <section className="mb-16" aria-labelledby="nearby">
          <div className="mb-6 flex items-center justify-between">
            <h2 id="nearby" className="text-2xl font-bold text-gray-900">
              Nearby professionals
            </h2>
            <Link
              to="/search"
              className="flex items-center gap-1 font-medium text-primary transition-all hover:gap-2"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {isLoading ? (
            <PageLoader />
          ) : (
            <div className="grid gap-4">
              {nearby.map((p) => (
                <ProfessionalCard key={p.id} professional={p} />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-blue-50 p-8 md:p-12" aria-labelledby="why">
          <h2 id="why" className="mb-8 text-center text-2xl font-bold text-gray-900">
            Why choose {env.appName}?
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: <Shield className="h-8 w-8 text-white" />,
                bg: 'bg-primary',
                title: 'Verified professionals',
                text: 'Every fundi is ID-checked and licence-verified before they can take a job',
              },
              {
                icon: <Star className="h-8 w-8 text-white" />,
                bg: 'bg-secondary',
                title: 'Real reviews',
                text: 'Only customers who completed a booking can leave a rating',
              },
              {
                icon: <Users className="h-8 w-8 text-white" />,
                bg: 'bg-primary',
                title: 'Pay with M-Pesa',
                text: 'Pay securely through the app. Funds are released when the job is done',
              },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div
                  className={`${item.bg} mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full`}
                >
                  {item.icon}
                </div>
                <h3 className="mb-2 font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
