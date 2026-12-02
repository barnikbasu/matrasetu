import React from 'react';
import { MedicineForm, MealTiming } from '../types/prescription';

interface IconProps {
  className?: string;
  size?: number;
}

// 1. Time-of-Day Icons
export const SunriseIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    {/* Horizon line */}
    <line x1="2" y1="18" x2="22" y2="18" />
    {/* Rising Sun */}
    <path d="M7 18 A5 5 0 0 1 17 18" fill="currentColor" fillOpacity="0.2" />
    {/* Upward arrow / sunrise rays */}
    <line x1="12" y1="7" x2="12" y2="3" />
    <line x1="6.3" y1="9.3" x2="3.5" y2="6.5" />
    <line x1="17.7" y1="9.3" x2="20.5" y2="6.5" />
  </svg>
);

export const NoonSunIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    {/* Overhead Bright Sun */}
    <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.25" />
    <line x1="12" y1="1" x2="12" y2="3.5" />
    <line x1="12" y1="20.5" x2="12" y2="23" />
    <line x1="1" y1="12" x2="3.5" y2="12" />
    <line x1="20.5" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="4.22" x2="6" y2="6" />
    <line x1="18" y1="18" x2="19.78" y2="19.78" />
    <line x1="4.22" y1="19.78" x2="6" y2="18" />
    <line x1="18" y1="6" x2="19.78" y2="4.22" />
  </svg>
);

export const SunsetIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    {/* Horizon line */}
    <line x1="2" y1="18" x2="22" y2="18" />
    {/* Setting Sun */}
    <path d="M7 18 A5 5 0 0 1 17 18" fill="currentColor" fillOpacity="0.2" />
    {/* Downward rays */}
    <line x1="12" y1="12" x2="12" y2="15" />
    <line x1="4.5" y1="10" x2="7" y2="12" />
    <line x1="19.5" y1="10" x2="17" y2="12" />
    <line x1="12" y1="3" x2="12" y2="7" strokeDasharray="1 2" />
  </svg>
);

export const NightMoonIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    {/* Crescent Moon */}
    <path
      d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    {/* Little Star */}
    <circle cx="17" cy="6" r="1" fill="currentColor" />
  </svg>
);

// 2. Meal Timing Icons
export const BeforeMealIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    {/* Empty Plate */}
    <circle cx="10" cy="12" r="7" />
    <circle cx="10" cy="12" r="4" strokeDasharray="2 2" />
    {/* Minus/Arrow before food */}
    <path d="M19 8v8M16 12h6" />
  </svg>
);

export const AfterMealIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    {/* Plate with food & spoon */}
    <circle cx="9" cy="12" r="7" />
    <circle cx="9" cy="12" r="3.5" fill="currentColor" fillOpacity="0.25" />
    {/* Spoon beside */}
    <path d="M19 6v12M17 6h4" />
  </svg>
);

export const WithMealIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    {/* Plate with fork & knife */}
    <circle cx="12" cy="12" r="6" />
    <path d="M4 8v8M3 8h2M20 8v8" />
  </svg>
);

export const AnytimeIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <circle cx="12" cy="12" r="8" />
    <polyline points="12 8 12 12 15 14" />
  </svg>
);

export const MealIcon: React.FC<{ timing: MealTiming | ''; className?: string }> = ({
  timing,
  className = 'w-5 h-5',
}) => {
  switch (timing) {
    case 'before_meal':
      return <BeforeMealIcon className={className} />;
    case 'after_meal':
      return <AfterMealIcon className={className} />;
    case 'with_meal':
      return <WithMealIcon className={className} />;
    case 'anytime':
    default:
      return <AnytimeIcon className={className} />;
  }
};

// 3. Dose Visual Icons (Tablet, Half-tablet, Capsule, Spoon, Drops)
export const FullTabletIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className = 'text-slate-800 print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label="১টি পূর্ণ ট্যাবলেট"
  >
    <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2.5" fill="#f8fafc" />
    {/* Dividing score line */}
    <line x1="16" y1="5" x2="16" y2="27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    {/* Subtle 3D highlight */}
    <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="0.8" opacity="0.3" strokeDasharray="1 3" />
  </svg>
);

export const HalfTabletIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className = 'text-slate-800 print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label="আধা ট্যাবলেট"
  >
    {/* Left half filled, right half dotted outline */}
    <path
      d="M16 4 A12 12 0 0 0 16 28 Z"
      fill="#f1f5f9"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Dotted other half to show it is cut */}
    <path
      d="M16 4 A12 12 0 0 1 16 28"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="2 3"
      opacity="0.5"
    />
  </svg>
);

