import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICON_MAP = {
  success: <CheckCircle2 className="h-4 w-4 text-[#15803D]" />,
  error: <AlertCircle className="h-4 w-4 text-[#B91C1C]" />,
  info: <Info className="h-4 w-4 text-[#0F766E]" />,
};

export default function ToastViewport() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-white p-3.5 shadow-md"
        >
          <div className="mt-0.5 shrink-0">{ICON_MAP[toast.variant] || ICON_MAP.info}</div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#18181B]">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[#71717A]">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
