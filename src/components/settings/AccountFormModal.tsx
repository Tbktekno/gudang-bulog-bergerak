import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  UserRound,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  createManagedAccount,
  updateManagedAccount,
} from '@/services/accountService';
import type { ManagedAccount } from '@/types/account';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;

interface AccountFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  account: ManagedAccount | null;
  onClose: () => void;
  onSaved: (account: ManagedAccount, mode: 'create' | 'edit') => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function AccountFormModal({
  open,
  mode,
  account,
  onClose,
  onSaved,
}: AccountFormModalProps) {
  const isEditing = mode === 'edit';
  const [name, setName] = useState(isEditing ? (account?.name ?? '') : '');
  const [email, setEmail] = useState(isEditing ? (account?.email ?? '') : '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Nama lengkap minimal 2 karakter.';
    } else if (trimmedName.length > 100) {
      nextErrors.name = 'Nama lengkap maksimal 100 karakter.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email wajib diisi.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Format alamat email tidak valid.';
    }

    if (!isEditing && !password) {
      nextErrors.password = 'Kata sandi wajib diisi untuk akun baru.';
    } else if (password && password.length < PASSWORD_MIN_LENGTH) {
      nextErrors.password = `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.`;
    } else if (password.length > 128) {
      nextErrors.password = 'Kata sandi maksimal 128 karakter.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!validateForm()) {
      return;
    }

    if (isEditing && !account) {
      setFormError('Akun yang akan diubah tidak ditemukan.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        ...(password ? { password } : {}),
      };

      const saved =
        isEditing && account
          ? await updateManagedAccount(account.uid, payload)
          : await createManagedAccount(payload);

      onSaved(saved, mode);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan data akun. Coba lagi.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEditing ? 'Edit Akun' : 'Tambah Akun Baru'}
      description={
        isEditing
          ? `Perbarui data akses untuk ${account?.email ?? 'akun ini'}.`
          : 'Akun baru langsung dapat masuk memakai email dan kata sandi yang dibuat.'
      }
      footer={
        <>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            type="submit"
            form="account-form"
            isLoading={isSubmitting}
            loadingText={isEditing ? 'Menyimpan...' : 'Membuat akun...'}
          >
            {isEditing ? 'Simpan Perubahan' : 'Tambah Akun'}
          </Button>
        </>
      }
    >
      <form
        id="account-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{formError}</span>
          </div>
        ) : null}

        <Input
          id="account-name"
          label="Nama Lengkap"
          placeholder="Contoh: H. Ardiansyah"
          value={name}
          onChange={(event) => setName(event.target.value)}
          leftIcon={<UserRound className="h-4 w-4" aria-hidden="true" />}
          error={errors.name}
          required
          maxLength={100}
          autoComplete="name"
        />

        <Input
          id="account-email"
          type="email"
          label="Email"
          placeholder="nama@bulog.co.id"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
          error={errors.email}
          helperText={
            isEditing
              ? 'Email dipakai untuk login. Perubahan berlaku pada login berikutnya.'
              : 'Email ini akan menjadi username untuk masuk ke sistem.'
          }
          required
          maxLength={160}
          autoComplete="email"
        />

        <Input
          id="account-password"
          type={showPassword ? 'text' : 'password'}
          label={isEditing ? 'Kata Sandi Baru' : 'Kata Sandi'}
          placeholder={
            isEditing
              ? 'Kosongkan jika tidak diubah'
              : `Minimal ${PASSWORD_MIN_LENGTH} karakter`
          }
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          leftIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-dark/55 transition-colors hover:bg-background hover:text-neutral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          error={errors.password}
          helperText={
            isEditing
              ? 'Kosongkan bila tidak ingin mengganti kata sandi akun ini.'
              : `Gunakan minimal ${PASSWORD_MIN_LENGTH} karakter yang sulit ditebak.`
          }
          required={!isEditing}
          maxLength={128}
          autoComplete="new-password"
        />

        <p className="rounded-xl border border-border bg-background/70 px-3 py-2.5 text-[11px] leading-relaxed text-neutral-dark/60">
          Kata sandi dikelola Firebase Authentication dan tidak dapat dilihat
          kembali setelah disimpan. Pastikan hanya diberikan kepada pemilik
          akun.
        </p>
      </form>
    </Modal>
  );
}
