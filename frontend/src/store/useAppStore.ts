import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ProfileDto } from '@/types/profile';

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface AppState {
  user: User | null;
  currentProfile: ProfileDto | null;
  watchlist: string[];
  notifications: Notification[];
  setUser: (user: User | null) => void;
  setCurrentProfile: (profile: ProfileDto | null) => void;
  addToWatchlist: (id: string) => void;
  removeFromWatchlist: (id: string) => void;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      currentProfile: null,
      watchlist: [],
      notifications: [],
      setUser: (user) => set({ user }),
      setCurrentProfile: (profile) => set({ currentProfile: profile }),
      addToWatchlist: (id) =>
        set((state) => ({
          watchlist: state.watchlist.includes(id) ? state.watchlist : [...state.watchlist, id],
        })),
      removeFromWatchlist: (id) =>
        set((state) => ({
          watchlist: state.watchlist.filter((item) => item !== id),
        })),
      setNotifications: (notifications) => set({ notifications }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),
      logout: () => set({ user: null, currentProfile: null, watchlist: [], notifications: [] }),
    }),
    {
      name: 'netflix-storage',
    }
  )
);
