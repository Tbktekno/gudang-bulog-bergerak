import { Check, CheckCircle2, CircleSlash, Clock } from 'lucide-react';
import { FIELD_ACTION_OPTIONS } from '@/constants/report';
import type { FieldActionStatus } from '@/types/report';
import { cn } from '@/utils/cn';

interface FieldActionSelectorProps {
  value: FieldActionStatus | undefined;
  onChange: (action: FieldActionStatus) => void;
  hasError?: boolean;
}

const ACTION_VISUALS: Record<
  FieldActionStatus,
  {
    icon: typeof CheckCircle2;
    activeContainer: string;
    activeIconContainer: string;
    activeIcon: string;
    activeCheck: string;
  }
> = {
  resolved: {
    icon: CheckCircle2,
    activeContainer:
      'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600/20',
    activeIconContainer: 'bg-emerald-100',
    activeIcon: 'text-emerald-700',
    activeCheck: 'border-emerald-700 bg-emerald-700 text-white',
  },
  unresolved: {
    icon: Clock,
    activeContainer:
      'border-amber-600 bg-amber-50 text-amber-950 ring-1 ring-amber-600/20',
    activeIconContainer: 'bg-amber-100',
    activeIcon: 'text-amber-800',
    activeCheck: 'border-amber-700 bg-amber-700 text-white',
  },
  cannot_resolve: {
    icon: CircleSlash,
    activeContainer:
      'border-neutral-dark/50 bg-background text-neutral-dark ring-1 ring-neutral-dark/15',
    activeIconContainer: 'bg-neutral-dark/10',
    activeIcon: 'text-neutral-dark/70',
    activeCheck: 'border-neutral-dark bg-neutral-dark text-white',
  },
};

export function FieldActionSelector({
  value,
  onChange,
  hasError = false,
}: FieldActionSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Aksi penanganan temuan"
      className={cn(
        'grid gap-2.5 sm:grid-cols-3',
        hasError && 'rounded-xl p-0.5 ring-1 ring-red-500/50',
      )}
    >
      {FIELD_ACTION_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        const visual = ACTION_VISUALS[option.value];
        const Icon = visual.icon;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'group flex min-h-[104px] flex-col rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark active:scale-[0.99]',
              isSelected
                ? visual.activeContainer
                : 'border-border bg-surface text-neutral-dark hover:border-neutral-dark/30 hover:bg-background',
            )}
          >
            <div className="flex w-full items-start justify-between gap-2">
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                  isSelected
                    ? visual.activeIconContainer
                    : 'bg-background group-hover:bg-surface',
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    isSelected
                      ? visual.activeIcon
                      : 'text-neutral-dark/50 group-hover:text-neutral-dark/80',
                  )}
                  aria-hidden="true"
                />
              </span>

              <span
                aria-hidden="true"
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                  isSelected
                    ? visual.activeCheck
                    : 'border-neutral-dark/30 bg-surface text-transparent group-hover:border-neutral-dark/50',
                )}
              >
                <Check className="h-3 w-3" />
              </span>
            </div>

            <span className="mt-2 block font-display text-sm font-semibold leading-tight">
              {option.label}
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-neutral-dark/65">
              {option.shortHint}
            </span>

            {option.value === 'resolved' ? (
              <span className="mt-2 inline-flex w-fit items-center rounded-md border border-emerald-300 bg-emerald-100/70 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                Dapat dinilai bonus oleh Kagud
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
