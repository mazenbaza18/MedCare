import { Link } from 'react-router-dom';
import { Calendar, Clock, Heart, MapPin, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '../stores/useAppStore';
import { formatFee } from '../utils/formatters';
import DoctorAvatar from './DoctorAvatar';

export default function DoctorCard({ doctor }) {
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const isFavorite = favorites.includes(String(doctor.id));

  const handleToggleFavorite = () => {
    toggleFavorite(doctor.id);
    toast.success(
      isFavorite
        ? `Removed ${doctor.name} from favorites`
        : `Saved ${doctor.name} to favorites`
    );
  };

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700">
      <div className="flex items-start gap-4">
        <DoctorAvatar
          src={doctor.image}
          name={doctor.name}
          accent={doctor.accent}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
              {doctor.specialty}
            </span>
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${doctor.name} from favorites`
                  : `Add ${doctor.name} to favorites`
              }
              className={`rounded-full p-1.5 transition-colors ${
                isFavorite
                  ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>

          <Link
            to={`/doctors/${doctor.id}`}
            className="mt-1.5 block truncate font-display text-base font-bold text-slate-900 transition-colors group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-400"
          >
            {doctor.name}
          </Link>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {doctor.title}
          </p>
        </div>
      </div>

      <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {doctor.bio}
      </p>

      <div className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{doctor.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{doctor.availableDays?.join(' · ')}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
        <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{doctor.rating}</span>
          <span className="font-normal text-slate-400">
            ({doctor.reviewsCount})
          </span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          <span>{doctor.experienceYears} yrs</span>
        </div>
        <div className="font-semibold text-teal-700 dark:text-teal-400">
          {formatFee(doctor.consultationFee)}
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Link
          to={`/doctors/${doctor.id}`}
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-teal-700 dark:hover:bg-teal-500/10 dark:hover:text-teal-300"
        >
          View Details
        </Link>
        <Link
          to={`/book?doctorId=${doctor.id}`}
          className="flex-1 rounded-xl bg-teal-600 px-3 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-teal-700"
        >
          Book
        </Link>
      </div>
    </article>
  );
}
