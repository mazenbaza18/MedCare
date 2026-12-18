import { AlertCircle, RefreshCw } from 'lucide-react';

export function DoctorCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start gap-4">
        <div className="skeleton h-16 w-16 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-20 rounded-full" />
          <div className="skeleton h-5 w-3/4 rounded-md" />
          <div className="skeleton h-3 w-1/2 rounded-md" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton h-3 w-full rounded-md" />
        <div className="skeleton h-3 w-5/6 rounded-md" />
      </div>
      <div className="mt-4 flex justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="skeleton h-3 w-16 rounded-md" />
        <div className="skeleton h-3 w-12 rounded-md" />
        <div className="skeleton h-3 w-16 rounded-md" />
      </div>
      <div className="mt-4 flex gap-2">
        <div className="skeleton h-9 flex-1 rounded-xl" />
        <div className="skeleton h-9 flex-1 rounded-xl" />
      </div>
    </div>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="skeleton h-12 w-12 rounded-xl" />
          <div className="space-y-2">
            <div className="skeleton h-5 w-44 rounded-md" />
            <div className="skeleton h-3 w-28 rounded-md" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-7 w-28 rounded-lg" />
          <div className="skeleton h-7 w-20 rounded-lg" />
        </div>
      </div>
      <div className="mt-4 grid gap-2 border-y border-slate-100 py-3 dark:border-slate-800 sm:grid-cols-3">
        <div className="skeleton h-3 w-28 rounded-md" />
        <div className="skeleton h-3 w-36 rounded-md" />
        <div className="skeleton h-3 w-24 rounded-md" />
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <div className="skeleton h-8 w-28 rounded-lg" />
        <div className="skeleton h-8 w-20 rounded-lg" />
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600 dark:border-teal-900 dark:border-t-teal-400" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading page...
        </p>
      </div>
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon, title, message, action }) {
  const IconComponent = icon;
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/60">
      {IconComponent && (
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <IconComponent className="h-6 w-6" />
        </div>
      )}
      <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {message}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
