import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ART_ASSETS } from '../data/gameWorld';

interface CinematicWorldIntroProps {
  onComplete: () => void;
}

const INTRO_DURATION_MS = 5000;
const REDUCED_MOTION_DURATION_MS = 1200;

const FIREFLIES = [
  { left: '12%', top: '76%', size: 4, color: '#9FE870', duration: '4.8s', delay: '0s' },
  { left: '18%', top: '68%', size: 3, color: '#E5A93C', duration: '5.2s', delay: '-1.4s' },
  { left: '24%', top: '82%', size: 4, color: '#9FE870', duration: '4.4s', delay: '-2.6s' },
  { left: '31%', top: '73%', size: 3, color: '#F5E6B8', duration: '5.4s', delay: '-0.8s' },
  { left: '38%', top: '58%', size: 3, color: '#9FE870', duration: '4.9s', delay: '-1.9s' },
  { left: '54%', top: '78%', size: 4, color: '#E5A93C', duration: '4.6s', delay: '-0.5s' },
  { left: '62%', top: '64%', size: 4, color: '#9FE870', duration: '5.1s', delay: '-2.1s' },
  { left: '69%', top: '42%', size: 3, color: '#F5E6B8', duration: '4.7s', delay: '-1.1s' },
  { left: '76%', top: '52%', size: 4, color: '#E5A93C', duration: '5.5s', delay: '-2.9s' },
  { left: '84%', top: '34%', size: 3, color: '#9FE870', duration: '4.5s', delay: '-0.4s' },
  { left: '89%', top: '66%', size: 4, color: '#E5A93C', duration: '5.0s', delay: '-1.7s' },
  { left: '29%', top: '26%', size: 3, color: '#F5E6B8', duration: '4.8s', delay: '-2.3s' },
];

const CASTLE_WINDOWS = [
  { left: '61.8%', top: '28.2%', delay: '0s' },
  { left: '63.5%', top: '25.8%', delay: '-0.7s' },
  { left: '65.1%', top: '30.5%', delay: '-1.3s' },
  { left: '60.4%', top: '33.4%', delay: '-0.4s' },
  { left: '66.8%', top: '34.2%', delay: '-1.8s' },
];

