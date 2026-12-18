import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  appointmentsApi,
  doctorsApi,
  getApiErrorMessage,
} from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import {
  VISIT_TYPES,
  formatDate,
  formatFee,
  getTodayISO,
} from '../utils/formatters';
import DoctorAvatar from '../components/DoctorAvatar';
import { ErrorState, PageLoader } from '../components/StateViews';

export default function BookAppointmentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get('doctorId') || '';
  const preselectedSlot = searchParams.get('slot') || '';

  const profile = useAppStore((state) => state.profile);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      doctorId: preselectedDoctorId,
      patientName: '',
      email: '',
      phone: '',
      date: '',
      time: preselectedSlot,
      visitType: 'In-Clinic',
      notes: '',
    },
  });

  const fetchDoctors = async () => {
    setLoadingDoctors(true);
    setLoadError('');
    try {
      const data = await doctorsApi.getAll();
      setDoctors(data);
      if (preselectedDoctorId) {
        const exists = data.some(
          (doc) => String(doc.id) === String(preselectedDoctorId)
        );
        if (exists) {
          setValue('doctorId', String(preselectedDoctorId));
        }
      }
      if (preselectedSlot) {
        setValue('time', preselectedSlot);
      }
    } catch (err) {
      setLoadError(getApiErrorMessage(err));
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedDoctorId = watch('doctorId');
  const selectedTime = watch('time');
  const selectedDate = watch('date');
  const selectedVisitType = watch('visitType');
  const notesValue = watch('notes') || '';

  const selectedDoctor = doctors.find(
    (doc) => String(doc.id) === String(selectedDoctorId)
  );
  const timeSlots = selectedDoctor?.timeSlots || [
    '09:00 AM',
    '10:30 AM',
    '12:00 PM',
    '02:30 PM',
    '04:00 PM',
  ];

  // Clear invalid slot if doctor changes and new doctor doesn't offer that time
  useEffect(() => {
    if (selectedDoctor && selectedTime && !selectedDoctor.timeSlots.includes(selectedTime)) {
      setValue('time', '');
    }
  }, [selectedDoctor, selectedTime, setValue]);

  const handleFillFromProfile = () => {
    setValue('patientName', profile.fullName || '', { shouldValidate: true });
    setValue('email', profile.email || '', { shouldValidate: true });
    setValue('phone', profile.phone || '', { shouldValidate: true });
    toast.success('Patient details filled from your saved profile.');
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        doctorId: String(values.doctorId),
        patientName: values.patientName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        date: values.date,
        time: values.time,
        visitType: values.visitType,
        status: 'Upcoming',
        notes: values.notes.trim(),
        createdAt: new Date().toISOString(),
      };
      await appointmentsApi.create(payload);
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not book appointment.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) return <PageLoader />;

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <ErrorState
          title="Unable to load booking form"
          message={loadError}
          onRetry={fetchDoctors}
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Schedule Visit
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Book an Appointment
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Complete the form below to confirm your medical visit.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFillFromProfile}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300 dark:hover:bg-teal-500/25"
        >
          <UserCheck className="h-4 w-4" />
          Fill from My Profile
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Form (React Hook Form) */}
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:col-span-8"
        >
          {/* Doctor Selection */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="doctorId"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Select Doctor <span className="text-rose-500">*</span>
              </label>
              <select
                id="doctorId"
                {...register('doctorId', {
                  required: 'Please choose a doctor for your appointment.',
                })}
                className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 ${
                  errors.doctorId
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 dark:border-slate-700'
                }`}
              >
                <option value="">-- Choose a specialist --</option>
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} — {doc.specialty} ({formatFee(doc.consultationFee)})
                  </option>
                ))}
              </select>
              {errors.doctorId && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.doctorId.message}
                </p>
              )}
            </div>

            {/* Patient Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="patientName"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Patient Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="patientName"
                type="text"
                placeholder="e.g. Mohamed Ali"
                {...register('patientName', {
                  required: 'Patient name is required.',
                  minLength: {
                    value: 3,
                    message: 'Name must be at least 3 characters long.',
                  },
                })}
                className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 ${
                  errors.patientName
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 dark:border-slate-700'
                }`}
              />
              {errors.patientName && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.patientName.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...register('email', {
                  required: 'Email address is required.',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email address.',
                  },
                })}
                className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 ${
                  errors.email
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 dark:border-slate-700'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="01012345678"
                {...register('phone', {
                  required: 'Phone number is required.',
                  pattern: {
                    value: /^[+\d][\d\s-]{7,15}$/,
                    message: 'Enter a valid phone number (8–15 digits).',
                  },
                })}
                className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 ${
                  errors.phone
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 dark:border-slate-700'
                }`}
              />
              {errors.phone && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Date */}
            <div>
              <label
                htmlFor="date"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Preferred Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="date"
                type="date"
                min={getTodayISO()}
                {...register('date', {
                  required: 'Please pick an appointment date.',
                  validate: (value) =>
                    value >= getTodayISO() ||
                    'Appointment date cannot be in the past.',
                })}
                className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 ${
                  errors.date
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 dark:border-slate-700'
                }`}
              />
              {errors.date && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.date.message}
                </p>
              )}
            </div>

            {/* Visit Type */}
            <div>
              <label
                htmlFor="visitType"
                className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Visit Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="visitType"
                {...register('visitType', { required: 'Select a visit type.' })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              >
                {VISIT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Time Slot Picker bound to RHF */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Time Slot <span className="text-rose-500">*</span>
            </label>
            <input
              type="hidden"
              {...register('time', { required: 'Please select a time slot.' })}
            />
            <div className="flex flex-wrap gap-2">
              {timeSlots.map((slot) => {
                const active = selectedTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      setValue('time', slot, { shouldValidate: true })
                    }
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-teal-600 bg-teal-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-400 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-teal-600 dark:hover:bg-teal-500/10'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
            {errors.time && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.time.message}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="notes"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Medical Notes (Optional)
              </label>
              <span className="text-xs text-slate-400">
                {notesValue.length}/300
              </span>
            </div>
            <textarea
              id="notes"
              rows={3}
              placeholder="Briefly describe your symptoms, medications, or reason for visit..."
              {...register('notes', {
                maxLength: {
                  value: 300,
                  message: 'Notes must be 300 characters or fewer.',
                },
              })}
              className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800 ${
                errors.notes
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 dark:border-slate-700'
              }`}
            />
            {errors.notes && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.notes.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <Link
              to="/doctors"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/25 transition-colors hover:bg-teal-700 disabled:opacity-60"
            >
              <CalendarPlus className="h-4 w-4" />
              {submitting ? 'Confirming...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>

        {/* Live Booking Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <Sparkles className="h-3.5 w-3.5" />
              Booking Summary
            </div>

            {selectedDoctor ? (
              <div className="mt-4 flex items-center gap-3.5">
                <DoctorAvatar
                  src={selectedDoctor.image}
                  name={selectedDoctor.name}
                  accent={selectedDoctor.accent}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                    {selectedDoctor.name}
                  </p>
                  <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
                    {selectedDoctor.specialty}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                Choose a doctor from the form to preview consultation details.
              </p>
            )}

            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-4 w-4" />
                  Date
                </dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">
                  {selectedDate ? formatDate(selectedDate) : 'Not selected'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Clock className="h-4 w-4" />
                  Time
                </dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">
                  {selectedTime || 'Not selected'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Visit Type</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">
                  {selectedVisitType}
                </dd>
              </div>
              {selectedDoctor && (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <MapPin className="h-4 w-4 shrink-0" />
                      Branch
                    </dt>
                    <dd className="text-right text-xs font-medium text-slate-700 dark:text-slate-200">
                      {selectedDoctor.location}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <dt className="font-semibold text-slate-700 dark:text-slate-200">
                      Consultation Fee
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-teal-600 dark:text-teal-400">
                      {formatFee(selectedDoctor.consultationFee)}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
