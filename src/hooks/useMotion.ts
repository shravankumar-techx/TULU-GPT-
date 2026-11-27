import { useEffect, useState, useRef, useCallback } from 'react';

/**
 * Tracks the user's `prefers-reduced-motion` OS/browser setting reactively.
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReduced;
}

/**
 * Returns true only on desktop/mouse-like devices (`pointer: fine` & `hover: hover`).
 * Used to disable desktop cursor-following effects on touch devices.
 */
export function useIsFinePointer(): boolean {
  const [isFine, setIsFine] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: fine) and (hover: hover)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const onChange = (e: MediaQueryListEvent) => setIsFine(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isFine;
}

/**
 * Lightweight GPU-accelerated subtle magnetic pull effect for interactive elements.
 * Automatically disabled on touch devices and when `prefers-reduced-motion` is enabled.
 */
export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(
  strength = 0.2,
  maxOffset = 5
) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const prefersReduced = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (prefersReduced || !isFinePointer || !ref.current) return;
      if (e.pointerType !== 'mouse') return;

      const el = ref.current;
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const rawDx = (clientX - centerX) * strength;
        const rawDy = (clientY - centerY) * strength;

        const dx = Math.max(-maxOffset, Math.min(maxOffset, rawDx));
        const dy = Math.max(-maxOffset, Math.min(maxOffset, rawDy));

        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
    },
    [prefersReduced, isFinePointer, strength, maxOffset]
  );

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return {
    ref,
    magneticProps: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
    },
  };
}

/**
 * Uses IntersectionObserver to trigger smooth scroll-entry reveals.
 * Immediately returns visible=true when reduced motion is enabled or IO is unavailable.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  threshold = 0
) {
  const ref = useRef<T | null>(null);
  const prefersReduced = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState<boolean>(prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: '120px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReduced, threshold]);

  return { ref, isVisible };
}
