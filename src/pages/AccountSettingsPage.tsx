import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AccountFormModal } from '@/components/settings/AccountFormModal';
import { AccountTable } from '@/components/settings/AccountTable';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { isFirebaseConfigured } from '@/config/firebase';
import {
  deleteManagedAccount,
  fetchManagedAccounts,
} from '@/services/accountService';
import type { ManagedAccount } from '@/types/account';
import { cn } from '@/utils/cn';

function StatCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-dark">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-dark/50">
          {label}
        </p>
        <p className="font-display text-lg font-bold leading-tight text-neutral-dark">
          {value}
        </p>
        <p className="truncate text-[11px] text-neutral-dark/55">{helper}</p>
      </div>
    </div>
  );
}

export function AccountSettingsPage() {
  const canManage = isFirebaseConfigured;
  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [isLoading, setIsLoading] = useState(canManage);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [formSession, setFormSession] = useState(0);
  const [editingAccount, setEditingAccount] = useState<ManagedAccount | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ManagedAccount | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadAccounts = useCallback(async () => {
    if (!canManage) {
      setAccounts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await fetchManagedAccounts();
      setAccounts(result);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Gagal memuat daftar akun. Coba lagi.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    if (!canManage) {
      return;
    }

    let cancelled = false;

    const loadInitialAccounts = async () => {
      try {
        const result = await fetchManagedAccounts();
        if (!cancelled) {
          setAccounts(result);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Gagal memuat daftar akun. Coba lagi.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialAccounts();

    return () => {
      cancelled = true;
    };
  }, [canManage]);

  useEffect(() => {
    if (!successNotice) {
      return;
    }

    const timeoutId = window.setTimeout(() => setSuccessNotice(null), 6000);
    return () => window.clearTimeout(timeoutId);
  }, [successNotice]);

  const filteredAccounts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return accounts;
    }

    return accounts.filter(
      (account) =>
        account.name.toLowerCase().includes(keyword) ||
        account.email.toLowerCase().includes(keyword),
    );
  }, [accounts, search]);

  const stats = useMemo(
    () => ({
      total: accounts.length,
      active: accounts.filter((account) => !account.disabled).length,
      neverSignedIn: accounts.filter((account) => !account.lastSignInAt).length,
    }),
    [accounts],
  );

  const handleOpenCreate = () => {
    setEditingAccount(null);
    setFormSession((prev) => prev + 1);
    setModalMode('create');
  };

  const handleOpenEdit = (account: ManagedAccount) => {
    setEditingAccount(account);
    setFormSession((prev) => prev + 1);
    setModalMode('edit');
  };

  const handleCloseForm = () => {
    setModalMode(null);
    setEditingAccount(null);
  };

  const handleSaved = (account: ManagedAccount, mode: 'create' | 'edit') => {
    handleCloseForm();
    setSuccessNotice(
      mode === 'create'
        ? `Akun ${account.name} berhasil dibuat.`
        : `Data akun ${account.name} berhasil diperbarui.`,
    );
    void loadAccounts();
  };

  const handleOpenDelete = (account: ManagedAccount) => {
    if (account.isCurrentUser) {
      return;
    }
    setDeleteError(null);
    setDeleteTarget(account);
  };

  const handleCloseDelete = () => {
    if (isDeleting) {
      return;
    }
    setDeleteTarget(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    const targetName = deleteTarget.name;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteManagedAccount(deleteTarget.uid);
      setDeleteTarget(null);
      setSuccessNotice(`Akun ${targetName} berhasil dihapus.`);
      await loadAccounts();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Gagal menghapus akun. Coba lagi.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="flex items-center gap-2 text-xs font-medium text-primary-dark">
            <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Pengaturan &amp; Keamanan
          </p>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-dark sm:text-2xl">
            Kelola Akun Pengguna
          </h2>
          <p className="text-sm text-neutral-dark/70">
            Tambah, ubah, atau hapus akun Kepala Gudang yang dapat mengakses
            dashboard GBB.
          </p>
        </div>

        <Button
          leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
          onClick={handleOpenCreate}
          disabled={!canManage}
          className="shrink-0 self-start sm:self-center"
        >
          Tambah Akun
        </Button>
      </section>

      {/* Mode & status notices */}
      {!canManage ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <span>
            Mode simulasi: Firebase Authentication belum dikonfigurasi. Isi
            variabel <code>VITE_FIREBASE_*</code> pada <code>.env</code>, lalu
            restart aplikasi untuk mengaktifkan kelola akun.
          </span>
        </div>
      ) : null}

      {successNotice ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span>{successNotice}</span>
        </div>
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-xs font-medium text-red-900">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
              aria-hidden="true"
            />
            <span>{loadError}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadAccounts()}
            disabled={isLoading}
            className="shrink-0 self-start sm:self-auto"
          >
            Coba Lagi
          </Button>
        </div>
      ) : null}

      {/* Ringkasan */}
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          label="Total Akun"
          value={stats.total}
          helper="Akun Kagud terdaftar"
        />
        <StatCard
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          label="Akun Aktif"
          value={stats.active}
          helper="Dapat masuk ke sistem"
        />
        <StatCard
          icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
          label="Belum Pernah Masuk"
          value={stats.neverSignedIn}
          helper="Akun baru atau belum dipakai"
        />
      </div>

      {/* Daftar akun */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Daftar Akun</CardTitle>
            <CardDescription>
              {isLoading
                ? 'Memuat akun...'
                : `${filteredAccounts.length} dari ${accounts.length} akun ditampilkan.`}
            </CardDescription>
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-dark/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama atau email..."
                aria-label="Cari akun berdasarkan nama atau email"
                className="min-h-[42px] w-full rounded-xl border border-border bg-surface py-2 pl-10 pr-3.5 text-sm text-neutral-dark transition-colors placeholder:text-neutral-dark/40 focus:border-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadAccounts()}
              disabled={isLoading || !canManage}
              aria-label="Muat ulang daftar akun"
              title="Muat ulang daftar akun"
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-neutral-dark/65 transition-colors hover:bg-background hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={cn('h-4 w-4', isLoading && 'animate-spin')}
                aria-hidden="true"
              />
            </button>
          </div>
        </CardHeader>

        <CardContent className="p-0 sm:p-0">
          <AccountTable
            accounts={filteredAccounts}
            isLoading={isLoading}
            hasSearch={search.trim().length > 0}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
            onResetSearch={() => setSearch('')}
          />
        </CardContent>
      </Card>

      {/* Catatan keamanan */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-neutral-dark/65">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-primary-dark"
          aria-hidden="true"
        />
        <p>
          Kata sandi disimpan dan dikelola sepenuhnya oleh Firebase
          Authentication. Kata sandi lama tidak dapat ditampilkan kembali,
          termasuk oleh administrator. Gunakan tombol edit untuk menetapkan kata
          sandi baru bila diperlukan.
        </p>
      </div>

      <AccountFormModal
        key={formSession}
        open={modalMode !== null}
        mode={modalMode === 'edit' ? 'edit' : 'create'}
        account={editingAccount}
        onClose={handleCloseForm}
        onSaved={handleSaved}
      />

      <Modal
        open={deleteTarget !== null}
        onClose={handleCloseDelete}
        title="Hapus Akun"
        description="Tindakan ini tidak dapat dibatalkan."
        footer={
          <>
            <Button
              variant="outline"
              onClick={handleCloseDelete}
              disabled={isDeleting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleConfirmDelete()}
              isLoading={isDeleting}
              loadingText="Menghapus..."
            >
              Hapus Akun
            </Button>
          </>
        }
      >
        {deleteTarget ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-900">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <p>
                Akun <strong>{deleteTarget.name}</strong> ({deleteTarget.email})
                akan dihapus permanen dari Firebase Authentication dan tidak
                dapat masuk lagi ke sistem.
              </p>
            </div>

            {deleteError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
              >
                {deleteError}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
