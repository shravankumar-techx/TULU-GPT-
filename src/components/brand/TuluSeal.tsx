import React from 'react';

interface TuluSealProps {
  size?: number;
  className?: string;
  withGlow?: boolean;
}

/**
 * TULU GPT emblem featuring the Kannada/Tulu letter 'ತು' (Tu)
 * Enhanced with Tulunadu warm terracotta/amber glow (#E07A5F to #F4A261)
 */
export const TuluSeal: React.FC<TuluSealProps> = ({
  size = 32,
  className = '',
  withGlow = true,
}) => {
  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {withGlow && (
        <div
          className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#E07A5F] to-[#F4A261] opacity-35 blur-md pointer-events-none transition-opacity duration-300"
          style={{ width: size, height: size }}
        />
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 transition-transform duration-200"
        aria-label="TULU GPT Brand Seal"
      >
        <defs>
          <linearGradient id="tuluGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4A261" />
            <stop offset="100%" stopColor="#E07A5F" />
          </linearGradient>
          <linearGradient id="tuluBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A1B18" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#181210" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="url(#tuluBgGrad)"
          stroke="url(#tuluGrad)"
          strokeWidth="1.2"
          strokeOpacity="0.75"
        />

        <rect
          x="4.5"
          y="4.5"
          width="27"
          height="27"
          rx="7"
          stroke="url(#tuluGrad)"
          strokeWidth="0.8"
          strokeDasharray="2.5 1.5"
          strokeOpacity="0.35"
        />

        <text
          x="18"
          y="24"
          textAnchor="middle"
          fill="url(#tuluGrad)"
          className="font-sans font-bold select-none"
          style={{
            fontFamily: '"Noto Sans Kannada", "Noto Sans", system-ui, sans-serif',
            fontSize: '18px',
            filter: 'drop-shadow(0 1px 3px rgba(0, 0, 0, 0.6))',
          }}
        >
          ತು
        </text>
      </svg>
    </div>
  );
};
