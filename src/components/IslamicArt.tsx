import React from 'react';
import { BRAND_NAME, OFFICIAL_LOGO_PATH } from '../data/defaults';

/**
 * Displays the user's official AyatPath Quran Academy logo without alteration.
 * Provides a crisp white backing when placed over dark forest green surfaces.
 */
export const AcademyLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg' | 'xl';
  framed?: boolean;
  className?: string;
}> = ({ size = 'md', framed = false, className = '' }) => {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9'
      : size === 'md'
        ? 'h-12 w-12'
        : size === 'lg'
          ? 'h-20 w-20'
          : 'h-28 w-28';

  if (framed) {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white rounded-xl border border-[#E6DEC8]/80 p-1.5 shrink-0 ${className}`}
      >
        <img
          src={OFFICIAL_LOGO_PATH}
          alt={BRAND_NAME}
          className={`${sizeClass} object-contain`}
        />
      </span>
    );
  }

  return (
    <img
      src={OFFICIAL_LOGO_PATH}
      alt={BRAND_NAME}
      className={`${sizeClass} object-contain shrink-0 rounded-md ${className}`}
    />
  );
};

/**
 * Delicate eight-point Islamic geometric divider ornament (Rub el Hizb motif).
 */
export const GeometricDivider: React.FC<{ light?: boolean; className?: string }> = ({
  light = false,
  className = '',
}) => {
  const lineColor = light ? 'bg-[#E89E2A]/35' : 'bg-[#D4C8AA]';
  const stroke = light ? '#E89E2A' : '#C48E24';
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className={`h-px w-16 sm:w-24 ${lineColor}`} />
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect
          x="5"
          y="5"
          width="14"
          height="14"
          stroke={stroke}
          strokeWidth="1.25"
        />
        <rect
          x="5"
          y="5"
          width="14"
          height="14"
          transform="rotate(45 12 12)"
          stroke={stroke}
          strokeWidth="1.25"
        />
        <circle cx="12" cy="12" r="2" fill={stroke} />
      </svg>
      <span className={`h-px w-16 sm:w-24 ${lineColor}`} />
    </div>
  );
};

/**
 * Refined architectural Islamic hero illustration: pointed mihrab arch,
 * subtle hanging lantern geometry, stylized open Quran on a wooden rihal stand,
 * and concentric golden celestial arcs — crafted in clean vector linework.
 */
export const MihrabHeroIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`relative w-full h-full min-h-[380px] rounded-2xl bg-[#173B2A] overflow-hidden border border-[#C48E24]/30 flex flex-col items-center justify-between p-8 sm:p-10 islamic-lattice-dark ${className}`}
  >
    {/* Subtle radial warm light glow from top arch */}
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 34%, rgba(232, 158, 42, 0.22) 0%, rgba(23, 59, 42, 0) 64%)',
      }}
      aria-hidden="true"
    />

    <svg
      viewBox="0 0 380 420"
      className="relative z-10 w-full max-w-[340px] h-auto"
      role="img"
      aria-label="Decorative Islamic mihrab arch with crescent and open Quran illustration"
    >
      {/* Outer pointed mihrab arch */}
      <path
        d="M40 400 V190 C40 112 115 58 190 22 C265 58 340 112 340 190 V400"
        fill="#112E20"
        fillOpacity="0.65"
        stroke="#E89E2A"
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      {/* Inner double arch frame */}
      <path
        d="M58 400 V196 C58 128 124 80 190 46 C256 80 322 128 322 196 V400"
        fill="none"
        stroke="#E89E2A"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      {/* Geometric keystone star */}
      <g transform="translate(190 88)" stroke="#E89E2A" strokeOpacity="0.7" fill="none" strokeWidth="1.1">
        <rect x="-12" y="-12" width="24" height="24" />
        <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" />
        <circle cx="0" cy="0" r="3" fill="#E89E2A" fillOpacity="0.85" />
      </g>
      {/* Warm crescent sun disc inspired by academy heritage */}
      <circle cx="190" cy="204" r="66" fill="#E89E2A" fillOpacity="0.14" stroke="#E89E2A" strokeOpacity="0.4" strokeWidth="1" />
      <circle cx="190" cy="204" r="50" fill="#E89E2A" fillOpacity="0.18" />
      <path
        d="M204 168 A28 28 0 1 0 210 218 A22 22 0 1 1 204 168 Z"
        fill="#F4D392"
        fillOpacity="0.92"
      />
      {/* Subtle hanging fanous / lantern cords */}
      <line x1="110" y1="100" x2="110" y2="152" stroke="#E89E2A" strokeOpacity="0.45" strokeWidth="0.9" />
      <path
        d="M110 152 L119 166 L115 186 L105 186 L101 166 Z"
        fill="#E89E2A"
        fillOpacity="0.22"
        stroke="#E89E2A"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
      <line x1="270" y1="100" x2="270" y2="152" stroke="#E89E2A" strokeOpacity="0.45" strokeWidth="0.9" />
      <path
        d="M270 152 L279 166 L275 186 L265 186 L261 166 Z"
        fill="#E89E2A"
        fillOpacity="0.22"
        stroke="#E89E2A"
        strokeOpacity="0.6"
        strokeWidth="1"
      />

      {/* Open Quran resting on a classic rihal book stand */}
      <g transform="translate(0, 12)">
        {/* Stand legs */}
        <path
          d="M126 364 L190 318 L254 364"
          fill="none"
          stroke="#C48E24"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M142 364 L190 330 L238 364"
          fill="none"
          stroke="#E89E2A"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Left & right open pages */}
        <path
          d="M96 298 C128 286 164 290 190 310 C216 290 252 286 284 298 L272 326 C244 316 214 318 190 332 C166 318 136 316 108 326 Z"
          fill="#FCFBF7"
          stroke="#C48E24"
          strokeWidth="1.6"
        />
        <line x1="190" y1="310" x2="190" y2="332" stroke="#C48E24" strokeWidth="1.2" />
        {/* Delicate script lines */}
        <g stroke="#2A5F43" strokeOpacity="0.35" strokeWidth="1.3" strokeLinecap="round">
          <line x1="120" y1="304" x2="168" y2="306" />
          <line x1="124" y1="312" x2="170" y2="314" />
          <line x1="212" y1="306" x2="260" y2="304" />
          <line x1="210" y1="314" x2="256" y2="312" />
        </g>
        {/* Base horizon line */}
        <line x1="78" y1="384" x2="302" y2="384" stroke="#E89E2A" strokeOpacity="0.4" strokeWidth="1" />
      </g>
    </svg>

    <div className="relative z-10 text-center pt-4 border-t border-[#E89E2A]/20 w-full">
      <p className="font-display italic text-xl sm:text-2xl text-[#FAF7F0] leading-snug">
        “The best among you are those who learn the Quran and teach it.”
      </p>
      <p className="mt-2 text-xs text-[#E8D8B2] tracking-wide">
        Sahih al-Bukhari
      </p>
    </div>
  </div>
);

/**
 * Compact geometric emblem used inside section headers or feature cards.
 */
export const StarEmblem: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect x="7" y="7" width="18" height="18" stroke="currentColor" strokeWidth="1.4" />
    <rect
      x="7"
      y="7"
      width="18"
      height="18"
      transform="rotate(45 16 16)"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <circle cx="16" cy="16" r="2.5" fill="currentColor" />
  </svg>
);
