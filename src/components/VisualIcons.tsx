import React from 'react';
import { MedicineForm, MealTiming } from '../types/prescription';
import { toBengaliNumber } from '../utils/bengali';

interface IconProps {
  className?: string;
  size?: number;
}

// Institutional MatraSetu Emblem: Bridge + Pill/Cross geometric mark in Navy & Teal
export const MatraSetuEmblem: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="48" height="48" rx="8" fill="#FFFFFF" />
    {/* Geometric Medical Cross */}
    <path
      d="M20 9H28V16H35V24H28V28H20V24H13V16H20V9Z"
      fill="#0B2545"
    />
    {/* Pill Capsule Cutout Accent */}
    <circle cx="33" cy="13" r="4.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5" />
    {/* Bridge Arch Span */}
    <path
      d="M7 38C14.5 29.5 33.5 29.5 41 38"
      stroke="#0F766E"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <line x1="12" y1="34" x2="12" y2="40" stroke="#0B2545" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="36" y1="34" x2="36" y2="40" stroke="#0B2545" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="7" y1="40" x2="41" y2="40" stroke="#0B2545" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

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
    <line x1="2" y1="18" x2="22" y2="18" />
    <path d="M7 18 A5 5 0 0 1 17 18" fill="currentColor" fillOpacity="0.25" />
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
    <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.3" />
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
    <line x1="2" y1="18" x2="22" y2="18" />
    <path d="M7 18 A5 5 0 0 1 17 18" fill="currentColor" fillOpacity="0.25" />
    <line x1="12" y1="11" x2="12" y2="15" />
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
    <path
      d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
      fill="currentColor"
      fillOpacity="0.25"
    />
    <circle cx="17" cy="6" r="1" fill="currentColor" />
  </svg>
);

// 2. Meal Timing Icons (Monochrome-safe)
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
    aria-hidden="true"
  >
    <circle cx="10" cy="12" r="7" />
    <circle cx="10" cy="12" r="3.5" strokeDasharray="2 2" />
    <path d="M20 7v10M17.5 9.5L20 7l2.5 2.5" />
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
    aria-hidden="true"
  >
    <circle cx="9" cy="12" r="7" />
    <circle cx="9" cy="12" r="3.5" fill="currentColor" fillOpacity="0.4" />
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
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="6" />
    <path d="M4 7v10M3 7h2M20 7v10" />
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
    aria-hidden="true"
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

// 3. Monochrome-Safe High-Contrast Dose Icons
export const FullTabletIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 26,
  className = 'text-[#0B2545] print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label="১টি পূর্ণ ট্যাবলেট"
  >
    <circle cx="16" cy="16" r="12" fill="currentColor" stroke="currentColor" strokeWidth="2" />
    <line x1="16" y1="6" x2="16" y2="26" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const HalfTabletIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 26,
  className = 'text-[#0B2545] print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label="অর্ধেক ট্যাবলেট"
  >
    <path
      d="M16 4 A12 12 0 0 0 16 28 Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M16 4 A12 12 0 0 1 16 28"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="2 3"
      opacity="0.55"
    />
  </svg>
);

export const TwoTabletsIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = 'text-[#0B2545] print:text-black',
}) => (
  <div className="flex items-center gap-0.5">
    <FullTabletIcon size={size} className={className} />
    <FullTabletIcon size={size} className={className} />
  </div>
);

export const CapsuleIcon: React.FC<{ size?: number; count?: number; className?: string }> = ({
  size = 26,
  count = 1,
  className = 'text-[#0B2545] print:text-black',
}) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: count }).map((_, i) => (
      <svg
        key={i}
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-label="ক্যাপসুল"
      >
        <g transform="rotate(-30 16 16)">
          <rect
            x="6"
            y="10.5"
            width="20"
            height="11"
            rx="5.5"
            fill="#FFFFFF"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M11.5 10.5 H16 V21.5 H11.5 A5.5 5.5 0 0 1 11.5 10.5 Z"
            fill="currentColor"
          />
        </g>
      </svg>
    ))}
  </div>
);

export const SpoonSyrupIcon: React.FC<{
  amount?: string;
  size?: number;
  className?: string;
}> = ({ amount = '5', size = 28, className = 'text-[#0B2545] print:text-black' }) => {
  const isHalf = amount === '2.5';
  const isDouble = amount === '10';

  return (
    <div className="flex items-center gap-0.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className={className}
        aria-label={`${amount} mL সিরাপ`}
      >
        <path
          d="M32 9 C26 15 21 19 17 19"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <ellipse
          cx="11"
          cy="21"
          rx="8"
          ry="5.5"
          stroke="currentColor"
          strokeWidth="2.4"
          fill="#FFFFFF"
        />
        <ellipse
          cx="11"
          cy={isHalf ? 22.5 : 21}
          rx={isHalf ? 4.5 : 6.2}
          ry={isHalf ? 2.5 : 3.6}
          fill="currentColor"
        />
      </svg>
      {isDouble && <span className="text-xs font-bold font-mono">×2</span>}
    </div>
  );
};

export const DropsIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 26,
  className = 'text-[#0B2545] print:text-black',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-label="ড্রপস"
  >
    <path d="M12 4 L20 4 L18 11 L14 11 Z" stroke="currentColor" strokeWidth="2" fill="none" />
    <line x1="16" y1="11" x2="16" y2="15" stroke="currentColor" strokeWidth="2" />
    <path
      d="M16 17 C13.5 20.5 11.5 22.5 11.5 25 A4.5 4.5 0 0 0 20.5 25 C20.5 22.5 18.5 20.5 16 17 Z"
      fill="currentColor"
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
      <div className="flex items-center justify-center h-full min-h-[48px] text-slate-400 print:text-black">
        <span className="text-lg font-medium select-none" aria-hidden="true">—</span>
      </div>
    );
  }

  let doseTextBn = `${toBengaliNumber(doseAmount)}টি`;
  if (form === 'syrup') {
    doseTextBn = `${toBengaliNumber(doseAmount)} মি.লি.`;
  } else if (form === 'drops') {
    doseTextBn = `${toBengaliNumber(doseAmount)} ফোঁটা`;
  } else if (doseAmount === '0.5') {
    doseTextBn = '১/২টি';
  }

  return (
    <div className="flex flex-col items-center justify-center py-1.5 px-1 min-h-[48px]">
      {form === 'tablet' && (
        <>
          {doseAmount === '0.5' ? (
            <HalfTabletIcon size={24} />
          ) : doseAmount === '2' ? (
            <TwoTabletsIcon size={21} />
          ) : (
            <FullTabletIcon size={24} />
          )}
        </>
      )}

      {form === 'capsule' && (
        <>
          {doseAmount === '0.5' ? (
            <HalfTabletIcon size={24} />
          ) : (
            <CapsuleIcon size={24} count={doseAmount === '2' ? 2 : 1} />
          )}
        </>
      )}

      {form === 'syrup' && <SpoonSyrupIcon amount={doseAmount} size={28} />}

      {form === 'drops' && <DropsIcon size={24} />}

      <span className="text-xs font-bold text-slate-900 print:text-black mt-1 font-bengali whitespace-nowrap">
        {doseTextBn}
      </span>
    </div>
  );
};
