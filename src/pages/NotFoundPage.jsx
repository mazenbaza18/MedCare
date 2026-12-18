import { Link } from 'react-router-dom';
import { Home, Search, Stethoscope } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="animate-fade-up mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
        <Stethoscope className="h-8 w-8" />
      </div>
      <p className="mt-5 font-display text-6xl font-extrabold tracking-tight text-teal-600 dark:text-teal-400">
        404
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        The clinic page you&apos;re looking for doesn&apos;t exist or may have
        been moved. Let&apos;s get you back to the right place.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition-colors hover:bg-teal-700"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Search className="h-4 w-4" />
          Find Doctors
        </Link>
      </div>
    </div>
  );
}
