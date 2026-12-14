import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  OperationType,
  testFirebaseConnection,
} from '@/config/firebase';
import {
  ACTIVE_WAREHOUSE_NAME,
  INITIAL_NOTIFICATIONS,
  MOCK_REPORTS,
} from '@/data/mockReports';
import {
  AppStateContext,
  type AppStateContextValue,
  type LoginResult,
} from '@/hooks/useAppState';
import {
  AUTH_SESSION_TTL_MINUTES,
  clearStoredAuthSession,
  readStoredAuthSession,
  writeStoredAuthSession,
  type StoredAuthSession,
} from '@/services/authSession';
import type {
  AuthUser,
  Report,
  SimulatedNotification,
  VerificationPayload,
} from '@/types/report';

const DEMO_KAGUD_USER: AuthUser = {
  id: 'USR-KAGUD-01',
  name: 'H. Ardiansyah',
  username: 'kagud.konawe',
  email: 'kagud@bulog.co.id',
  role: 'Kepala Gudang',
  warehouse: ACTIVE_WAREHOUSE_NAME,
  avatarInitials: 'HA',
};

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'KG';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function mapFirebaseUser(fbUser: FirebaseUser): AuthUser {
  const displayName =
    fbUser.displayName?.trim() ||
    fbUser.email?.split('@')[0] ||
    'Kepala Gudang';
  return {
    id: fbUser.uid,
    name: displayName,
    username: fbUser.email?.split('@')[0] || 'kagud',
    email: fbUser.email || '',
    role: 'Kepala Gudang',
    warehouse: ACTIVE_WAREHOUSE_NAME,
    avatarInitials: computeInitials(displayName),
  };
}

