import {
  AlertCircle,
  AlertTriangle,
  Check,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { URGENCY_OPTIONS } from '@/constants/report';
import type { UrgencyLevel } from '@/types/report';
import { cn } from '@/utils/cn';

interface UrgencySelectorProps {
  value: UrgencyLevel | undefined;
  onChange: (level: UrgencyLevel) => void;
  hasError?: boolean;
}

const URGENCY_VISUALS: Record<
  UrgencyLevel,
  {
    icon: typeof Clock;
    activeContainer: string;
    activeIcon: string;
    activeCheck: string;
  }
> = {
  Rendah: {
    icon: Clock,
    activeContainer:
      'border-primary-dark bg-primary/15 text-primary-dark ring-1 ring-primary-dark/20',
    activeIcon: 'text-primary-dark',
    activeCheck: 'bg-primary-dark text-white',
  },
  Sedang: {
    icon: AlertCircle,
    activeContainer:
      'border-amber-600 bg-accent/35 text-neutral-dark ring-1 ring-amber-600/20',
    activeIcon: 'text-amber-800',
    activeCheck: 'bg-amber-700 text-white',
  },
  Tinggi: {
    icon: AlertTriangle,
    activeContainer:
      'border-orange-600 bg-orange-50 text-orange-950 ring-1 ring-orange-600/20',
    activeIcon: 'text-orange-700',
    activeCheck: 'bg-orange-700 text-white',
  },
  Darurat: {
    icon: ShieldAlert,
    activeContainer:
      'border-red-700 bg-red-50 text-red-950 ring-1 ring-red-700/25',
    activeIcon: 'text-red-700',
    activeCheck: 'bg-red-700 text-white',
  },
};

export function UrgencySelector({
  value,
  onChange,
  hasError = false,
}: UrgencySelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Tingkat Urgensi Laporan"
      className={cn(
        'grid grid-cols-2 gap-2.5 sm:grid-cols-4',
        hasError && 'rounded-xl p-0.5 ring-1 ring-red-500/50',
      )}
    >
      {URGENCY_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        const visual = URGENCY_VISUALS[option.value];
        const Icon = visual.icon;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'group relative flex min-h-[64px] flex-col items-start justify-between rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark active:scale-[0.99]',
              isSelected
                ? visual.activeContainer
                : 'border-border bg-surface text-neutral-dark hover:border-neutral-dark/30 hover:bg-background',
            )}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0 transition-colors',
                  isSelected
                    ? visual.activeIcon
                    : 'text-neutral-dark/50 group-hover:text-neutral-dark/80',
                )}
                aria-hidden="true"
              />
              {isSelected ? (
                <span
                  className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                    visual.activeCheck,
                  )}
                >
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
              ) : null}
            </div>

            <div className="mt-2">
              <span className="block whitespace-nowrap font-display text-sm font-semibold leading-tight">
                {option.label}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-neutral-dark/65">
                {option.shortHint}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
