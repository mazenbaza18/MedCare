import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarClock, X } from 'lucide-react';
import { VISIT_TYPES, getTodayISO } from '../utils/formatters';

export default function RescheduleModal({
  appointment,
  doctors,
  isSaving = false,
  onClose,
  onSave,
}) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      doctorId: '',
      date: '',
      time: '',
      visitType: 'In-Clinic',
      phone: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (appointment) {
      reset({
        doctorId: String(appointment.doctorId),
        date: appointment.date,
        time: appointment.time,
        visitType: appointment.visitType || 'In-Clinic',
        phone: appointment.phone || '',
        notes: appointment.notes || '',
      });
    }
  }, [appointment, reset]);

  useEffect(() => {
    if (!appointment) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appointment, isSaving, onClose]);

  if (!appointment) return null;

  const selectedDoctorId = watch('doctorId');
  const selectedDoctor = doctors.find(
    (doc) => String(doc.id) === String(selectedDoctorId)
  );
  const availableSlots = selectedDoctor?.timeSlots || [
    '09:00 AM',
    '10:30 AM',
    '12:00 PM',
    '02:30 PM',
    '04:00 PM',
  ];

  const onSubmit = (values) => {
    onSave(appointment.id, {
      ...appointment,
      doctorId: String(values.doctorId),
      date: values.date,
      time: values.time,
      visitType: values.visitType,
      phone: values.phone.trim(),
      notes: values.notes.trim(),
      status:
        appointment.status === 'Completed' ? 'Completed' : 'Rescheduled',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-modal-title"
    >
      <div className="animate-fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
              <CalendarClock className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="reschedule-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Edit / Reschedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Patient: {appointment.patientName}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="edit-doctor"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Doctor
            </label>
            <select
              id="edit-doctor"
              {...register('doctorId', { required: 'Please select a doctor.' })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} — {doc.specialty}
                </option>
              ))}
            </select>
            {errors.doctorId && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.doctorId.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-date"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                New Date
              </label>
              <input
                id="edit-date"
                type="date"
                min={getTodayISO()}
                {...register('date', {
                  required: 'Please select a date.',
                  validate: (value) =>
                    value >= getTodayISO() || 'Date cannot be in the past.',
                })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.date.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edit-time"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Time Slot
              </label>
              <select
                id="edit-time"
                {...register('time', { required: 'Please select a time slot.' })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Choose a slot</option>
                {availableSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {errors.time && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.time.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-visit-type"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Visit Type
              </label>
              <select
                id="edit-visit-type"
                {...register('visitType', { required: true })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {VISIT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-phone"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Phone Number
              </label>
              <input
                id="edit-phone"
                type="tel"
                {...register('phone', {
                  required: 'Phone number is required.',
                  pattern: {
                    value: /^[+\d][\d\s-]{7,15}$/,
                    message: 'Enter a valid phone number.',
                  },
                })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-notes"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Notes (Optional)
            </label>
            <textarea
              id="edit-notes"
              rows={3}
              {...register('notes', {
                maxLength: {
                  value: 300,
                  message: 'Notes must be 300 characters or fewer.',
                },
              })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {errors.notes && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.notes.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
