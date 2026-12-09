import { Inbox } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'Items will appear here once available.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-6 py-14 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAF9] text-[#71717A]">
        <Icon className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#18181B]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs leading-5 text-[#71717A]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
