import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
  Loader2,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { AccountRole, ManagedAccount } from '@/types/account';
import { cn } from '@/utils/cn';

interface AccountTableProps {
  accounts: ManagedAccount[];
  isLoading: boolean;
  hasSearch: boolean;
  onEdit: (account: ManagedAccount) => void;
  onDelete: (account: ManagedAccount) => void;
  onResetSearch: () => void;
}

const ROLE_LABEL: Record<AccountRole, string> = {
  kagud: 'Kepala Gudang',
  admin: 'Administrator',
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

function formatAccountDate(value: string | null, withTime: boolean): string {
  if (!value) {
    return 'Belum pernah';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return format(date, withTime ? 'd MMM yyyy, HH:mm' : 'd MMM yyyy', {
    locale: idLocale,
  });
}

function AccountAvatar({ account }: { account: ManagedAccount }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold',
        account.isCurrentUser
          ? 'bg-primary-dark text-accent'
          : 'bg-primary/15 text-primary-dark',
      )}
    >
      {computeInitials(account.name)}
    </span>
  );
}

function RowActions({
  account,
  onEdit,
  onDelete,
}: {
  account: ManagedAccount;
  onEdit: (account: ManagedAccount) => void;
  onDelete: (account: ManagedAccount) => void;
}) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(account)}
        aria-label={`Edit akun ${account.name}`}
        title="Edit akun"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-neutral-dark/60 transition-colors hover:border-border hover:bg-background hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onDelete(account)}
        disabled={account.isCurrentUser}
        aria-label={
          account.isCurrentUser
            ? 'Akun yang sedang digunakan tidak dapat dihapus'
            : `Hapus akun ${account.name}`
        }
        title={
          account.isCurrentUser
            ? 'Akun yang sedang digunakan tidak dapat dihapus'
            : 'Hapus akun'
        }
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-neutral-dark/60 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-transparent disabled:hover:bg-transparent disabled:hover:text-neutral-dark/60"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function AccountBadges({ account }: { account: ManagedAccount }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge
        variant={account.role === 'admin' ? 'info' : 'success'}
        icon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
      >
        {ROLE_LABEL[account.role]}
      </Badge>
      {account.disabled ? <Badge variant="danger">Nonaktif</Badge> : null}
      {account.isCurrentUser ? <Badge variant="primary">Anda</Badge> : null}
    </div>
  );
}

export function AccountTable({
  accounts,
  isLoading,
  hasSearch,
  onEdit,
  onDelete,
  onResetSearch,
}: AccountTableProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
      >
        <Loader2
          className="h-6 w-6 animate-spin text-primary-dark"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-neutral-dark/70">
          Memuat daftar akun...
        </p>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background text-neutral-dark/50">
          {hasSearch ? (
            <Search className="h-5 w-5" aria-hidden="true" />
          ) : (
            <UserRound className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <h3 className="mt-3 font-display text-sm font-semibold text-neutral-dark">
          {hasSearch ? 'Akun Tidak Ditemukan' : 'Belum Ada Akun Terdaftar'}
        </h3>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-dark/65">
          {hasSearch
            ? 'Tidak ada akun yang cocok dengan nama atau email yang dicari. Coba kata kunci lain.'
            : 'Gunakan tombol Tambah Akun untuk membuat akun Kepala Gudang pertama.'}
        </p>
        {hasSearch ? (
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={onResetSearch}
          >
            Reset Pencarian
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <caption className="sr-only">Daftar akun pengguna GBB</caption>
          <thead>
            <tr className="border-b border-border bg-background/60 text-[11px] uppercase tracking-wide text-neutral-dark/55">
              <th scope="col" className="px-5 py-3 font-semibold">
                Akun
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Peran
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Dibuat
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">
                Terakhir Masuk
              </th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {accounts.map((account) => (
              <tr
                key={account.uid}
                className="transition-colors hover:bg-background/60"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <AccountAvatar account={account} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-neutral-dark">
                          {account.name}
                        </p>
                        {account.isCurrentUser ? (
                          <Badge variant="primary">Anda</Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-neutral-dark/60">
                        {account.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="space-y-1">
                    <Badge
                      variant={account.role === 'admin' ? 'info' : 'success'}
                      icon={
                        <ShieldCheck
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      }
                    >
                      {ROLE_LABEL[account.role]}
                    </Badge>
                    <p className="text-[11px] text-neutral-dark/55">
                      {account.warehouse}
                    </p>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-xs text-neutral-dark/70">
                  {formatAccountDate(account.createdAt, false)}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-xs text-neutral-dark/70">
                  {formatAccountDate(account.lastSignInAt, true)}
                </td>
                <td className="px-5 py-3.5">
                  <RowActions
                    account={account}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-border md:hidden">
        {accounts.map((account) => (
          <div key={account.uid} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <AccountAvatar account={account} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-dark">
                    {account.name}
                  </p>
                  <p className="truncate text-xs text-neutral-dark/60">
                    {account.email}
                  </p>
                </div>
              </div>
              <RowActions
                account={account}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>

            <AccountBadges account={account} />

            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-background/70 px-3 py-2.5 text-[11px]">
              <div>
                <dt className="text-neutral-dark/50">Dibuat</dt>
                <dd className="mt-0.5 font-medium text-neutral-dark/80">
                  {formatAccountDate(account.createdAt, false)}
                </dd>
              </div>
              <div>
                <dt className="text-neutral-dark/50">Terakhir masuk</dt>
                <dd className="mt-0.5 font-medium text-neutral-dark/80">
                  {formatAccountDate(account.lastSignInAt, true)}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}
