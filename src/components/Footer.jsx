import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Stethoscope } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-slate-900 dark:text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                <Stethoscope className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold">
                Med<span className="text-teal-600 dark:text-teal-400">Care</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Simple, fast, and reliable medical appointment booking across our
              clinic branches in Menoufia.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>
                <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors"
                  className="hover:text-teal-600 dark:hover:text-teal-400"
                >
                  Find Doctors
                </Link>
              </li>
              <li>
                <Link
                  to="/book"
                  className="hover:text-teal-600 dark:hover:text-teal-400"
                >
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link
                  to="/appointments"
                  className="hover:text-teal-600 dark:hover:text-teal-400"
                >
                  My Appointments
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Specialties
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>Cardiology</li>
              <li>Dermatology</li>
              <li>Pediatrics</li>
              <li>Orthopedics &amp; Neurology</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Clinic Contact
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                Shebin El-Kom, Menoufia, Egypt
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                +20 48 223 4500
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                care@medcare-clinic.eg
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 dark:border-slate-800 sm:flex-row">
          <p>© {new Date().getFullYear()} MedCare Clinic. All rights reserved.</p>
          <p>ITI Menofya • DotNet Belts T25/26 • React Project</p>
        </div>
      </div>
    </footer>
  );
}
