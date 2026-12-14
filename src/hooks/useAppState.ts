import { createContext, useContext } from 'react';
import type {
  AuthUser,
  Report,
  SimulatedNotification,
  VerificationPayload,
} from '@/types/report';

export interface LoginResult {
  success: boolean;
  error?: string;
}

export interface AppStateContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isBackendConnected: boolean;
  backendSyncError: string | null;
  /** Pesan sistem saat sesi login berakhir otomatis (30 menit). */
  sessionNotice: string | null;
  reports: Report[];
  notifications: SimulatedNotification[];
  unreadNotificationCount: number;
  login: (
    identifier: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<LoginResult>;
  loginWithGoogle: () => Promise<LoginResult>;
  logout: () => void;
  getReportById: (id: string) => Report | undefined;
  verifyReport: (
    reportId: string,
    payload: VerificationPayload,
  ) => Report | null;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
}

export const AppStateContext = createContext<AppStateContextValue | null>(null);

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState harus digunakan di dalam AppStateProvider.');
  }
  return ctx;
}
