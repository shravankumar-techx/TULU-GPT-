import React, { useCallback } from 'react';
import { Languages, Utensils, Sparkles, Compass, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';
import { STARTER_PROMPTS } from '../../constants/prompts';
import { useIsFinePointer, usePrefersReducedMotion } from '../../hooks/useMotion';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
}

const ICON_BY_ID: Record<string, React.ElementType> = {
  'tulu-phrases': Languages,
  'kannada-cuisine': Utensils,
  'roman-tulu-travel': Compass,
  'english-yakshagana': Sparkles,
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectPrompt }) => {
  const isFinePointer = useIsFinePointer();
  const prefersReduced = usePrefersReducedMotion();

  const handleCardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!isFinePointer || prefersReduced || e.pointerType !== 'mouse') return;
      const card = e.currentTarget;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    },
    [isFinePointer, prefersReduced]
  );

  return (
    <div className="flex-1 flex flex-col justify-center items-center max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 relative z-10 select-none">
      <div className="mb-5 relative animate-fluid">
        <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-amber-400/15 via-cyan-500/15 to-purple-500/15 blur-xl pointer-events-none" />
        <BrandLogo size={92} glow={true} active={true} />
      </div>

      <div className="text-center mb-10 max-w-2xl">
        <h1
          className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3 animate-fluid"
          style={{ animationDelay: '60ms' }}
        >
          Namaskara! <span className="text-gemini-gradient">Ask TULU GPT anything</span>
        </h1>
        <p
          className="text-sm sm:text-base text-futuristic-shimmer leading-relaxed font-normal animate-fluid"
          style={{ animationDelay: '130ms' }}
        >
          Speak or type in Tulu, Kannada, or English
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full">
        {STARTER_PROMPTS.map((card, index) => {
          const Icon = ICON_BY_ID[card.id] || Sparkles;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectPrompt(card.query)}
              onPointerMove={handleCardPointerMove}
              style={{ '--stagger-index': index } as React.CSSProperties}
              className="stagger-card spotlight-card gemini-surface-card group text-left p-4 sm:p-5 rounded-2xl flex flex-col justify-between cursor-pointer hover:-translate-y-0.5 active:scale-[0.985] focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 group-hover:text-cyan-300/90 transition-colors">
                    {card.category}
                  </span>
                  <div className="p-1.5 rounded-lg bg-[#131314]/90 border border-[#2C2D2E] group-hover:border-cyan-400/40 group-hover:shadow-[0_0_12px_rgba(56,189,248,0.2)] transition-all">
                    <Icon className="w-3.5 h-3.5 text-gray-400 group-hover:text-cyan-400 transition-colors" />
                  </div>
                </div>

                <p className="text-sm sm:text-[15px] font-medium text-[#E3E3E3] group-hover:text-white transition-colors leading-snug">
                  {card.title}
                </p>
              </div>

              <div className="relative z-10 mt-4 pt-2.5 border-t border-[#2C2D2E]/80 flex items-center justify-between text-xs text-gray-500 group-hover:text-gray-300 transition-colors">
                <span className="text-[11px]">Click to ask</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#4E82EE] group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