function buildNotificationsFromReports(
  reports: Report[],
): SimulatedNotification[] {
  return reports
    .filter((report) => report.status === 'pending')
    .slice(0, 8)
    .map((report) => ({
      id: `NTF-${report.id}`,
      title: `Laporan Baru ${report.id}`,
      description: `${report.title} · ${report.location}`,
      timestamp: report.createdAt,
      read: false,
      reportId: report.id,
      priority: report.submittedPriority,
    }));
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [initialSession] = useState<StoredAuthSession | null>(() =>
    isFirebaseConfigured ? null : readStoredAuthSession(),
  );
  const [user, setUser] = useState<AuthUser | null>(
    initialSession?.user ?? null,
  );
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(
    initialSession?.expiresAt ?? null,
  );
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [reports, setReports] = useState<Report[]>(() =>
    isFirebaseConfigured ? [] : MOCK_REPORTS,
  );
  const [notifications, setNotifications] = useState<SimulatedNotification[]>(
    () => (isFirebaseConfigured ? [] : INITIAL_NOTIFICATIONS),
  );
  const notificationsBootstrappedRef = useRef(false);
  const authActionInProgressRef = useRef(false);
  const [backendSyncError, setBackendSyncError] = useState<string | null>(null);

  const resetLocalState = useCallback(() => {
    setFirebaseUser(null);
    setReports(isFirebaseConfigured ? [] : MOCK_REPORTS);
    setNotifications(isFirebaseConfigured ? [] : INITIAL_NOTIFICATIONS);
    notificationsBootstrappedRef.current = false;
    setUser(null);
    setSessionExpiresAt(null);
  }, []);

  const logout = useCallback(() => {
    clearStoredAuthSession();
    if (isFirebaseConfigured && auth) {
      void signOut(auth);
    }
    setSessionNotice(null);
    resetLocalState();
  }, [resetLocalState]);

  const expireSession = useCallback(() => {
    clearStoredAuthSession();
    if (isFirebaseConfigured && auth) {
      void signOut(auth);
    }
    resetLocalState();
    setSessionNotice(
      `Sesi login Anda telah berakhir setelah ${AUTH_SESSION_TTL_MINUTES} menit. Silakan masuk kembali.`,
    );
  }, [resetLocalState]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }
    void testFirebaseConnection();
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);

      if (!fbUser) {
        setSessionExpiresAt(null);
        setUser((current) =>
          current?.id === DEMO_KAGUD_USER.id ? current : null,
        );
        setReports(isFirebaseConfigured ? [] : MOCK_REPORTS);
        setNotifications(isFirebaseConfigured ? [] : INITIAL_NOTIFICATIONS);
        notificationsBootstrappedRef.current = false;
        return;
      }

      if (authActionInProgressRef.current) {
        // Sesi baru sedang dibuat oleh login()/loginWithGoogle().
        return;
      }

      const storedSession = readStoredAuthSession();
      if (!storedSession || storedSession.user.id !== fbUser.uid) {
        // Firebase memulihkan sesi, tetapi token 30 menit sudah tidak valid.
        expireSession();
        return;
      }

      setUser(mapFirebaseUser(fbUser));
      setSessionExpiresAt(storedSession.expiresAt);
    });

    return () => unsubscribe();
  }, [expireSession]);

  useEffect(() => {
    if (!user || !sessionExpiresAt) {
      return;
    }

    const checkExpiry = () => {
      if (Date.now() >= sessionExpiresAt) {
        expireSession();
      }
    };

    checkExpiry();

    const timeoutId = window.setTimeout(
      checkExpiry,
      Math.max(0, sessionExpiresAt - Date.now()),
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkExpiry();
      }
    };

    window.addEventListener('focus', checkExpiry);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('focus', checkExpiry);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user, sessionExpiresAt, expireSession]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !firebaseUser) {
      return;
    }

    const reportsQuery = query(
      collection(db, 'reports'),
      orderBy('createdAt', 'desc'),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      reportsQuery,
      (snapshot) => {
        setBackendSyncError(null);
        const liveReports = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<Report, 'id'> & { id?: string };
          return {
            ...data,
            id: data.id || docSnap.id,
          } as Report;
        });
        setReports(liveReports);
        if (!notificationsBootstrappedRef.current) {
          setNotifications(buildNotificationsFromReports(liveReports));
          notificationsBootstrappedRef.current = true;
        }
      },
      (error) => {
        const message = error instanceof Error ? error.message : String(error);
        console.error(
          'Firestore Error:',
          JSON.stringify({
            error: message,
            operationType: OperationType.LIST,
            path: 'reports',
          }),
        );
        setBackendSyncError(
          'Gagal menyinkronkan koleksi laporan Firestore. Pastikan aturan keamanan & akun admin sudah dikonfigurasi.',
        );
      },
    );

    return () => unsubscribe();
  }, [firebaseUser]);

  const login = useCallback(
    async (
      identifier: string,
      password: string,
      rememberMe: boolean,
    ): Promise<LoginResult> => {
      setSessionNotice(null);
      const normalizedIdentifier = identifier.trim().toLowerCase();
      const validIdentifiers = [
        DEMO_KAGUD_USER.email.toLowerCase(),
        DEMO_KAGUD_USER.username.toLowerCase(),
      ];
      const isDemoCredentials =
        validIdentifiers.includes(normalizedIdentifier) &&
        password === 'gbb2026';

      if (isFirebaseConfigured && auth) {
        authActionInProgressRef.current = true;
        try {
          const email = identifier.trim();
          const credential = await signInWithEmailAndPassword(
            auth,
            email,
            password,
          );
          const mappedUser = mapFirebaseUser(credential.user);
          const session = writeStoredAuthSession(mappedUser, rememberMe);
          setUser(mappedUser);
          setSessionExpiresAt(session.expiresAt);
          return { success: true };
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Gagal masuk ke Firebase.';

          if (
            message.includes('auth/invalid-credential') ||
            message.includes('auth/wrong-password') ||
            message.includes('auth/user-not-found')
          ) {
            return {
              success: false,
              error: 'Email atau kata sandi Firebase tidak sesuai.',
            };
          }
          if (
            message.includes('auth/configuration-not-found') ||
            message.includes('CONFIGURATION_NOT_FOUND')
          ) {
            return {
              success: false,
              error:
                'Firebase Authentication belum diaktifkan pada project ini. Aktifkan di Firebase Console terlebih dahulu.',
            };
          }
          return {
            success: false,
            error:
              'Gagal melakukan autentikasi Firebase. Periksa kredensial Anda.',
          };
        } finally {
          authActionInProgressRef.current = false;
        }
      }

      await new Promise((resolve) => window.setTimeout(resolve, 420));

      if (!isDemoCredentials) {
        return {
          success: false,
          error:
            'Username/email atau kata sandi lokal tidak sesuai. Periksa informasi bantuan login di bawah.',
        };
      }

      const session = writeStoredAuthSession(DEMO_KAGUD_USER, rememberMe);
      setUser(DEMO_KAGUD_USER);
      setSessionExpiresAt(session.expiresAt);
      return { success: true };
    },
    [],
  );

  const loginWithGoogle = useCallback(async (): Promise<LoginResult> => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      return {
        success: false,
        error:
          'Firebase belum dikonfigurasi pada environment. Isi VITE_FIREBASE_* di .env terlebih dahulu.',
      };
    }

    setSessionNotice(null);
    authActionInProgressRef.current = true;
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const mappedUser = mapFirebaseUser(credential.user);
      // Firebase mempertahankan sesi lintas tab, jadi penanda masa berlaku
      // disimpan di localStorage agar konsisten di semua tab.
      const session = writeStoredAuthSession(mappedUser, true);
      setUser(mappedUser);
      setSessionExpiresAt(session.expiresAt);
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('auth/popup-closed-by-user')) {
        return {
          success: false,
          error: 'Proses masuk dengan Google dibatalkan.',
        };
      }
      return {
        success: false,
        error: 'Gagal masuk dengan akun Google Firebase.',
      };
    } finally {
      authActionInProgressRef.current = false;
    }
  }, []);

  const getReportById = useCallback(
    (id: string) => reports.find((item) => item.id === id),
    [reports],
  );

  const verifyReport = useCallback(
    (reportId: string, payload: VerificationPayload): Report | null => {
      const currentReport = reports.find((item) => item.id === reportId);
      if (!currentReport) {
        return null;
      }

      const nowIso = new Date().toISOString();
      const verifierName = user?.name ?? DEMO_KAGUD_USER.name;
      const isApproved = payload.decision === 'approve';
      const requestedBonus =
        isApproved && currentReport.fieldAction === 'resolved'
          ? Math.min(100, Math.max(0, payload.bonusPoints))
          : 0;
      const basePoints = Math.min(100, Math.max(0, payload.basePoints));
      const awardedPoints = isApproved
        ? Math.min(100, basePoints + requestedBonus)
        : 0;
      const fieldBonusPoints = Math.min(requestedBonus, awardedPoints);

      const updatedReport: Report = {
        ...currentReport,
        status: isApproved ? 'approved' : 'rejected',
        verifiedPriority: payload.verifiedPriority,
        impact: payload.impact,
        points: awardedPoints,
        fieldBonusPoints,
        verificationNote: payload.verificationNote.trim(),
        followUpAction: payload.followUpAction,
        verifiedAt: nowIso,
        verifiedBy: verifierName,
      };

      setReports((prev) =>
        prev.map((item) => (item.id === reportId ? updatedReport : item)),
      );

      if (isFirebaseConfigured && db && auth?.currentUser) {
        const updatePayload: Record<string, unknown> = {
          status: updatedReport.status,
          verifiedPriority: payload.verifiedPriority,
          impact: payload.impact,
          points: awardedPoints,
          fieldBonusPoints,
          verificationNote: updatedReport.verificationNote,
          followUpAction: payload.followUpAction,
          verifiedAt: nowIso,
          verifiedBy: verifierName,
        };

        void updateDoc(doc(db, 'reports', reportId), updatePayload).catch(
          (error) => {
            console.error(
              'Firestore Error:',
              JSON.stringify({
                error: error instanceof Error ? error.message : String(error),
                operationType: OperationType.UPDATE,
                path: `reports/${reportId}`,
              }),
            );
            setBackendSyncError(
              `Gagal menyimpan verifikasi ${reportId} ke Firestore.`,
            );
          },
        );
      }

      setNotifications((prev) => [
        {
          id: `NTF-${Date.now()}`,
          title:
            payload.decision === 'approve'
              ? `Laporan ${updatedReport.id} Disetujui`
              : `Laporan ${updatedReport.id} Ditolak`,
          description:
            payload.decision === 'approve'
              ? `Prioritas ditetapkan ke ${
                  payload.verifiedPriority === 'emergency'
                    ? 'Darurat'
                    : payload.verifiedPriority === 'high'
                      ? 'Tinggi'
                      : payload.verifiedPriority === 'medium'
                        ? 'Sedang'
                        : 'Rendah'
                } dengan ${awardedPoints} poin${
                  fieldBonusPoints > 0
                    ? ` (termasuk bonus dari Kagud +${fieldBonusPoints})`
                    : ''
                }.`
              : `Catatan penolakan telah disimpan untuk laporan "${updatedReport.title}".`,
          timestamp: nowIso,
          read: false,
          reportId: updatedReport.id,
          priority: payload.verifiedPriority,
        },
        ...prev,
      ]);

      return updatedReport;
    },
    [user, reports],
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, read: true } : item,
      ),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const value = useMemo<AppStateContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBackendConnected: isFirebaseConfigured,
      backendSyncError,
      sessionNotice,
      reports,
      notifications,
      unreadNotificationCount,
      login,
      loginWithGoogle,
      logout,
      getReportById,
      verifyReport,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      user,
      backendSyncError,
      sessionNotice,
      reports,
      notifications,
      unreadNotificationCount,
      login,
      loginWithGoogle,
      logout,
      getReportById,
      verifyReport,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}
