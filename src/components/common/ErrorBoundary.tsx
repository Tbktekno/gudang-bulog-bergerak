import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function parseErrorMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as {
      error?: string;
      operationType?: string;
      path?: string;
    };
    if (parsed && parsed.error) {
      if (parsed.error.toLowerCase().includes('permission')) {
        return `Akses Firestore ditolak (${parsed.operationType ?? 'read'} pada "${parsed.path ?? '-'}"). Pastikan aturan keamanan Firestore dan akun Kepala Gudang telah terdaftar.`;
      }
      return parsed.error;
    }
  } catch {
    // Gunakan pesan asli jika bukan JSON terstruktur
  }
  return raw || 'Terjadi kendala tak terduga saat memuat data aplikasi.';
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: parseErrorMessage(error.message),
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4 text-neutral-dark">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-lg font-bold text-neutral-dark">
              Terjadi Gangguan Aplikasi
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-neutral-dark/75">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-primary-dark px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark/90"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
