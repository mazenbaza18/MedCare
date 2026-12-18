import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Heart,
  Moon,
  PhoneCall,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { doctorsApi, getApiErrorMessage } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { SPECIALTIES } from '../utils/formatters';
import DoctorAvatar from '../components/DoctorAvatar';
import ConfirmModal from '../components/ConfirmModal';
import { ErrorState } from '../components/StateViews';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function ProfilePage() {
  const profile = useAppStore((state) => state.profile);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const resetProfile = useAppStore((state) => state.resetProfile);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const clearFavorites = useAppStore((state) => state.clearFavorites);
  const setSelectedSpecialty = useAppStore((state) => state.setSelectedSpecialty);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Uncontrolled input example (useRef) for a quick callback phone request
  const callbackPhoneRef = useRef(null);
  const [callbackStatus, setCallbackStatus] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: profile,
  });

  useEffect(() => {
    reset(profile);
  }, [profile, reset]);

  const fetchDoctors = async () => {
    setLoadingDoctors(true);
    setDoctorsError('');
    try {
      const data = await doctorsApi.getAll();
      setDoctors(data);
    } catch (err) {
      setDoctorsError(getApiErrorMessage(err));
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const favoriteDoctors = doctors.filter((doc) =>
    favorites.includes(String(doc.id))
  );

  const onSaveProfile = (values) => {
    updateProfile(values);
    setSelectedSpecialty(values.preferredSpecialty || 'All');
    reset(values);
    toast.success('Profile preferences saved to Zustand store!');
  };

  const handleResetProfile = () => {
    resetProfile();
    toast.success('Profile reset to default values.');
  };

  const handleCallbackRequest = (event) => {
    event.preventDefault();
    const raw = callbackPhoneRef.current?.value.trim() || '';
    if (!/^[+\d][\d\s-]{7,15}$/.test(raw)) {
      toast.error('Please enter a valid callback phone number.');
      callbackPhoneRef.current?.focus();
      return;
    }
    setCallbackStatus(`Callback requested for ${raw}. Our reception desk will reach out shortly.`);
    callbackPhoneRef.current.value = '';
    toast.success('Callback request registered.');
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
          Preferences &amp; Saved Doctors
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Saved in global Zustand state (persisted locally) to pre-fill your
          booking form and personalize the app.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Patient Profile Form (React Hook Form + Zustand) */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                <User className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Patient Profile
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Used for one-click booking form autofill.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetProfile}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit(onSaveProfile)}
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                {...register('fullName', {
                  required: 'Full name is required.',
                  minLength: {
                    value: 3,
                    message: 'Name must be at least 3 characters.',
                  },
                })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  {...register('email', {
                    required: 'Email is required.',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address.',
                    },
                  })}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Phone
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  {...register('phone', {
                    required: 'Phone number is required.',
                    pattern: {
                      value: /^[+\d][\d\s-]{7,15}$/,
                      message: 'Enter a valid phone number.',
                    },
                  })}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="profile-dob"
                  className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Date of Birth
                </label>
                <input
                  id="profile-dob"
                  type="date"
                  {...register('dateOfBirth')}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-blood"
                  className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Blood Type
                </label>
                <select
                  id="profile-blood"
                  {...register('bloodType')}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                >
                  {BLOOD_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-specialty"
                  className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Preferred Dept.
                </label>
                <select
                  id="profile-specialty"
                  {...register('preferredSpecialty')}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                >
                  {SPECIALTIES.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-notes"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Allergies / Medical Notes
              </label>
              <textarea
                id="profile-notes"
                rows={3}
                {...register('medicalNotes')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!isDirty}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition-colors hover:bg-teal-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </div>
          </form>
        </section>

        {/* Right column: Theme + Quick Callback (useRef) */}
        <div className="space-y-6 lg:col-span-5">
          {/* Appearance */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Appearance
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose your preferred interface theme (stored in Zustand).
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors ${
                  theme === 'light'
                    ? 'border-teal-600 bg-teal-50 text-teal-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Sun className="h-4 w-4" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'border-teal-500 bg-teal-500/15 text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark
              </button>
            </div>
          </section>

          {/* Uncontrolled Input (useRef) */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Quick Callback
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                useRef
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Need help choosing a doctor? Enter your phone number using this
              uncontrolled input example.
            </p>
            <form
              onSubmit={handleCallbackRequest}
              className="mt-4 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                ref={callbackPhoneRef}
                type="tel"
                defaultValue=""
                placeholder="e.g. 01098765432"
                className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
              />
              <button
                type="submit"
                className="h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700"
              >
                Request Call
              </button>
            </form>
            {callbackStatus && (
              <p className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                {callbackStatus}
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Favorite Doctors (Zustand) */}
      <section className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Favorite Doctors ({favorites.length})
            </h2>
          </div>

          {favorites.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>

        <div className="mt-5">
          {loadingDoctors ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="skeleton h-24 rounded-2xl" />
              <div className="skeleton h-24 rounded-2xl" />
            </div>
          ) : doctorsError ? (
            <ErrorState message={doctorsError} onRetry={fetchDoctors} />
          ) : favoriteDoctors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                You haven&apos;t saved any doctors yet. Tap the heart icon on
                any doctor card to keep them handy here.
              </p>
              <Link
                to="/doctors"
                className="mt-4 inline-flex rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Browse Doctors
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favoriteDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <DoctorAvatar
                    src={doc.image}
                    name={doc.name}
                    accent={doc.accent}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/doctors/${doc.id}`}
                      className="block truncate text-sm font-bold text-slate-900 hover:text-teal-600 dark:text-white dark:hover:text-teal-400"
                    >
                      {doc.name}
                    </Link>
                    <p className="text-xs text-teal-600 dark:text-teal-400">
                      {doc.specialty}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-xs">
                      <Link
                        to={`/book?doctorId=${doc.id}`}
                        className="font-semibold text-teal-700 hover:underline dark:text-teal-300"
                      >
                        Book
                      </Link>
                      <span className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          toggleFavorite(doc.id);
                          toast.success(`Removed ${doc.name} from favorites.`);
                        }}
                        className="text-rose-600 hover:underline dark:text-rose-400"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear all favorite doctors?"
        message="This will remove every saved doctor from your favorites list."
        confirmLabel="Clear Favorites"
        cancelLabel="Keep Them"
        onConfirm={() => {
          clearFavorites();
          setConfirmClearOpen(false);
          toast.success('Favorite doctors cleared.');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
