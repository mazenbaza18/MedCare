import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  CalendarCheck,
  Clock,
  HeartPulse,
  Search,
  ShieldCheck,
  Sparkles,
  Smile,
  Stethoscope,
} from 'lucide-react';
import { doctorsApi, appointmentsApi, getApiErrorMessage } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import DoctorCard from '../components/DoctorCard';
import { DoctorCardSkeleton, ErrorState } from '../components/StateViews';

const SPECIALTY_CARDS = [
  { name: 'Cardiology', icon: HeartPulse, color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-400' },
  { name: 'Dermatology', icon: Sparkles, color: 'text-teal-600 bg-teal-50 dark:bg-teal-500/15 dark:text-teal-400' },
  { name: 'Pediatrics', icon: Baby, color: 'text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-400' },
  { name: 'Orthopedics', icon: Bone, color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-400' },
  { name: 'Neurology', icon: Brain, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-400' },
  { name: 'Dentistry', icon: Smile, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-400' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const setSelectedSpecialty = useAppStore((state) => state.setSelectedSpecialty);

  const [quickSearch, setQuickSearch] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const [docsData, apptsData] = await Promise.all([
        doctorsApi.getAll(),
        appointmentsApi.getAll(),
      ]);
      setDoctors(docsData);
      setUpcomingCount(
        apptsData.filter((item) => item.status !== 'Completed').length
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleQuickSearch = (event) => {
    event.preventDefault();
    const trimmed = quickSearch.trim();
    setSelectedSpecialty('All');
    navigate(trimmed ? `/doctors?q=${encodeURIComponent(trimmed)}` : '/doctors');
  };

  const handleSpecialtyClick = (specialty) => {
    setSelectedSpecialty(specialty);
    navigate('/doctors');
  };

  const featuredDoctors = [...doctors]
    .sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)
    .slice(0, 3);

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-teal-50 via-white to-sky-50 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-teal-950/30">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/80 px-3 py-1 text-xs font-semibold text-teal-700 shadow-xs dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Trusted Clinic Care in Menoufia
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Book your next medical visit{' '}
              <span className="text-teal-600 dark:text-teal-400">
                in seconds.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Browse verified specialists, compare consultation fees and
              schedules, and manage all your appointments from one clean
              dashboard.
            </p>

            {/* Quick Search */}
            <form
              onSubmit={handleQuickSearch}
              className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Search doctor by name or specialty..."
                  aria-label="Search doctors"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 shadow-xs outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-semibold text-white shadow-sm shadow-teal-600/25 transition-colors hover:bg-teal-700"
              >
                Search Doctors
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {loading ? '—' : doctors.length}
                  </strong>{' '}
                  Specialists
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>6 Medical Departments</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {loading ? '—' : upcomingCount}
                  </strong>{' '}
                  Active Bookings
                </span>
              </div>
            </div>
          </div>

          {/* Right Summary Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    Patient Overview
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Care Made Simple
                  </h2>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <HeartPulse className="h-6 w-6" />
                </span>
              </div>

              <div className="mt-6 space-y-3.5">
                <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Search className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      1. Find the right doctor
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Filter by specialty, rating, fee, or favorites.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      2. Pick a date &amp; time slot
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Validated booking form powered by React Hook Form.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <CalendarCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      3. Manage anytime
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Reschedule, mark complete, or cancel in one click.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-2.5">
                <Link
                  to="/book"
                  className="flex-1 rounded-xl bg-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  Book Appointment
                </Link>
                <Link
                  to="/appointments"
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  My Bookings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Specialty */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Departments
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Browse by Specialty
            </h2>
          </div>
          <Link
            to="/doctors"
            onClick={() => setSelectedSpecialty('All')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            View all doctors
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {SPECIALTY_CARDS.map((card) => {
            const IconComponent = card.icon;
            return (
              <button
                key={card.name}
                type="button"
                onClick={() => handleSpecialtyClick(card.name)}
                className="group flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${card.color}`}
                >
                  <IconComponent className="h-6 w-6" />
                </span>
                <span className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {card.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Rated Doctors */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Featured Team
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Top-Rated Specialists
            </h2>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            Explore directory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <DoctorCardSkeleton />
              <DoctorCardSkeleton />
              <DoctorCardSkeleton />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={loadOverview} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
