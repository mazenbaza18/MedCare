import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

// Route-level lazy loading for better initial bundle performance
const HomePage = lazy(() => import('../pages/HomePage'));
const DoctorsPage = lazy(() => import('../pages/DoctorsPage'));
const DoctorDetailsPage = lazy(() => import('../pages/DoctorDetailsPage'));
const BookAppointmentPage = lazy(() => import('../pages/BookAppointmentPage'));
const AppointmentsPage = lazy(() => import('../pages/AppointmentsPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'doctors', element: <DoctorsPage /> },
      { path: 'doctors/:id', element: <DoctorDetailsPage /> },
      { path: 'book', element: <BookAppointmentPage /> },
      { path: 'appointments', element: <AppointmentsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
