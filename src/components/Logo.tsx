import { LOGO_SRC, SCHOOL_NAME } from '../lib/constants';
import { cn } from '../lib/format';

export function Logo({ className = 'h-10 w-10' }: { className?: string }) {
  return <img src={LOGO_SRC} alt={`Logo ${SCHOOL_NAME}`} className={cn('shrink-0 rounded-full object-contain', className)} />;
}
