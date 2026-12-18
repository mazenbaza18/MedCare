import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, CalendarX, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  appointmentsApi,
  doctorsApi,
  getApiErrorMessage,
} from '../services/api';
import AppointmentCard from '../components/AppointmentCard';
import ConfirmModal from '../components/ConfirmModal';
import RescheduleModal from '../components/RescheduleModal';
import {
  AppointmentCardSkeleton,
  EmptyState,
  ErrorState,
} from '../components/StateViews';

const STATUS_TABS = ['All', 'Upcoming', 'Rescheduled', 'Completed'];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingAppointment, setEditingAppointment] = useState(null);
  const [deletingAppointment, setDeletingAppointment] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [apptsData, docsData] = await Promise.all([
        appointmentsApi.getAll(),
        doctorsApi.getAll(),
      ]);
      setAppointments(apptsData);
      setDoctors(docsData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const doctorMap = useMemo(() => {
    const map = {};
    doctors.forEach((doc) => {
      map[String(doc.id)] = doc;
    });
    return map;
  }, [doctors]);

  const counts = useMemo(() => {
    return {
      All: appointments.length,
      Upcoming: appointments.filter((a) => a.status === 'Upcoming').length,
      Rescheduled: appointments.filter((a) => a.status === 'Rescheduled')
        .length,
      Completed: appointments.filter((a) => a.status === 'Completed').length,
    };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return [...appointments]
      .filter((item) => {
        const matchesStatus =
          activeTab === 'All' || item.status === activeTab;
        const doctor = doctorMap[String(item.doctorId)];
        const matchesSearch =
          !term ||
          item.patientName.toLowerCase().includes(term) ||
          (item.notes || '').toLowerCase().includes(term) ||
          (doctor?.name || '').toLowerCase().includes(term) ||
          (doctor?.specialty || '').toLowerCase().includes(term);
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [appointments, activeTab, searchQuery, doctorMap]);

  const handleSaveEdit = async (id, updatedPayload) => {
    setActionLoading(true);
    try {
      const updated = await appointmentsApi.update(id, updatedPayload);
      setAppointments((prev) =>
        prev.map((item) => (String(item.id) === String(id) ? updated : item))
      );
      setEditingAppointment(null);
      toast.success('Appointment updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update appointment.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkCompleted = async (appointment) => {
    setActionLoading(true);
    try {
      const updated = await appointmentsApi.update(appointment.id, {
        ...appointment,
        status: 'Completed',
      });
      setAppointments((prev) =>
        prev.map((item) =>
          String(item.id) === String(appointment.id) ? updated : item
        )
      );
      toast.success('Appointment marked as completed.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAppointment) return;
    setActionLoading(true);
    try {
      await appointmentsApi.remove(deletingAppointment.id);
      setAppointments((prev) =>
        prev.filter(
          (item) => String(item.id) !== String(deletingAppointment.id)
        )
      );
      toast.success('Appointment cancelled and removed.');
      setDeletingAppointment(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to cancel appointment.'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            Appointment Manager
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            View, reschedule, complete, or cancel your scheduled visits.
          </p>
        </div>

        <Link
          to="/book"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition-colors hover:bg-teal-700"
        >
          <CalendarPlus className="h-4 w-4" />
          New Appointment
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Visits', value: counts.All, tone: 'text-slate-900 dark:text-white' },
          { label: 'Upcoming', value: counts.Upcoming, tone: 'text-teal-600 dark:text-teal-400' },
          { label: 'Rescheduled', value: counts.Rescheduled, tone: 'text-amber-600 dark:text-amber-400' },
          { label: 'Completed', value: counts.Completed, tone: 'text-slate-500 dark:text-slate-300' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
            <p className={`mt-1 font-display text-2xl font-extrabold ${stat.tone}`}>
              {loading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>

        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by doctor or notes..."
            aria-label="Filter appointments"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-9 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Appointments List */}
      <section className="mt-6 space-y-4">
        {loading ? (
          <>
            <AppointmentCardSkeleton />
            <AppointmentCardSkeleton />
            <AppointmentCardSkeleton />
          </>
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : filteredAppointments.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title={
              appointments.length === 0
                ? 'No appointments booked yet'
                : 'No matching appointments'
            }
            message={
              appointments.length === 0
                ? 'Start by choosing a specialist and booking your first clinic visit.'
                : 'Try switching status tabs or clearing your filter text.'
            }
            action={
              appointments.length === 0 ? (
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Book First Appointment
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('All');
                    setSearchQuery('');
                  }}
                  className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  Show All Appointments
                </button>
              )
            }
          />
        ) : (
          filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              doctor={doctorMap[String(appointment.doctorId)]}
              isUpdating={actionLoading}
              onEdit={setEditingAppointment}
              onDelete={setDeletingAppointment}
              onMarkCompleted={handleMarkCompleted}
            />
          ))
        )}
      </section>

      {/* Edit / Reschedule Modal */}
      <RescheduleModal
        appointment={editingAppointment}
        doctors={doctors}
        isSaving={actionLoading}
        onClose={() => setEditingAppointment(null)}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingAppointment)}
        title="Cancel this appointment?"
        message={
          deletingAppointment
            ? `This will permanently remove your appointment with ${
                doctorMap[String(deletingAppointment.doctorId)]?.name ||
                'the doctor'
              } on ${deletingAppointment.date} at ${deletingAppointment.time}.`
            : ''
        }
        confirmLabel="Yes, Cancel Visit"
        cancelLabel="Keep Appointment"
        isLoading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingAppointment(null)}
      />
    </div>
  );
}