export const CinematicWorldIntro: React.FC<CinematicWorldIntroProps> = ({
  onComplete,
}) => {
  const [prefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [phase, setPhase] = useState<'reveal' | 'title' | 'portal'>('reveal');
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCompleteRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    if (prefersReducedMotion) {
      setPhase('title');
      const reducedTimer = window.setTimeout(() => {
        setPhase('portal');
      }, 750);
      const doneTimer = window.setTimeout(() => {
        onCompleteRef.current();
      }, REDUCED_MOTION_DURATION_MS);
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.clearTimeout(reducedTimer);
        window.clearTimeout(doneTimer);
      };
    }

    // 0–2s: World reveal; 2–4s: Title reveal; 4–5s: Portal transition & enter main site at 5.0s
    const titleTimer = window.setTimeout(() => {
      setPhase('title');
    }, 1850);

    const portalTimer = window.setTimeout(() => {
      setPhase('portal');
    }, 4000);

    const completeTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, INTRO_DURATION_MS);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(titleTimer);
      window.clearTimeout(portalTimer);
      window.clearTimeout(completeTimer);
    };
  }, [prefersReducedMotion]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Debug Quest world introduction"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'portal' ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: phase === 'portal' ? 0.95 : 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#0E1811] select-none"
    >
      {/* Layer 1: Slow Cinematic Camera Movement across the Emerald Fantasy World */}
      <motion.div
        initial={
          prefersReducedMotion
            ? { scale: 1.02, x: '0%', y: '0%' }
            : { scale: 1.02, x: '-1.2%', y: '1.1%' }
        }
        animate={
          prefersReducedMotion
            ? { scale: 1.02, x: '0%', y: '0%' }
            : phase === 'portal'
            ? { scale: 1.17, x: '-2.6%', y: '-1.2%' }
            : { scale: 1.11, x: '-2.0%', y: '-0.6%' }
        }
        transition={{
          duration: prefersReducedMotion ? 0.2 : 5,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={ART_ASSETS.sunlitKingdomIntro}
          alt="Sunlit emerald fantasy kingdom of the Codeverse"
          referrerPolicy="no-referrer"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />

        {/* Layer 2: Sunlit Sky Beams & Warm Golden Atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-intro-sunbeam"
          style={{
            background:
              'radial-gradient(ellipse 46% 42% at 47% 34%, rgba(250,219,145,0.34) 0%, rgba(159,232,112,0.12) 44%, transparent 76%)',
          }}
        />

        {/* Layer 3: Independent Drifting Morning Clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-16 top-0 h-[44%] animate-map-cloud-a"
          style={{
            background:
              'radial-gradient(ellipse 36% 42% at 22% 38%, rgba(247,240,219,0.22) 0%, transparent 72%), radial-gradient(ellipse 34% 38% at 78% 30%, rgba(245,232,196,0.18) 0%, transparent 74%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-16 top-[10%] h-[38%] animate-map-cloud-b"
          style={{
            background:
              'radial-gradient(ellipse 30% 34% at 48% 42%, rgba(255,244,214,0.18) 0%, transparent 70%), radial-gradient(ellipse 32% 30% at 88% 48%, rgba(226,238,214,0.14) 0%, transparent 72%)',
          }}
        />

        {/* Layer 4: Floating Islands Levitation Aura & Cascading Shimmering Waterfalls */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[25%] top-[10%] h-[22%] w-[18%] animate-float-slow"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 62%, rgba(159,232,112,0.22) 0%, rgba(229,169,60,0.12) 52%, transparent 78%)',
          }}
        />

        {/* Left & Main Island Waterfall Streams */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[22.2%] top-[23%] h-[25%] w-[1.8%] overflow-hidden opacity-75"
        >
          <div
            className="h-[150%] w-full animate-waterfall-flow"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(235,252,240,0.68) 38%, rgba(159,232,112,0.45) 75%, transparent 100%)',
            }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[31.2%] top-[29%] h-[30%] w-[3.6%] overflow-hidden opacity-85"
        >
          <div
            className="h-[150%] w-full animate-waterfall-flow"
            style={{
              animationDuration: '2.2s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(248,255,244,0.78) 35%, rgba(164,234,186,0.52) 72%, transparent 100%)',
            }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[34.6%] top-[30%] h-[27%] w-[2.6%] overflow-hidden opacity-80"
        >
          <div
            className="h-[150%] w-full animate-waterfall-flow"
            style={{
              animationDuration: '2.6s',
              animationDelay: '-0.9s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(248,255,244,0.72) 40%, rgba(145,222,175,0.45) 76%, transparent 100%)',
            }}
          />
        </div>

        {/* Waterfall Mist Plume & Winding River Reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[26%] top-[52%] h-[14%] w-[16%] animate-kingdom-mist"
          style={{
            background:
              'radial-gradient(ellipse 62% 52% at 50% 52%, rgba(232,248,229,0.34) 0%, rgba(159,232,112,0.12) 56%, transparent 80%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[24%] top-[62%] h-[32%] w-[26%] animate-intro-river"
          style={{
            background:
              'radial-gradient(ellipse 46% 36% at 50% 45%, rgba(196,246,204,0.22) 0%, rgba(229,169,60,0.08) 54%, transparent 82%)',
          }}
        />

        {/* Layer 5: Central Castle Glowing Windows & Animated Spire Pennants */}
        {CASTLE_WINDOWS.map((win, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full animate-crystal-pulse"
            style={{
              left: win.left,
              top: win.top,
              animationDelay: win.delay,
              backgroundColor: 'rgba(255,214,124,0.85)',
              boxShadow: '0 0 12px rgba(245,193,86,0.9)',
            }}
          />
        ))}

        {/* Fluttering Castle Flags */}
        <svg
          viewBox="0 0 1000 562"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g transform="translate(632 52)">
            <path
              d="M0 0 L18 4 L0 9 Z"
              fill="#E5A93C"
              className="animate-intro-flag"
            />
          </g>
          <g transform="translate(579 98)">
            <path
              d="M0 0 L14 3 L0 7 Z"
              fill="#9FE870"
              className="animate-intro-flag"
              style={{ animationDelay: '-0.8s' }}
            />
          </g>
          <g transform="translate(684 114)">
            <path
              d="M0 0 L14 3 L0 7 Z"
              fill="#E5A93C"
              className="animate-intro-flag"
              style={{ animationDelay: '-1.3s' }}
            />
          </g>
        </svg>

        {/* Layer 6: Glowing Golden-Lime Magical Pathway & Forest Portal Glade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[52%] top-[53%] h-[42%] w-[20%] animate-intro-pathway"
          style={{
            background:
              'radial-gradient(ellipse 38% 48% at 54% 55%, rgba(198,247,122,0.28) 0%, rgba(229,169,60,0.14) 48%, transparent 78%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[18%] top-[72%] h-[18%] w-[14%] animate-crystal-pulse"
          style={{
            background:
              'radial-gradient(circle, rgba(159,232,112,0.34) 0%, rgba(229,169,60,0.12) 48%, transparent 75%)',
          }}
        />

        {/* Layer 7: Flying Sky Creatures */}
        <svg
          viewBox="0 0 1000 562"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <g className="animate-bird-glide" style={{ animationDuration: '9s' }}>
            <path
              d="M 290 112 Q 296 106 302 112 Q 308 106 314 112"
              fill="none"
              stroke="#4B3E28"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M 326 125 Q 331 120 336 125 Q 341 120 346 125"
              fill="none"
              stroke="#4B3E28"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
          <g
            className="animate-bird-glide"
            style={{ animationDuration: '11s', animationDelay: '-3.5s' }}
          >
            <path
              d="M 520 132 Q 525 127 530 132 Q 535 127 540 132"
              fill="none"
              stroke="#5A4A2E"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M 552 120 Q 556 116 560 120 Q 564 116 568 120"
              fill="none"
              stroke="#5A4A2E"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        </svg>

        {/* Layer 8: Floating Golden & Emerald Fireflies */}
        {FIREFLIES.map((mote, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full animate-kingdom-particle"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: mote.color,
              boxShadow: `0 0 8px ${mote.color}`,
              animationDuration: mote.duration,
              animationDelay: mote.delay,
            }}
          />
        ))}
      </motion.div>

      {/* Atmospheric Edge Depth Scrim for Legible Golden Title */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 50% 50%, rgba(11,19,14,0.34) 0%, rgba(11,17,13,0.46) 62%, rgba(9,14,11,0.72) 100%)',
        }}
      />

      {/* Phase 2 (2–4s): Golden Title & Subtitle Reveal */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={
            phase === 'reveal'
              ? { opacity: 0, y: 18, scale: 0.96 }
              : phase === 'title'
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: -8, scale: 1.04 }
          }
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-3xl"
        >
          {/* Subtle Emerald & Golden Halo Behind Title */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-12 -inset-y-10 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(159,232,112,0.22) 0%, rgba(229,169,60,0.14) 44%, transparent 72%)',
            }}
          />

          <p className="relative font-label text-xs sm:text-sm font-semibold tracking-[0.32em] text-[#9FE870] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            Welcome to the Codeverse
          </p>

          <h1
            className="relative mt-3 font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.1em] text-transparent bg-clip-text bg-gradient-to-b from-[#FFF3D1] via-[#E5A93C] to-[#B97F22]"
            style={{
              filter: 'drop-shadow(0 4px 22px rgba(10, 18, 13, 0.92))',
            }}
          >
            DEBUG QUEST
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={
              phase === 'title'
                ? { opacity: 1, y: 0 }
                : phase === 'portal'
                ? { opacity: 0, y: -4 }
                : { opacity: 0, y: 10 }
            }
            transition={{ duration: 0.55, delay: phase === 'title' ? 0.25 : 0 }}
            className="relative mt-3 font-display text-sm sm:text-lg font-semibold tracking-[0.28em] text-[#EAE4D3] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
          >
            THE BATTLE AGAINST BUGS
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={phase === 'title' ? { opacity: 0.92 } : { opacity: 0 }}
            transition={{ duration: 0.5, delay: phase === 'title' ? 0.48 : 0 }}
            className="relative mx-auto mt-4 max-w-xl text-xs sm:text-sm text-[#DCE5D7] leading-relaxed drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)]"
          >
            An ancient world has fallen into chaos. Restore the kingdoms, master the art of programming, and defeat the bugs that threaten Codeverse.
          </motion.p>
        </motion.div>
      </div>

      {/* Phase 3 (4–5s): Magical Portal Light Transition */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={
          phase === 'portal'
            ? { opacity: [0, 0.72, 0], scale: [0.6, 1.35, 1.7] }
            : { opacity: 0, scale: 0.6 }
        }
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,244,212,0.58) 0%, rgba(159,232,112,0.34) 36%, rgba(11,15,13,0.1) 70%)',
        }}
      />

      {/* Non-blocking Skip Intro Control + Subtle 5s Progress Line */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-between px-6">
        <div className="h-[2px] w-28 sm:w-40 overflow-hidden rounded-full bg-[#EAE4D3]/20">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: prefersReducedMotion ? 1.15 : 4.95,
              ease: 'linear',
            }}
            className="h-full w-full origin-left bg-gradient-to-r from-[#9FE870] to-[#E5A93C]"
          />
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="pointer-events-auto rounded-lg border border-[#EAE4D3]/25 bg-[#0E1610]/70 px-3.5 py-1.5 text-xs font-medium text-[#EAE4D3] backdrop-blur-sm hover:border-[#9FE870] hover:text-[#9FE870] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Skip Intro
        </button>
      </div>
    </motion.div>
  );
};
