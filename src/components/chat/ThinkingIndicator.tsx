import React from 'react';
import { BrandLogo } from '../brand/BrandLogo';

interface ThinkingIndicatorProps {
  loadingType: 'text' | 'voice';
}

export const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({
  loadingType,
}) => {
  return (
    <div className="flex items-start gap-3.5 my-7 animate-msg-ai">
      <div className="shrink-0 mt-1">
        <BrandLogo size={32} glow={true} active={true} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="font-semibold text-xs sm:text-sm text-white">
            TULU GPT
          </span>
        </div>

        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#1E1F20]/90 backdrop-blur-sm border border-[#2C2D2E] shadow-card-glow">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span
              className="w-1.5 h-1.5 rounded-full bg-cyan-400 motion-safe:animate-bounce"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#4E82EE] motion-safe:animate-bounce"
              style={{ animationDelay: '140ms' }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#9B72CF] motion-safe:animate-bounce"
              style={{ animationDelay: '280ms' }}
            />
          </div>
          <span className="text-sm text-futuristic-shimmer font-medium">
            {loadingType === 'voice'
              ? 'Listening & transcribing...'
              : 'Thinking...'}
          </span>
        </div>
      </div>
    </div>
  );
};
