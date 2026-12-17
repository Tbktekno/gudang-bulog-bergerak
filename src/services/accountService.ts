import { auth, isFirebaseConfigured } from '@/config/firebase';
import type { AccountMutationPayload, ManagedAccount } from '@/types/account';

export class AccountApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'AccountApiError';
    this.status = status;
  }
}

const ACCOUNTS_ENDPOINT = '/api/accounts';

interface AccountsResponse {
  accounts: ManagedAccount[];
}

interface AccountResponse {
  account: ManagedAccount;
}

interface DeleteAccountResponse {
  deletedUid: string;
}

async function getAuthToken(): Promise<string> {
  if (!isFirebaseConfigured || !auth) {
    throw new AccountApiError(
      'Firebase Authentication belum dikonfigurasi pada environment ini.',
    );
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new AccountApiError(
      'Sesi login tidak ditemukan. Silakan masuk kembali.',
      401,
    );
  }

  try {
    return await currentUser.getIdToken();
  } catch {
    throw new AccountApiError(
      'Gagal memperbarui token login. Periksa koneksi Anda lalu coba lagi.',
      401,
    );
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(path, { ...init, headers });
  } catch {
    throw new AccountApiError(
      'Tidak dapat menghubungi server GBB. Pastikan backend sedang berjalan.',
    );
  }

  const data = (await response.json().catch(() => null)) as {
    error?: string;
  } | null;

  if (!response.ok) {
    throw new AccountApiError(
      data?.error ?? 'Permintaan kelola akun gagal diproses.',
      response.status,
    );
  }

  return data as T;
}

export async function fetchManagedAccounts(): Promise<ManagedAccount[]> {
  const data = await request<AccountsResponse>(ACCOUNTS_ENDPOINT);
  return data.accounts;
}

export async function createManagedAccount(
  payload: AccountMutationPayload,
): Promise<ManagedAccount> {
  const data = await request<AccountResponse>(ACCOUNTS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.account;
}

export async function updateManagedAccount(
  uid: string,
  payload: AccountMutationPayload,
): Promise<ManagedAccount> {
  const data = await request<AccountResponse>(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(uid)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return data.account;
}

export async function deleteManagedAccount(uid: string): Promise<void> {
  await request<DeleteAccountResponse>(
    `${ACCOUNTS_ENDPOINT}/${encodeURIComponent(uid)}`,
    { method: 'DELETE' },
  );
}