export const TwoTabletsIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 32,
  className = 'text-slate-800 print:text-black',
}) => (
  <div className="flex items-center -space-x-2">
    <FullTabletIcon size={size * 0.75} className={className} />
    <FullTabletIcon size={size * 0.75} className={className} />
  </div>
);

export const CapsuleIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className = 'text-slate-800 print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label="১টি ক্যাপসুল"
  >
    <rect
      x="7"
      y="11"
      width="18"
      height="10"
      rx="5"
      transform="rotate(-30 16 16)"
      stroke="currentColor"
      strokeWidth="2.5"
      fill="#ffffff"
    />
    {/* Left half shaded */}
    <path
      d="M10 8 L16 19"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const SpoonSyrupIcon: React.FC<{
  amount?: string;
  size?: number;
  className?: string;
}> = ({ amount = '5', size = 32, className = 'text-slate-800 print:text-black' }) => {
  const isHalf = amount === '2.5' || amount === '0.5';
  const isDouble = amount === '10' || amount === '2';

  return (
    <div className="flex items-center gap-1">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className={className}
        aria-label={`${amount} মিলি চামচ`}
      >
        {/* Spoon Handle */}
        <path
          d="M32 8 C26 14 20 18 16 18"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Spoon Bowl */}
        <ellipse
          cx="11"
          cy="21"
          rx="8"
          ry="5.5"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="#ffffff"
        />
        {/* Liquid level */}
        <ellipse
          cx="11"
          cy={isHalf ? 23 : 21}
          rx={isHalf ? 5 : 6.5}
          ry={isHalf ? 3 : 4}
          fill="currentColor"
          fillOpacity={isHalf ? 0.35 : 0.6}
        />
        {/* Volume badge */}
        <text
          x="11"
          y="23"
          textAnchor="middle"
          fontSize="7"
          fontWeight="bold"
          fill="#000000"
          className="font-mono"
        >
          {isHalf ? '½' : '1'}
        </text>
      </svg>
      {isDouble && (
        <span className="text-xs font-bold font-mono">×2</span>
      )}
    </div>
  );
};

export const DropsIcon: React.FC<{ amount?: string; size?: number; className?: string }> = ({
  amount = '2',
  size = 28,
  className = 'text-slate-800 print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label={`${amount} ফোঁটা ড্রপ`}
  >
    {/* Dropper Pipette Tip */}
    <path d="M12 4 L20 4 L18 12 L14 12 Z" stroke="currentColor" strokeWidth="2" fill="none" />
    <line x1="16" y1="12" x2="16" y2="16" stroke="currentColor" strokeWidth="2" />
    {/* Droplet */}
    <path
      d="M16 18 C14 21 12 23 12 25 A4 4 0 0 0 20 25 C20 23 18 21 16 18 Z"
      fill="currentColor"
      fillOpacity="0.5"
      stroke="currentColor"
      strokeWidth="2"
    />
  </svg>
);

// 4. Master Dose Slot Renderer
export const DoseVisualSlot: React.FC<{
  active: boolean;
  form: MedicineForm;
  doseAmount: string;
}> = ({ active, form, doseAmount }) => {
  if (!active) {
    return (
      <div className="flex items-center justify-center h-full min-h-[44px] text-slate-300 print:text-gray-400">
        <span className="text-xl font-light select-none">—</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-1 px-1 min-h-[44px]">
      {form === 'tablet' && (
        <>
          {doseAmount === '0.5' || doseAmount === '1/2' ? (
            <HalfTabletIcon size={26} />
          ) : doseAmount === '2' ? (
            <TwoTabletsIcon size={26} />
          ) : (
            <FullTabletIcon size={26} />
          )}
        </>
      )}

      {form === 'capsule' && <CapsuleIcon size={26} />}

      {form === 'syrup' && <SpoonSyrupIcon amount={doseAmount} size={28} />}

      {form === 'drops' && <DropsIcon amount={doseAmount} size={26} />}

      <span className="text-[11px] font-semibold text-slate-900 print:text-black mt-0.5 font-bengali">
        {form === 'syrup'
          ? doseAmount === '2.5'
            ? '১/২ চামচ'
            : doseAmount === '5'
            ? '১ চামচ'
            : `${doseAmount} ml`
          : doseAmount === '0.5'
          ? '১/২টি'
          : `${doseAmount}টি`}
      </span>
    </div>
  );
};
