import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { List, Map, SearchX, SlidersHorizontal, X } from 'lucide-react';
import ProfessionalCard from '../components/ProfessionalCard';
import EmptyState from '../components/EmptyState';
import PageLoader from '../components/layout/PageLoader';
import { useProfessionals } from '../hooks/queries';
import { AVAILABILITIES, SKILLS, type Availability, type Skill } from '../data/types';

type Sort = 'distance' | 'rating' | 'price';

const selectClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [showFilters, setShowFilters] = useState(false);

  // All filter state lives in the URL so results are shareable and survive reloads.
  const query = searchParams.get('q') ?? '';
  const skill = (searchParams.get('skill') ?? '') as Skill | '';
  const minRating = Number(searchParams.get('rating') ?? '') || undefined;
  const availability = (searchParams.get('availability') ?? '') as Availability | '';
  const sortBy = (searchParams.get('sort') ?? 'distance') as Sort;

  const params = useMemo(
    () => ({ query, skill, minRating, availability, sortBy }),
    [query, skill, minRating, availability, sortBy]
  );
  const { data: results = [], isLoading, isError } = useProfessionals(params);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };
  const clearFilters = () => setSearchParams(query ? { q: query } : {}, { replace: true });
  const activeFilterCount = [skill, minRating, availability].filter(Boolean).length;

  return (
    <div>
      <div className="sticky top-[57px] z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {query ? `Results for "${query}"` : skill || 'All professionals'}
              </h1>
              <p className="text-sm text-gray-500">
                {isLoading ? 'Searching…' : `${results.length} available`}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters((s) => !s)}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:bg-gray-50"
                aria-expanded={showFilters}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden sm:inline">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-primary px-2 text-xs text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <div
                className="flex overflow-hidden rounded-lg border border-gray-300"
                role="group"
                aria-label="View mode"
              >
                <button
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  className={`px-3 py-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  aria-pressed={viewMode === 'map'}
                  className={`border-l border-gray-300 px-3 py-2 ${viewMode === 'map' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}
                  aria-label="Map view"
                >
                  <Map className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="border-t border-gray-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Filters</h2>
                <div className="flex items-center gap-3">
                  {activeFilterCount > 0 && (
                    <button onClick={clearFilters} className="text-sm text-primary hover:underline">
                      Clear all
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters(false)}
                    className="rounded p-1 hover:bg-gray-100"
                    aria-label="Close filters"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                <div>
                  <label htmlFor="f-skill" className="mb-2 block text-sm text-gray-700">
                    Service
                  </label>
                  <select
                    id="f-skill"
                    value={skill}
                    onChange={(e) => setParam('skill', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">All services</option>
                    {SKILLS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-rating" className="mb-2 block text-sm text-gray-700">
                    Minimum rating
                  </label>
                  <select
                    id="f-rating"
                    value={minRating ?? ''}
                    onChange={(e) => setParam('rating', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Any rating</option>
                    <option value="4.5">4.5+ stars</option>
                    <option value="4">4.0+ stars</option>
                    <option value="3.5">3.5+ stars</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="f-availability" className="mb-2 block text-sm text-gray-700">
                    Availability
                  </label>
                  <select
                    id="f-availability"
                    value={availability}
                    onChange={(e) => setParam('availability', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Any time</option>
                    {AVAILABILITIES.filter((a) => a !== 'Busy').map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-sort" className="mb-2 block text-sm text-gray-700">
                    Sort by
                  </label>
                  <select
                    id="f-sort"
                    value={sortBy}
                    onChange={(e) => setParam('sort', e.target.value)}
                    className={selectClass}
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
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {isError ? (
          <EmptyState
            icon={<SearchX className="h-16 w-16" />}
            title="Could not load professionals"
            description="Check your connection and try again."
          />
        ) : isLoading ? (
          <PageLoader label="Finding professionals…" />
        ) : viewMode === 'map' ? (
          <div className="flex h-[600px] items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="text-center text-gray-500">
              <Map className="mx-auto mb-4 h-16 w-16 text-gray-400" />
              <p className="text-lg font-medium">Map view is coming soon</p>
              <p className="mt-2 text-sm">
                Professionals will be shown on a map once location data is available.
              </p>
            </div>
          </div>
        ) : results.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-16 w-16" />}
            title="No professionals match"
            description="Try a different search term or clear your filters."
            action={
              <button onClick={clearFilters} className="font-medium text-primary hover:underline">
                Clear all filters
              </button>
            }
          />
        ) : (
          <div className="grid gap-4">
            {results.map((p) => (
              <ProfessionalCard key={p.id} professional={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
