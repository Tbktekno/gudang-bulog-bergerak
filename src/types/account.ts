export type AccountRole = 'kagud' | 'admin';

/**
 * Akun yang dikelola dari halaman Pengaturan > Kelola Akun.
 * Data profil tersimpan di Firestore `admins/{uid}`, sedangkan kredensial
 * login (email & kata sandi) dikelola oleh Firebase Authentication.
 */
export interface ManagedAccount {
  uid: string;
  name: string;
  email: string;
  role: AccountRole;
  warehouse: string;
  disabled: boolean;
  createdAt: string | null;
  lastSignInAt: string | null;
  isCurrentUser: boolean;
}

export interface AccountMutationPayload {
  name: string;
  email: string;
  /** Opsional saat edit: kosongkan bila kata sandi tidak diubah. */
  password?: string;
}
