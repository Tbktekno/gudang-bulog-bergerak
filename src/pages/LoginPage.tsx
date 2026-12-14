import {
  AlertCircle,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  Mail,
  Warehouse,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isFirebaseConfigured } from '@/config/firebase';
import loginWarehouseVisual from '@/assets/images/login_warehouse_visual_1796825797809.jpg';
import { useAppState } from '@/hooks/useAppState';
import { AUTH_SESSION_TTL_MINUTES } from '@/services/authSession';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const {
    isAuthenticated,
    isBackendConnected,
    sessionNotice,
    login,
    loginWithGoogle,
  } = useAppState();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [identifierError, setIdentifierError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [authError, setAuthError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateForm = (): boolean => {
    let valid = true;
    const trimmedId = identifier.trim();

    if (!trimmedId) {
      setIdentifierError('Masukkan username atau email Anda.');
      valid = false;
    } else if (trimmedId.includes('@') && !EMAIL_PATTERN.test(trimmedId)) {
      setIdentifierError('Format alamat email tidak valid.');
      valid = false;
    } else {
      setIdentifierError(undefined);
    }

    if (!password) {
      setPasswordError('Kata sandi wajib diisi.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    return valid;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const result = await login(identifier, password, rememberMe);
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setAuthError(result.error ?? 'Gagal masuk ke sistem.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setIsLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else if (result.error) {
        setAuthError(result.error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemoAccount = () => {
    setIdentifier('kagud@bulog.co.id');
    setPassword('gbb2026');
    setIdentifierError(undefined);
    setPasswordError(undefined);
    setAuthError(null);
  };

  return (
    <div className="min-h-screen bg-background text-neutral-dark lg:grid lg:grid-cols-12">
      {/* Area Kiri: Identitas GBB & Visual Gudang */}
      <section className="flex flex-col justify-between bg-primary-dark px-6 py-8 text-white sm:px-10 lg:col-span-6 lg:px-12 lg:py-12">
        <div className="mx-auto w-full max-w-lg space-y-6 lg:mx-0 lg:max-w-xl">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 10L12 4L21 10V20H3V10Z"
                  stroke="#9CCC65"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <rect
                  x="9.5"
                  y="13"
                  width="5"
                  height="7"
                  rx="0.75"
                  fill="#F5E663"
                />
              </svg>
            </span>
            <div>
              <span className="block font-display text-lg font-bold tracking-tight text-white">
                GBB — Gudang Bulog Bergerak
              </span>
              <span className="block text-xs text-primary">
                Sistem Pelaporan &amp; Verifikasi Kondisi Gudang
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h1 className="text-balance font-display text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl lg:text-[2rem]">
              &ldquo;Satu Laporan Kecil, Dampak Besar untuk Gudang.&rdquo;
            </h1>
            <p className="text-sm leading-relaxed text-white/80">
              Platform operasional internal untuk mempercepat pelaporan kondisi
              kebersihan, fasilitas, keselamatan kerja (K3), dan penataan stok
              sehingga Kepala Gudang dapat memverifikasi dan menindaklanjuti
              temuan lapangan secara terstruktur.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-black/20">
            {!imageFailed ? (
              <img
                src={loginWarehouseVisual}
                alt="Interior gudang logistik Bulog yang bersih dan tertata rapi"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-primary-dark/60 p-6 text-center text-white/75">
                <Warehouse
                  className="h-10 w-10 text-primary"
                  aria-hidden="true"
                />
                <p className="text-xs font-medium">
                  Operasional Gudang Logistik Bulog
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="mx-auto mt-8 hidden w-full max-w-lg text-xs text-white/60 lg:mx-0 lg:block lg:max-w-xl">
          Perum BULOG · Portal Kepala Gudang &amp; Pemantauan Operasional
        </p>
      </section>

      {/* Area Kanan: Form Login */}
      <section className="flex items-center justify-center px-4 py-8 sm:px-8 lg:col-span-6 lg:px-12 lg:py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-dark">
                Selamat Datang Kembali
              </h2>
              <p className="text-sm leading-relaxed text-neutral-dark/70">
                Masuk menggunakan akun Kepala Gudang untuk meninjau dan
                memverifikasi laporan masuk.
              </p>
            </div>

            {sessionNotice ? (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-800"
              >
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>{sessionNotice}</span>
              </div>
            ) : null}

            {authError ? (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                  aria-hidden="true"
                />
                <span>{authError}</span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <Input
                id="login-identifier"
                label="Username atau Email"
                type="text"
                autoComplete="username"
                placeholder="kagud@bulog.co.id atau kagud.konawe"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  if (identifierError) setIdentifierError(undefined);
                }}
                error={identifierError}
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              />

              <Input
                id="login-password"
                label="Kata Sandi"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (passwordError) setPasswordError(undefined);
                }}
                error={passwordError}
                leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-neutral-dark/55 transition-colors hover:bg-background hover:text-neutral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                }
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-dark/80">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary-dark focus:ring-primary-dark"
                  />
                  <span>Ingat saya</span>
                </label>

                <Link
                  to="/lapor"
                  className="text-xs font-medium text-primary-dark hover:underline"
                >
                  Formulir Laporan Petugas
                </Link>
              </div>

              <Button
                type="submit"
                size="lg"
                isLoading={isLoading}
                loadingText="Memverifikasi..."
                className="mt-2 w-full"
              >
                Masuk
              </Button>

              {isBackendConnected ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isLoading}
                  onClick={handleGoogleLogin}
                  className="w-full"
                >
                  Masuk dengan Google (Firebase)
                </Button>
              ) : null}

              <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-[11px] text-neutral-dark/55">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Sesi login otomatis berakhir setelah {
                  AUTH_SESSION_TTL_MINUTES
                }{' '}
                menit.
              </p>
            </form>

            {/* Informasi Bantuan Login */}
            {!isFirebaseConfigured ? (
              <div className="mt-6 border-t border-border pt-5">
                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/80 p-3.5">
                  <HelpCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary-dark"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-2 text-xs">
                    <p className="font-semibold text-neutral-dark">
                      Mode Lokal Tanpa Firebase
                    </p>
                    <p className="text-neutral-dark/70">
                      Firebase belum dikonfigurasi. Gunakan kredensial lokal
                      untuk melihat aplikasi dengan data contoh. Email:{' '}
                      <span className="font-mono font-medium text-neutral-dark">
                        kagud@bulog.co.id
                      </span>{' '}
                      atau{' '}
                      <span className="font-mono font-medium text-neutral-dark">
                        kagud.konawe
                      </span>
                      <br />
                      Kata Sandi:{' '}
                      <span className="font-mono font-medium text-neutral-dark">
                        gbb2026
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleFillDemoAccount}
                      className="inline-flex items-center font-semibold text-primary-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                    >
                      Isi kredensial lokal secara otomatis
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
