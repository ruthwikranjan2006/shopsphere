import { AlertCircle } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'Unable to load content',
  description = 'Something went wrong while fetching this data.',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-6 py-10 text-center">
      <AlertCircle className="h-5 w-5 text-[#B91C1C]" />
      <h3 className="mt-3 text-sm font-semibold text-[#991B1B]">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-5 text-[#991B1B]/80">{description}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}
