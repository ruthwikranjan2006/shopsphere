import { cn } from '../../utils/format';

const TONE_MAP = {
  neutral: 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]',
  success: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  accent: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
};

const PLAIN_TONE_MAP = {
  neutral: 'text-[#52525B]',
  success: 'text-[#15803D]',
  warning: 'text-[#B45309]',
  danger: 'text-[#B91C1C]',
  accent: 'text-[#0F766E]',
};

export default function Badge({ children, tone = 'neutral', plain = false, className = '' }) {
  if (plain) {
    return (
      <span
        className={cn(
          'text-xs font-medium',
          PLAIN_TONE_MAP[tone] || PLAIN_TONE_MAP.neutral,
          className
        )}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium leading-4',
        TONE_MAP[tone] || TONE_MAP.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
