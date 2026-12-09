import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      error,
      helperText,
      leftIcon,
      rightElement,
      className,
      required,
      ...props
    },
    ref,
  ) => {
    const errorId = id && error ? `${id}-error` : undefined;
    const helperId = id && helperText && !error ? `${id}-helper` : undefined;

    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-neutral-dark"
          >
            {label}
            {required ? <span className="ml-1 text-red-600">*</span> : null}
          </label>
        ) : null}

        <div className="relative flex items-center">
          {leftIcon ? (
            <span className="pointer-events-none absolute left-3.5 text-neutral-dark/45">
              {leftIcon}
            </span>
          ) : null}

          <input
            ref={ref}
            id={id}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId ?? helperId}
            className={cn(
              'min-h-[44px] w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-neutral-dark transition-colors placeholder:text-neutral-dark/40 focus:outline-none focus:ring-2',
              leftIcon ? 'pl-10' : '',
              rightElement ? 'pr-11' : '',
              error
                ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                : 'border-border focus:border-primary-dark focus:ring-primary/30',
              className,
            )}
            {...props}
          />

          {rightElement ? (
            <div className="absolute right-1.5 flex items-center">
              {rightElement}
            </div>
          ) : null}
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-red-700"
          >
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-neutral-dark/60">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
