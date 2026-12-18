import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Clock,
  Globe,
  GraduationCap,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  Star,
} from 'lucide-react';
import { toast } from 'sonner';
import { doctorsApi, getApiErrorMessage } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { formatFee } from '../utils/formatters';
import DoctorAvatar from '../components/DoctorAvatar';
import { ErrorState } from '../components/StateViews';

export default function DoctorDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const isFavorite = favorites.includes(String(id));

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Uncontrolled input example using useRef (reads value only on submit)
  const questionInputRef = useRef(null);
  const [lastQuestion, setLastQuestion] = useState('');

  const fetchDoctor = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorsApi.getById(id);
      setDoctor(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not find this doctor.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleToggleFavorite = () => {
    if (!doctor) return;
    toggleFavorite(doctor.id);
    toast.success(
      isFavorite
        ? `Removed ${doctor.name} from favorites`
        : `Saved ${doctor.name} to favorites`
    );
  };

  const handleSlotClick = (slot) => {
    navigate(
      `/book?doctorId=${encodeURIComponent(doctor.id)}&slot=${encodeURIComponent(slot)}`
    );
  };

  const handleQuickQuestionSubmit = (event) => {
    event.preventDefault();
    const value = questionInputRef.current?.value.trim() || '';
    if (!value) {
      toast.error('Please enter a question before sending.');
      questionInputRef.current?.focus();
      return;
    }
    setLastQuestion(value);
    questionInputRef.current.value = '';
    toast.success(`Your note was prepared for ${doctor?.name}.`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="skeleton h-5 w-32 rounded-md" />
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="skeleton h-36 w-36 rounded-3xl" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-5 w-24 rounded-full" />
              <div className="skeleton h-8 w-2/3 rounded-md" />
              <div className="skeleton h-4 w-1/2 rounded-md" />
              <div className="skeleton h-20 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          to="/doctors"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Doctors
        </Link>
        <ErrorState
          title="Doctor not found"
          message={error || 'This doctor profile is unavailable.'}
          onRetry={fetchDoctor}
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Doctors
      </Link>

      {/* Main Profile Card */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-teal-600/10 via-sky-500/5 to-transparent p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <DoctorAvatar
              src={doctor.image}
              name={doctor.name}
              accent={doctor.accent}
              size="xl"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
                    {doctor.specialty}
                  </span>
                  <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                    {doctor.name}
                  </h1>
                  <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                    {doctor.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isFavorite
                      ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-400'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
                  />
                  {isFavorite ? 'Saved' : 'Save'}
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 font-semibold text-slate-800 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:text-white dark:ring-slate-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {doctor.rating}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    ({doctor.reviewsCount} reviews)
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 font-medium text-slate-700 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                  <Clock className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  {doctor.experienceYears} Years Experience
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-1.5 font-semibold text-white shadow-xs">
                  Fee: {formatFee(doctor.consultationFee)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-3">
          {/* Bio & Credentials */}
          <div className="space-y-6 lg:col-span-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                About
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {doctor.bio}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <GraduationCap className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Education
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {doctor.education}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <MapPin className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Clinic Location
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {doctor.location}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Globe className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Languages
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {doctor.languages?.join(', ')}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Calendar className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Working Days
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {doctor.availableDays?.map((day) => (
                    <span
                      key={day}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/80 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-500/30"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Uncontrolled input example using useRef */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Quick Pre-Visit Question
                </h3>
                <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  Uncontrolled Input
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Leave a quick note before booking (implemented with{' '}
                <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] dark:bg-slate-700">
                  useRef
                </code>
                ).
              </p>

              <form
                onSubmit={handleQuickQuestionSubmit}
                className="mt-3 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  ref={questionInputRef}
                  type="text"
                  defaultValue=""
                  placeholder="e.g. Should I bring previous lab results?"
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Note
                </button>
              </form>

              {lastQuestion && (
                <p className="mt-2.5 text-xs text-teal-700 dark:text-teal-300">
                  Prepared note: &ldquo;{lastQuestion}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Booking Slots Sidebar */}
          <aside className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/50">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Available Time Slots
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Select a sample slot to jump straight to the booking form.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {doctor.timeSlots?.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => handleSlotClick(slot)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500 dark:hover:bg-teal-500/15 dark:hover:text-teal-300"
                >
                  {slot}
                </button>
              ))}
            </div>

            <Link
              to={`/book?doctorId=${doctor.id}`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition-colors hover:bg-teal-700"
            >
              <CalendarPlus className="h-4 w-4" />
              Book Appointment
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
