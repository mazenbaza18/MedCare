import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserSearch,
  X,
} from 'lucide-react';
import { doctorsApi, getApiErrorMessage } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useDebounce } from '../hooks/useDebounce';
import { SPECIALTIES } from '../utils/formatters';
import DoctorCard from '../components/DoctorCard';
import {
  DoctorCardSkeleton,
  EmptyState,
  ErrorState,
} from '../components/StateViews';

const PAGE_SIZE = 6;

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  // Controlled search input (with debounced filtering)
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Ref used to focus the search input programmatically (shortcut button / "/" key)
  const searchInputRef = useRef(null);

  // Global Zustand filter state
  const selectedSpecialty = useAppStore((state) => state.selectedSpecialty);
  const setSelectedSpecialty = useAppStore((state) => state.setSelectedSpecialty);
  const favorites = useAppStore((state) => state.favorites);

  // Local UI state
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorsApi.getAll();
      setDoctors(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // Keyboard shortcut "/" focuses the search box
  useEffect(() => {
    const handleKey = (event) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Sync URL query param when debounced search updates
  useEffect(() => {
    const nextParams = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      nextParams.set('q', debouncedSearch.trim());
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedSpecialty, favoritesOnly, sortBy]);

  const filteredDoctors = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    const matches = doctors.filter((doctor) => {
      const matchesSpecialty =
        selectedSpecialty === 'All' || doctor.specialty === selectedSpecialty;
      const matchesFavorite =
        !favoritesOnly || favorites.includes(String(doctor.id));
      const matchesQuery =
        !term ||
        doctor.name.toLowerCase().includes(term) ||
        doctor.specialty.toLowerCase().includes(term) ||
        doctor.title.toLowerCase().includes(term) ||
        doctor.location.toLowerCase().includes(term);

      return matchesSpecialty && matchesFavorite && matchesQuery;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'fee-asc') return a.consultationFee - b.consultationFee;
      if (sortBy === 'fee-desc') return b.consultationFee - a.consultationFee;
      if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
    });
  }, [doctors, debouncedSearch, selectedSpecialty, favoritesOnly, favorites, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / PAGE_SIZE));
  const paginatedDoctors = filteredDoctors.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSpecialty('All');
    setFavoritesOnly(false);
    setSortBy('rating');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedSpecialty !== 'All' ||
    favoritesOnly ||
    sortBy !== 'rating';

  return (
    <div className="animate-fade-up mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Clinic Directory
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Find a Doctor
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Search specialists by name, specialty, branch, or saved favorites.
          </p>
        </div>

        {!loading && !error && (
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Showing{' '}
            <strong className="text-slate-900 dark:text-white">
              {filteredDoctors.length}
            </strong>{' '}
            of {doctors.length} doctors
          </p>
        )}
      </div>

      {/* Filters Toolbar */}
      <section className="mt-7 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Controlled Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by doctor name, specialty, or branch... (press /)"
              aria-label="Search doctors by name"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Favorites Toggle */}
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors ${
                favoritesOnly
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`}
              />
              Favorites ({favorites.length})
            </button>

            {/* Sort Select */}
            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort doctors"
                className="h-11 rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="rating">Top Rated</option>
                <option value="fee-asc">Lowest Fee</option>
                <option value="fee-desc">Highest Fee</option>
                <option value="experience">Most Experienced</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-teal-600 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-500/10"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Specialty Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {SPECIALTIES.map((specialty) => {
            const active = selectedSpecialty === specialty;
            return (
              <button
                key={specialty}
                type="button"
                onClick={() => setSelectedSpecialty(specialty)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {specialty}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results */}
      <section className="mt-8">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <DoctorCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={fetchDoctors} />
        ) : filteredDoctors.length === 0 ? (
          <EmptyState
            icon={UserSearch}
            title="No doctors match your search"
            message="Try adjusting your search keywords, changing the specialty filter, or turning off favorites-only mode."
            action={
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
              >
                <RotateCcw className="h-4 w-4" />
                Reset All Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {paginatedDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-9 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const page = idx + 1;
                  const active = page === currentPage;
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-10 w-10 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
