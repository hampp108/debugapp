import React, { useEffect, useRef, useState } from 'react';
import { ART_ASSETS, KingdomId } from '../data/gameWorld';
import { LanguageId } from '../engine/types';

export type BackdropViewVariant =
  | 'home'
  | 'portals'
  | 'map'
  | 'library'
  | 'quests'
  | 'arena'
  | 'bosses'
  | 'playground'
  | 'bestiary'
  | 'base'
  | 'skilltree';

interface CodeverseUniverseBackdropProps {
  variant: BackdropViewVariant;
  activeLanguage?: LanguageId;
  activeKingdomId?: KingdomId;
}

const FIXED_ATMOSPHERE = {
  imageOpacity: 0.60,
  scrim:
    'linear-gradient(90deg, rgba(11,16,13,0.86) 0%, rgba(11,16,13,0.60) 42%, rgba(11,16,13,0.22) 76%, rgba(11,16,13,0.34) 100%), linear-gradient(180deg, rgba(11,16,13,0.44) 0%, rgba(11,16,13,0.22) 45%, rgba(11,15,13,0.88) 100%)',
  ambientWash:
    'radial-gradient(ellipse at 64% 26%, rgba(92,184,122,0.12), transparent 54%), radial-gradient(ellipse at 24% 76%, rgba(229,169,60,0.08), transparent 52%)',
  mistOpacity: 0.70,
  sunbeamOpacity: 0.52,
};

const FIREFLY_MOTES = [
  { left: '14%', top: '74%', size: 3, color: '#9FE870', duration: '18s', delay: '0s' },
  { left: '28%', top: '62%', size: 3, color: '#E5A93C', duration: '21s', delay: '-5s' },
  { left: '44%', top: '78%', size: 4, color: '#9FE870', duration: '23s', delay: '-11s' },
  { left: '58%', top: '54%', size: 3, color: '#E5A93C', duration: '19s', delay: '-3s' },
  { left: '66%', top: '28%', size: 3, color: '#9FE870', duration: '22s', delay: '-8s' },
  { left: '74%', top: '66%', size: 4, color: '#9FE870', duration: '17s', delay: '-14s' },
  { left: '83%', top: '42%', size: 3, color: '#E5A93C', duration: '24s', delay: '-6s' },
  { left: '89%', top: '76%', size: 3, color: '#9FE870', duration: '20s', delay: '-12s' },
  { left: '93%', top: '24%', size: 3, color: '#E5A93C', duration: '22s', delay: '-2s' },
];

export const CodeverseUniverseBackdrop: React.FC<CodeverseUniverseBackdropProps> = () => {
  const [tabHidden, setTabHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false,
  );
  const midParallaxRef = useRef<HTMLDivElement | null>(null);
  const foreParallaxRef = useRef<HTMLDivElement | null>(null);

  // Pause CSS animations automatically when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      setTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Desktop-only subtle parallax on mist & particle layers
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduceMotion) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyTransform = () => {
      rafId = 0;
      if (midParallaxRef.current) {
        midParallaxRef.current.style.transform = `translate3d(${(targetX * -4).toFixed(2)}px, ${(targetY * -2.5).toFixed(2)}px, 0)`;
      }
      if (foreParallaxRef.current) {
        foreParallaxRef.current.style.transform = `translate3d(${(targetX * -8).toFixed(2)}px, ${(targetY * -5).toFixed(2)}px, 0)`;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.visibilityState === 'hidden') return;
      targetX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      targetY = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#0B0F0D] ${
        tabHidden ? 'bg-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* 1. Fixed Emerald Fortress Background (never changes across sections or languages) */}
      <img
        src={ART_ASSETS.mainBackdrop}
        alt=""
        referrerPolicy="no-referrer"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
        style={{ opacity: FIXED_ATMOSPHERE.imageOpacity }}
      />

      {/* 2. Subtle Midground Rune Breath & Sunbeam Shimmer */}
      <div
        ref={midParallaxRef}
        className="absolute inset-0 transition-transform duration-500 ease-out"
      >
        <div
          className="absolute inset-0 animate-intro-sunbeam"
          style={{
            opacity: FIXED_ATMOSPHERE.sunbeamOpacity,
            background:
              'radial-gradient(ellipse 38% 32% at 32% 28%, rgba(250,219,145,0.14) 0%, rgba(159,232,112,0.07) 48%, transparent 78%)',
          }}
        />
        <div
          className="absolute inset-0 animate-kingdom-glow"
          style={{
            background:
              'radial-gradient(ellipse 26% 16% at 69% 24%, rgba(159,232,112,0.14) 0%, rgba(229,169,60,0.08) 48%, transparent 78%)',
          }}
        />
      </div>

      {/* 3. Drifting Clouds, Emerald Mist & Floating Fireflies */}
      <div
        ref={foreParallaxRef}
        className="absolute inset-0"
        style={{ opacity: FIXED_ATMOSPHERE.mistOpacity }}
      >
        <div
          className="absolute -inset-x-12 inset-y-0 animate-kingdom-cloud"
          style={{
            background:
              'radial-gradient(ellipse 46% 18% at 26% 24%, rgba(32,58,42,0.20) 0%, transparent 72%), radial-gradient(ellipse 42% 16% at 76% 32%, rgba(244,230,192,0.08) 0%, transparent 74%)',
          }}
        />
        <div
          className="absolute -inset-x-12 inset-y-0 animate-kingdom-mist"
          style={{
            background:
              'radial-gradient(ellipse 56% 24% at 32% 76%, rgba(24,48,34,0.30) 0%, transparent 72%), radial-gradient(ellipse 48% 22% at 64% 84%, rgba(46,107,71,0.16) 0%, transparent 70%)',
          }}
        />

        {FIREFLY_MOTES.map((mote, idx) => (
          <span
            key={idx}
            className="absolute rounded-full animate-kingdom-particle"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: mote.color,
              boxShadow: `0 0 6px ${mote.color}`,
              animationDuration: mote.duration,
              animationDelay: mote.delay,
            }}
          />
        ))}
      </div>

      {/* 4. Steady Atmosphere Wash */}
      <div
        className="absolute inset-0"
        style={{ background: FIXED_ATMOSPHERE.ambientWash }}
      />

      {/* 5. Steady Charcoal Readability Scrim */}
      <div
        className="absolute inset-0"
        style={{ background: FIXED_ATMOSPHERE.scrim }}
      />
    </div>
  );
};
