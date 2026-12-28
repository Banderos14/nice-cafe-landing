import { useId } from 'react';
import { useLang } from '../lib/i18n';

/** Stretches the lettering around the whole ring. Firefox reads it from <text {...AROUND}>, the others from <textPath>. */
const AROUND = { textLength: 508, lengthAdjust: 'spacing' } as const;

/** A frame for the travelling bean to pass through, ringed with the café's name. */
export function BeanSeat({ className = '' }: { className?: string }) {
  const { t } = useLang();
  const path = useId();

  return (
    <div className={`seat ${className}`}>
      <svg className="seat__ring" viewBox="0 0 200 200" aria-hidden="true">
        <path id={path} d="M100 100m-82 0a82 82 0 1 1 164 0a82 82 0 1 1-164 0" fill="none" />
        <text {...AROUND}>
          <textPath href={`#${path}`} {...AROUND}>
            {t.seat}
          </textPath>
        </text>
      </svg>
      <div className="seat__slot" data-bean-slot />
    </div>
  );
}
