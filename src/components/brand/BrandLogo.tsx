import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
  active?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 28,
  className = '',
  glow = true,
  active = false,
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 relative ${className}`}
      style={{ width: size, height: size }}
    >
      {glow && (
        <div
          className={`absolute -inset-1 rounded-full blur-md transition-opacity duration-500 motion-safe:animate-sparkle-pulse pointer-events-none ${
            active ? 'opacity-95 scale-110' : 'opacity-60'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(251, 191, 36, 0.36) 0%, rgba(56, 189, 248, 0.34) 45%, rgba(155, 114, 207, 0.28) 75%, transparent 100%)',
          }}
        />
      )}
      <img
        src="/tulu-gpt-logo.png"
        alt="TULU GPT Logo"
        width={size}
        height={size}
        decoding="async"
        draggable={false}
        className={`w-full h-full object-contain relative z-10 select-none transition-transform duration-300 ${
          active ? 'scale-105' : ''
        }`}
      />
    </div>
  );
};

// Backward-compatible alias
export const GeminiSparkle = BrandLogo;
