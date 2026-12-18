import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  Pencil,
  Phone,
  Trash2,
} from 'lucide-react';
import { STATUS_STYLES, formatDate } from '../utils/formatters';
import DoctorAvatar from './DoctorAvatar';

export default function AppointmentCard({
  appointment,
  doctor,
  onEdit,
  onDelete,
  onMarkCompleted,
  isUpdating = false,
}) {
  const statusClass = STATUS_STYLES[appointment.status] || STATUS_STYLES.Upcoming;
  const isCompleted = appointment.status === 'Completed';

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <DoctorAvatar
            src={doctor?.image}
            name={doctor?.name || 'Doctor'}
            accent={doctor?.accent || 'teal'}
            size="sm"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={doctor ? `/doctors/${doctor.id}` : '/doctors'}
                className="font-display text-base font-bold text-slate-900 hover:text-teal-600 dark:text-white dark:hover:text-teal-400"
              >
                {doctor?.name || 'Clinic Specialist'}
              </Link>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusClass}`}
              >
                {appointment.status}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-teal-700 dark:text-teal-400">
              {doctor?.specialty || 'General Medicine'} · {appointment.visitType}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-slate-800">
            <Calendar className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            {formatDate(appointment.date)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-slate-800">
            <Clock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            {appointment.time}
          </span>
        </div>
      </div>

      <div className="grid gap-2 border-y border-slate-100 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300 sm:grid-cols-3">
        <div>
          <span className="text-slate-400">Patient: </span>
          <strong className="font-semibold text-slate-800 dark:text-slate-100">
            {appointment.patientName}
          </strong>
        </div>
        <div className="flex items-center gap-1.5 truncate">
          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{appointment.email}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{appointment.phone}</span>
        </div>
      </div>

      {appointment.notes && (
        <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <p>{appointment.notes}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {!isCompleted && onMarkCompleted && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onMarkCompleted(appointment)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-500/30 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark Completed
          </button>
        )}
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onEdit(appointment)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-teal-700 dark:hover:bg-teal-500/10 dark:hover:text-teal-300"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit / Reschedule
        </button>
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onDelete(appointment)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Cancel
        </button>
      </div>
    </article>
  );
}
