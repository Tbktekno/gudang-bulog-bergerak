import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-primary-dark text-white hover:bg-primary-dark/90 active:scale-[0.99]',
        secondary:
          'bg-primary/25 text-primary-dark hover:bg-primary/35 active:scale-[0.99]',
        outline:
          'border border-border bg-surface text-neutral-dark hover:bg-background active:scale-[0.99]',
        ghost:
          'text-neutral-dark/75 hover:bg-background hover:text-neutral-dark',
        danger: 'bg-red-700 text-white hover:bg-red-800 active:scale-[0.99]',
      },
      size: {
        sm: 'min-h-[36px] px-3 py-1.5 text-xs',
        md: 'min-h-[42px] px-4 py-2 text-sm',
        lg: 'min-h-[48px] px-6 py-2.5 text-sm font-semibold',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({
  className,
  variant,
  size,
  isLoading = false,
  loadingText,
  leftIcon,
  rightIcon,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      <span>{isLoading && loadingText ? loadingText : children}</span>
      {!isLoading ? rightIcon : null}
    </button>
  );
}
