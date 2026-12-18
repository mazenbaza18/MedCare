import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEFAULT_PROFILE = {
  fullName: 'Mohamed Ali',
  email: 'mohamed.ali@example.com',
  phone: '01012345678',
  dateOfBirth: '2001-05-14',
  bloodType: 'O+',
  preferredSpecialty: 'All',
  medicalNotes: 'No known drug allergies.',
};

/**
 * Global Zustand store for cross-page state only:
 * - favorite doctor IDs
 * - theme preference (light / dark)
 * - patient profile defaults (used to pre-fill booking form)
 * - selected specialty filter (shared between Home, Profile, and Doctors)
 *
 * Local UI state (modals, form inputs, loading/error flags) intentionally stays inside components.
 */
export const useAppStore = create(
  persist(
    (set) => ({
      // Theme
      theme: 'light',
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme }),

      // Favorite doctors
      favorites: ['1', '3'],
      toggleFavorite: (doctorId) =>
        set((state) => {
          const id = String(doctorId);
          const exists = state.favorites.includes(id);
          return {
            favorites: exists
              ? state.favorites.filter((item) => item !== id)
              : [...state.favorites, id],
          };
        }),
      clearFavorites: () => set({ favorites: [] }),

      // Selected specialty filter
      selectedSpecialty: 'All',
      setSelectedSpecialty: (specialty) =>
        set({ selectedSpecialty: specialty }),

      // Patient profile
      profile: DEFAULT_PROFILE,
      updateProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),
      resetProfile: () => set({ profile: DEFAULT_PROFILE }),
    }),
    {
      name: 'medcare-app-store',
    }
  )
);
