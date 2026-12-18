import { Suspense, useEffect } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAppStore } from '../stores/useAppStore';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PageLoader } from '../components/StateViews';

export default function MainLayout() {
  const theme = useAppStore((state) => state.theme);

  // Sync Tailwind dark mode class with Zustand store
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ScrollRestoration />
      <Toaster
        position="top-right"
        richColors
        theme={theme === 'dark' ? 'dark' : 'light'}
        closeButton
      />
    </div>
  );
}
