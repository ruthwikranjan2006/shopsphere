import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/format';

const VARIANT_CLASSES = {
  primary: 'bg-[#18181B] text-white hover:bg-[#27272A] border border-transparent',
  secondary: 'bg-white text-[#18181B] border border-[#E4E4E7] hover:bg-[#F4F4F5]',
  accent: 'bg-[#0F766E] text-white hover:bg-[#115E59] border border-transparent',
  ghost: 'bg-transparent text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] border border-transparent',
  danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
