import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/useMotion';

interface IntroSplashProps {
  onComplete: () => void;
}

type IntroStage = 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'done';

const AMBIENT_PARTICLES = [
  { top: '22%', left: '20%', size: 3, delay: '0s', color: '#38BDF8' },
  { top: '30%', left: '78%', size: 2.5, delay: '0.2s', color: '#9B72CF' },
  { top: '68%', left: '25%', size: 2, delay: '0.35s', color: '#4E82EE' },
  { top: '72%', left: '74%', size: 3, delay: '0.15s', color: '#D96570' },
  { top: '18%', left: '54%', size: 2, delay: '0.4s', color: '#38BDF8' },
  { top: '80%', left: '48%', size: 2.5, delay: '0.25s', color: '#9B72CF' },
];

export const IntroSplash: React.FC<IntroSplashProps> = ({ onComplete }) => {
  const prefersReduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<IntroStage>(prefersReduced ? 'stage4' : 'stage1');
  const skipTimerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    setStage('done');
    onComplete();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    setStage('stage4');
    if (skipTimerRef.current !== null) {
      clearTimeout(skipTimerRef.current);
    }
    skipTimerRef.current = window.setTimeout(() => {
      skipTimerRef.current = null;
      finishIntro();
    }, prefersReduced ? 80 : 350);
  }, [finishIntro, prefersReduced]);

  useEffect(() => {
    return () => {
      if (skipTimerRef.current !== null) {
        clearTimeout(skipTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  useEffect(() => {
    if (prefersReduced) {
      const reducedTimer = window.setTimeout(() => {
        finishIntro();
      }, 280);
      return () => clearTimeout(reducedTimer);
    }

    const t2 = window.setTimeout(() => setStage('stage2'), 280);
    const t3 = window.setTimeout(() => setStage('stage3'), 950);
    const t4 = window.setTimeout(() => setStage('stage4'), 2150);
    const tDone = window.setTimeout(() => finishIntro(), 2680);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(tDone);
    };
  }, [prefersReduced, finishIntro]);

  if (stage === 'done') return null;

  const isStage2OrLater = stage === 'stage2' || stage === 'stage3' || stage === 'stage4';
  const isStage3OrLater = stage === 'stage3' || stage === 'stage4';
  const isExiting = stage === 'stage4';

  const brandWords = ['TULU', 'GPT'];

  return (
    <div
      role="dialog"
      aria-label="TULU GPT Introduction"
      aria-modal="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#0A0C12] select-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Stage 1: Atmospheric Deep Glow */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(56, 189, 248, 0.14) 0%, rgba(78, 130, 238, 0.1) 28%, rgba(155, 114, 207, 0.06) 52%, #0A0C12 80%)',
        }}
      />

      {/* Stage 1: Futuristic Light Sweep Across Background */}
      {!prefersReduced && (
        <div
          className="absolute inset-y-0 w-1/3 pointer-events-none animate-intro-sweep"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.06) 45%, rgba(155, 114, 207, 0.09) 55%, transparent 100%)',
          }}
        />
      )}

      {/* Stage 1: Subtle Floating Intelligence Particles */}
      {!prefersReduced &&
        AMBIENT_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full pointer-events-none motion-safe:animate-pulse"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
              animationDelay: p.delay,
              opacity: isStage2OrLater ? 0.55 : 0.25,
              transition: 'opacity 0.6s ease',
            }}
          />
        ))}

      {/* Stage 4: Expanding Light Ring Transition */}
      {isExiting && !prefersReduced && (
        <div
          className="absolute w-48 h-48 rounded-full border border-cyan-400/35 pointer-events-none animate-ring-expand"
          style={{
            boxShadow: '0 0 60px rgba(56, 189, 248, 0.25)',
          }}
        />
      )}

      {/* Center Stage: Official TULU GPT Logo + Brand Reveal */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div
          className={`relative flex items-center justify-center mb-7 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isStage2OrLater
              ? 'opacity-100 scale-100 blur-0'
              : 'opacity-0 scale-75 blur-md'
          }`}
        >
          {/* Glowing Halo Outline */}
          <div
            className={`absolute -inset-5 rounded-3xl transition-opacity duration-700 pointer-events-none ${
              isStage2OrLater ? 'opacity-80' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, rgba(155, 114, 207, 0.2) 50%, transparent 75%)',
              filter: 'blur(18px)',
            }}
          />

          {/* Stage 3: Orbital Micro-Particles Around Logo */}
          {!prefersReduced && (
            <div
              className={`absolute -inset-7 pointer-events-none transition-opacity duration-700 ${
                isStage3OrLater ? 'opacity-100 animate-logo-orbit' : 'opacity-0'
              }`}
            >
              <span
                className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-cyan-400"
                style={{ boxShadow: '0 0 10px #38BDF8' }}
              />
              <span
                className="absolute bottom-1 right-2 w-1 h-1 rounded-full bg-purple-400"
                style={{ boxShadow: '0 0 8px #9B72CF' }}
              />
              <span
                className="absolute top-1/2 left-0 w-1 h-1 rounded-full bg-blue-400"
                style={{ boxShadow: '0 0 8px #4E82EE' }}
              />
            </div>
          )}

          {/* Official Uploaded TULU GPT Logo Asset */}
          <div className={`relative overflow-hidden rounded-3xl p-2 ${!prefersReduced ? 'animate-logo-3d' : ''}`}>
            <img
              src="/tulu-gpt-logo.png"
              alt="TULU GPT Official Logo"
              width={136}
              height={154}
              loading="eager"
              decoding="sync"
              draggable={false}
              className="w-32 h-auto sm:w-36 object-contain relative z-10 select-none drop-shadow-[0_0_24px_rgba(251,191,36,0.28)]"
            />

            {!prefersReduced && isStage2OrLater && (
              <div
                className="absolute inset-0 pointer-events-none animate-logo-sheen"
                style={{
                  background:
                    'linear-gradient(120deg, transparent 25%, rgba(255, 255, 255, 0.35) 50%, transparent 75%)',
                }}
              />
            )}
          </div>
        </div>

        {/* Stage 3: Staggered Brand Reveal */}
        <div className="overflow-hidden mb-2.5">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-wider flex items-center justify-center gap-3">
            {brandWords.map((word, idx) => (
              <span
                key={word}
                className={`inline-block transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  idx === 1 ? 'text-gemini-gradient' : 'text-white'
                } ${
                  isStage3OrLater
                    ? 'opacity-100 translate-y-0 blur-0'
                    : 'opacity-0 translate-y-4 blur-[4px]'
                }`}
                style={{
                  transitionDelay: prefersReduced ? '0ms' : `${idx * 130}ms`,
                }}
              >
                {word}
              </span>
            ))}
          </h1>
        </div>

        {/* Stage 3: Glowing Tagline Reveal */}
        <div
          className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isStage3OrLater
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-3'
          }`}
          style={{ transitionDelay: prefersReduced ? '0ms' : '240ms' }}
        >
          <p className="text-sm sm:text-base font-medium tracking-widest uppercase text-futuristic-shimmer drop-shadow-[0_0_12px_rgba(56,189,248,0.28)]">
            Tulu – Kannada – English AI
          </p>
        </div>
      </div>

      {/* Accessible Skip Intro Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-7 right-6 sm:bottom-8 sm:right-8 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-white bg-[#1E1F20]/80 hover:bg-[#282A2C] border border-[#2C2D2E] hover:border-[#4E82EE]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
        aria-label="Skip introduction animation"
      >
        <span>Skip intro</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
