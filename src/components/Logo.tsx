import { useId } from 'react';

// The name drawn by hand: thin and thick strokes, and a roasted bean for the bar of each A.
const LETTERS = [
  'M57.5 8.500C50.500 2.200 42.500-1.500 33.500-1.500C16.500-1.500 4.500 9.500 4.500 26.500C4.500 44 15.500 52 27.500 57.500C37.500 62 42 66 42 75C42 85.500 36.500 92 28 92C18 92 10 85 7.500 71.500L4.500 91.500C12.500 98 22 101.500 32.500 101.500C51.500 101.500 64.500 90 64.500 72.500C64.500 55.500 53.500 48 41 42.500C30.500 37.800 25 34 25 25.500C25 15 31 8 39 8C47.500 8 53 14.500 55 28Z',
  'M70 100L110.5 0L121.5 0L170 100L143 100L108.9 29.8L80.5 100Z',
  'M231 0L190.5 100L179.5 100L131 0L158 0L192.1 70.2L220.5 0Z',
  'M332 0L291.5 100L280.5 100L232 0L259 0L293.1 70.2L321.5 0Z',
  'M300.5 100L341 0L352 0L400.5 100L373.5 100L339.4 29.8L311 100Z',
];
const BEANS = [
  'translate(110.2 80.1) rotate(17) scale(0.466)',
  'translate(340.7 80.1) rotate(17) scale(0.466)',
];
const BODY = 'M4.500-41.500C9-44.500 20.500-42 27-28.500C33-15.500 33 4 27 20C20.500 36 8 45-3 44.500C-5.500 44.300-7 43.500-7.500 41.500C-10.500 44-21 41-27.500 28C-33.500 15-33-5-27-21C-20.500-37-8.500-45 1-44.200C3-43.900 4-43 4.500-41.500Z';
const FOLD = 'M4.500-41.500C-2-32-6.500-22-4.200-10.500C-2.300-1 2.300 3 1.800 13.500C1.300 24-4 33-7.500 41.500';
const CREASE = 'M4.500-41.500C-4-32-9-22-6.800-10.500C-5-1.500-1.500 4-2 13.500C-2.500 24-7 33-7.500 41.500C-1.500 33.500 5 24.500 5.200 13.500C5.400 3.500 .8-2-1-11C-3-21.500 .5-31 4.500-41.500Z';

/** Decorative: the text next to it, or the link around it, carries the name. */
export function Logo({ className }: { className?: string }) {
  const id = useId();

  return (
    <svg className={className} viewBox="0 -2 400.5 104" fill="currentColor" aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}>
          <path d={BODY} />
        </clipPath>
        <filter id={`${id}f`} x="-1" y="-.2" width="3" height="1.4">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <radialGradient id={`${id}b`} cx=".34" cy=".27" r=".85">
          <stop offset="0" stopColor="#dc986a" />
          <stop offset=".32" stopColor="#b7683f" />
          <stop offset=".68" stopColor="#8a4829" />
          <stop offset="1" stopColor="#4c2713" />
        </radialGradient>
        <radialGradient id={`${id}s`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffe9d6" stopOpacity=".8" />
          <stop offset=".45" stopColor="#ffd9ba" stopOpacity=".32" />
          <stop offset="1" stopColor="#ffd2b0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}r`} cx=".36" cy=".36" r=".68">
          <stop offset=".8" stopColor="#eaaf88" stopOpacity="0" />
          <stop offset="1" stopColor="#eaaf88" stopOpacity=".55" />
        </radialGradient>
      </defs>
      {LETTERS.map((letter) => (
        <path key={letter} d={letter} />
      ))}
      {BEANS.map((place) => (
        <g key={place} transform={place}>
          <path d={BODY} fill={`url(#${id}b)`} />
          <path d={BODY} fill={`url(#${id}r)`} />
          <g clipPath={`url(#${id}c)`}>
            <path d={FOLD} fill="none" stroke="#2a1107" strokeWidth="13" opacity=".5" filter={`url(#${id}f)`} />
          </g>
          <ellipse cx="-17" cy="-15" rx="8.500" ry="19" transform="rotate(14 -17 -15)" fill={`url(#${id}s)`} />
          <ellipse cx="16" cy="-12" rx="7" ry="20" transform="rotate(-8 16 -12)" fill={`url(#${id}s)`} opacity=".6" />
          <path d={CREASE} fill="#260f06" />
          <path d={FOLD} fill="none" stroke="#c4967a" strokeWidth="1.300" strokeLinecap="round" opacity=".8" transform="translate(.6 0)" />
        </g>
      ))}
    </svg>
  );
}
