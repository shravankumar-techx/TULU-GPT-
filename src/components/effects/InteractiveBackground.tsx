import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion, useIsFinePointer } from '../../hooks/useMotion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: 'cyan' | 'blue' | 'purple';
}

const COLOR_MAP: Record<Particle['hue'], string> = {
  cyan: '56, 189, 248',
  blue: '78, 130, 238',
  purple: '155, 114, 207',
};

export const InteractiveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isMobileViewport = width < 768;
    const enablePointerEffects = isFinePointer && !isMobileViewport && !prefersReduced;
    const particleCount = prefersReduced ? 18 : isMobileViewport ? 12 : 34;
    const maxLinkDistance = isMobileViewport ? 95 : 135;

    const pointer = {
      targetX: width / 2,
      targetY: height / 2,
      x: width / 2,
      y: height / 2,
      active: false,
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const hues: Particle['hue'][] = ['cyan', 'blue', 'purple'];
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      radius: 1.1 + Math.random() * 1.4,
      alpha: 0.22 + Math.random() * 0.35,
      hue: hues[i % hues.length],
    }));

    const handleMouseMove = (e: MouseEvent) => {
      if (!enablePointerEffects) return;
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = '0';
      }
    };

    const drawFrame = (animatePositions: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (enablePointerEffects && pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.14;
        pointer.y += (pointer.targetY - pointer.y) * 0.14;

        if (spotlightRef.current) {
          spotlightRef.current.style.opacity = '1';
          spotlightRef.current.style.transform = `translate3d(${pointer.x - 210}px, ${pointer.y - 210}px, 0)`;
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (animatePositions) {
          if (enablePointerEffects && pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const influenceRadius = 140;

            if (distSq > 1 && distSq < influenceRadius * influenceRadius) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / influenceRadius) * 0.35;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.985;
          p.vy *= 0.985;

          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.12) {
            p.vx += (Math.random() - 0.5) * 0.03;
            p.vy += (Math.random() - 0.5) * 0.03;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        let nodeAlpha = p.alpha;
        let nodeRadius = p.radius;
        if (enablePointerEffects && pointer.active) {
          const distToCursor = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (distToCursor < 150) {
            const proximity = 1 - distToCursor / 150;
            nodeAlpha = Math.min(0.85, p.alpha + proximity * 0.45);
            nodeRadius = p.radius + proximity * 1.1;
          }
        }

        const rgb = COLOR_MAP[p.hue];
        ctx.beginPath();
        ctx.arc(p.x, p.y, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${nodeAlpha})`;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxLinkDistance) {
            const lineAlpha = (1 - dist / maxLinkDistance) * 0.095;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(78, 130, 238, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }
    };

    if (prefersReduced) {
      drawFrame(false);
    } else {
      const tick = () => {
        if (!document.hidden) {
          drawFrame(true);
        }
        animationFrameId = requestAnimationFrame(tick);
      };
      animationFrameId = requestAnimationFrame(tick);
    }

    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeCanvas();
        if (prefersReduced) drawFrame(false);
      }, 150);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    if (enablePointerEffects) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      if (resizeTimer !== null) clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [prefersReduced, isFinePointer]);

  return (
    <div className="gemini-ambient-bg" aria-hidden="true">
      <div className="gemini-ambient-blob" />
      <div className="gemini-ambient-blob-secondary" />
      <div className="gemini-light-wave" />

      {isFinePointer && !prefersReduced && (
        <div
          ref={spotlightRef}
          className="fixed top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none opacity-0 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.085) 0%, rgba(78, 130, 238, 0.055) 32%, rgba(155, 114, 207, 0.03) 56%, transparent 75%)',
            willChange: 'transform, opacity',
          }}
        />
      )}

      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
      />
    </div>
  );
};
