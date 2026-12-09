import { ChevronDown } from 'lucide-react';
import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ id, label, options, placeholder, error, className, ...props }, ref) => {
    const errorId = id && error ? `${id}-error` : undefined;

    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={id}
            className="block text-xs font-medium text-neutral-dark/75"
          >
            {label}
          </label>
        ) : null}

        <div className="relative">
          <select
            ref={ref}
            id={id}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId}
            className={cn(
              'min-h-[42px] w-full appearance-none rounded-xl border bg-surface py-2 pl-3.5 pr-9 text-sm text-neutral-dark transition-colors focus:outline-none focus:ring-2',
              error
                ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                : 'border-border focus:border-primary-dark focus:ring-primary/30',
              className,
            )}
            {...props}
          >
            {placeholder ? <option value="">{placeholder}</option> : null}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-dark/50"
            aria-hidden="true"
          />
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-red-700"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

Select.displayName = 'Select';
