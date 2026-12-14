import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Crown, Lock, Compass } from 'lucide-react';
import { Kingdom, KingdomId } from '../data/gameWorld';

export interface LeySegment {
  from: { x: number; y: number };
  to: { x: number; y: number };
  restored: boolean;
  unlocked: boolean;
}

export const KingdomCrestIcon: React.FC<{
  kingdomId: KingdomId;
  className?: string;
}> = ({ kingdomId, className = 'h-6 w-6' }) => {
  switch (kingdomId) {
    case 'syntax-forest':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 4C11 9.5 8 14.2 8 18.5C8 22.8 11.4 25.8 16 26.5C20.6 25.8 24 22.8 24 18.5C24 14.2 21 9.5 16 4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M16 10V28M16 17L12 14M16 20.5L20 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'loop-labyrinth':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="1.8" strokeDasharray="12 4" />
          <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="1.8" strokeDasharray="8 4" />
          <circle cx="16" cy="16" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'array-arena':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="10" width="6" height="12" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
          <rect x="13" y="7" width="6" height="18" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
          <rect x="21" y="10" width="6" height="12" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'logic-dungeon':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <polygon
            points="16,4 26,14 22,27 10,27 6,14"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M16 4V27M10 15H22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'function-fortress':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
          <path
            d="M16 4V7.5M16 24.5V28M4 16H7.5M24.5 16H28M7.5 7.5L10 10M22 22L24.5 24.5M24.5 7.5L22 10M10 22L7.5 24.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'recursion-realm':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 16C16 13.8 18.2 12.5 20 13.8C22.4 15.5 21.8 19.8 18.5 21.2C14.2 23 9.5 19.6 9.8 14.5C10.2 8.2 16.5 4.8 22.5 6.8C26.5 8.2 28.5 12.5 27.5 17"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="16" cy="16" r="1.8" fill="currentColor" />
        </svg>
      );
  }
};

export const MapBiomeAtmosphereLayer: React.FC<{
  hoveredId: KingdomId | null;
  selectedId: KingdomId;
}> = ({ hoveredId, selectedId }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle Vignette + Soft Mask Patches blending map labels smoothly into environment */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(11,15,13,0.02) 45%, rgba(11,15,13,0.58) 100%)',
        }}
      />

      {/* Soft mist pockets cleanly muting small baked-in geographic sub-captions beneath real RPG nameplates */}
      {[
        { x: '25.5%', y: '38%', w: '14%', h: '5.5%', bg: 'radial-gradient(ellipse, rgba(16,28,18,0.88) 28%, transparent 72%)' },
        { x: '66.5%', y: '36%', w: '16%', h: '5.5%', bg: 'radial-gradient(ellipse, rgba(22,27,22,0.86) 28%, transparent 72%)' },
        { x: '53.5%', y: '56%', w: '14%', h: '6%', bg: 'radial-gradient(ellipse, rgba(18,32,34,0.84) 28%, transparent 72%)' },
        { x: '90.5%', y: '60%', w: '14%', h: '6.5%', bg: 'radial-gradient(ellipse, rgba(22,28,26,0.86) 30%, transparent 74%)' },
        { x: '88%', y: '71.5%', w: '11%', h: '5.5%', bg: 'radial-gradient(ellipse, rgba(20,25,24,0.82) 25%, transparent 74%)' },
        { x: '60.5%', y: '77%', w: '15%', h: '6%', bg: 'radial-gradient(ellipse, rgba(28,18,14,0.86) 28%, transparent 72%)' },
        { x: '22%', y: '90.5%', w: '15%', h: '5.5%', bg: 'radial-gradient(ellipse, rgba(24,22,18,0.86) 28%, transparent 72%)' },
        { x: '32%', y: '86.5%', w: '12%', h: '5.5%', bg: 'radial-gradient(ellipse, rgba(20,24,28,0.85) 28%, transparent 72%)' },
      ].map((patch, idx) => (
        <div
          key={idx}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: patch.x, top: patch.y, width: patch.w, height: patch.h, background: patch.bg }}
        />
      ))}

      {/* Active/Hover Biome Ambient Illumination Glow */}
      {[
        { id: 'syntax-forest' as KingdomId, x: '25.5%', y: '25%', color: 'rgba(159,232,112,0.28)' },
        { id: 'loop-labyrinth' as KingdomId, x: '66.5%', y: '22%', color: 'rgba(229,169,60,0.26)' },
        { id: 'array-arena' as KingdomId, x: '87%', y: '44%', color: 'rgba(212,123,62,0.28)' },
        { id: 'logic-dungeon' as KingdomId, x: '60.5%', y: '71%', color: 'rgba(159,232,112,0.25)' },
        { id: 'function-fortress' as KingdomId, x: '53.5%', y: '41%', color: 'rgba(229,169,60,0.30)' },
        { id: 'recursion-realm' as KingdomId, x: '24.5%', y: '75%', color: 'rgba(159,232,112,0.26)' },
      ].map((halo) => {
        const lit = hoveredId === halo.id || selectedId === halo.id;
        return (
          <div
            key={halo.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500"
            style={{
              left: halo.x,
              top: halo.y,
              width: '280px',
              height: '210px',
              opacity: lit ? 0.95 : 0.16,
              background: `radial-gradient(ellipse at center, ${halo.color} 0%, transparent 70%)`,
            }}
          />
        );
      })}

      {/* 1. SYNTAX FOREST: Sunbeam canopy glow + drifting emerald fireflies */}
      <div
        className="absolute animate-kingdom-glow"
        style={{
          left: '16%',
          top: '4%',
          width: '20%',
          height: '32%',
          background:
            'linear-gradient(155deg, rgba(229,212,128,0.16) 0%, rgba(159,232,112,0.08) 45%, transparent 78%)',
        }}
      />
      {[
        { left: '17%', top: '26%', delay: '0s', dur: '14s' },
        { left: '22%', top: '19%', delay: '-4s', dur: '17s' },
        { left: '31%', top: '23%', delay: '-9s', dur: '15s' },
        { left: '28%', top: '31%', delay: '-6s', dur: '18s' },
        { left: '19%', top: '33%', delay: '-11s', dur: '16s' },
      ].map((f, i) => (
        <span
          key={`ff-${i}`}
          className="absolute h-1.5 w-1.5 rounded-full bg-[#9FE870] shadow-[0_0_8px_#9FE870] animate-kingdom-particle"
          style={{ left: f.left, top: f.top, animationDelay: f.delay, animationDuration: f.dur }}
        />
      ))}

      {/* 2. LOOP LABYRINTH: Slow rotating arcane maze seal */}
      <svg
        viewBox="0 0 120 120"
        className="absolute -translate-x-1/2 -translate-y-1/2 w-[210px] h-[210px] opacity-45 animate-spin-slow"
        style={{ left: '66.5%', top: '22%' }}
      >
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="#E5A93C"
          strokeWidth="0.9"
          strokeDasharray="10 8"
          strokeOpacity="0.65"
        />
        <circle
          cx="60"
          cy="60"
          r="38"
          fill="none"
          stroke="#9FE870"
          strokeWidth="0.7"
          strokeDasharray="6 10"
          strokeOpacity="0.55"
        />
      </svg>

      {/* 3. FUNCTION FORTRESS: Rotating Brass Gears & Twin Flowing Waterfalls */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: '55.8%', top: '36.5%', width: '74px', height: '74px' }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-55 animate-spin-slow text-[#E5A93C]">
          <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="3.5" strokeDasharray="10 6" />
          <circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M50 12V88M12 50H88M23 23L77 77M77 23L23 77" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.6" />
        </svg>
      </div>
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: '51.2%', top: '39.5%', width: '48px', height: '48px' }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-50 animate-spin-reverse-slow text-[#9FE870]">
          <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="8 6" />
          <circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Twin Waterfall Shimmer Streams below Clockwork Citadel */}
      <div
        className="absolute overflow-hidden rounded-full opacity-65"
        style={{ left: '43.1%', top: '48.8%', width: '2.1%', height: '10.5%' }}
      >
        <div
          className="h-full w-full animate-waterfall-flow"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(190,242,216,0.75) 35%, rgba(159,232,112,0.5) 70%, transparent 100%)',
          }}
        />
      </div>
      <div
        className="absolute overflow-hidden rounded-full opacity-65"
        style={{ left: '48.2%', top: '49.6%', width: '2.3%', height: '10.5%' }}
      >
        <div
          className="h-full w-full animate-waterfall-flow"
          style={{
            animationDelay: '-1.3s',
            background:
              'linear-gradient(180deg, transparent 0%, rgba(190,242,216,0.75) 35%, rgba(159,232,112,0.5) 70%, transparent 100%)',
          }}
        />
      </div>

      {/* Winding River Flowing Water Shimmer SVG */}
      <svg viewBox="0 0 1600 1000" className="absolute inset-0 h-full w-full opacity-70">
        <defs>
          <linearGradient id="continentRiverShimmer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A9F3D0" stopOpacity="0" />
            <stop offset="50%" stopColor="#9FE870" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#8FD4BE" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 730 580 C 720 640, 620 690, 635 765 C 648 825, 690 885, 760 950"
          fill="none"
          stroke="url(#continentRiverShimmer)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="18 22"
          className="animate-ley-flow"
        />
        <path
          d="M 940 585 C 1020 615, 1130 670, 1210 735"
          fill="none"
          stroke="url(#continentRiverShimmer)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="14 20"
          className="animate-ley-flow"
        />
      </svg>

      {/* 4. LOGIC DUNGEON: Pulsing subterranean crystal shards */}
      {[
        { left: '53.5%', top: '74%', color: '#9FE870', delay: '0s' },
        { left: '61%', top: '65%', color: '#E5A93C', delay: '-1.6s' },
        { left: '66.5%', top: '76%', color: '#9FE870', delay: '-3.1s' },
      ].map((c, idx) => (
        <div
          key={`crys-${idx}`}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full animate-crystal-pulse"
          style={{
            left: c.left,
            top: c.top,
            width: '34px',
            height: '34px',
            animationDelay: c.delay,
            background: `radial-gradient(circle, ${c.color}66 0%, transparent 72%)`,
          }}
        />
      ))}

      {/* 5. ARRAY ARENA: Floating platform shimmer & drifting sky motes */}
      {[
        { left: '84%', top: '34%', delay: '-2s', dur: '16s' },
        { left: '92%', top: '42%', delay: '-7s', dur: '19s' },
        { left: '88%', top: '52%', delay: '-11s', dur: '15s' },
      ].map((m, i) => (
        <span
          key={`aa-${i}`}
          className="absolute h-1.5 w-1.5 rounded-full bg-[#E5A93C] shadow-[0_0_8px_#E5A93C] animate-kingdom-particle"
          style={{ left: m.left, top: m.top, animationDelay: m.delay, animationDuration: m.dur }}
        />
      ))}

      {/* 6. RECURSION REALM: Swirling Dimensional Void Rift Vortex */}
      <svg
        viewBox="0 0 120 120"
        className="absolute -translate-x-1/2 -translate-y-1/2 w-[155px] h-[155px] opacity-65 animate-spin-slow"
        style={{ left: '32%', top: '76.5%' }}
      >
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="#9FE870"
          strokeWidth="1.2"
          strokeDasharray="16 10"
          strokeOpacity="0.6"
        />
        <circle
          cx="60"
          cy="60"
          r="30"
          fill="none"
          stroke="#E5A93C"
          strokeWidth="1.2"
          strokeDasharray="10 8"
          strokeOpacity="0.7"
        />
      </svg>

      {/* Drifting Atmospheric Clouds */}
      <div
        className="absolute -top-6 left-[8%] w-[46%] h-[24%] animate-map-cloud-a"
        style={{
          background:
            'radial-gradient(ellipse 46% 38% at 50% 50%, rgba(226,238,228,0.13) 0%, rgba(160,196,172,0.05) 48%, transparent 76%)',
        }}
      />
      <div
        className="absolute top-[52%] left-[44%] w-[48%] h-[26%] animate-map-cloud-b"
        style={{
          background:
            'radial-gradient(ellipse 48% 36% at 50% 50%, rgba(196,222,202,0.10) 0%, rgba(159,232,112,0.04) 45%, transparent 75%)',
        }}
      />

      {/* Tiny Soaring Birds Crossing the Fantasy Skies */}
      <svg
        viewBox="0 0 36 16"
        className="absolute w-7 h-3.5 text-[#EAE4D3]/75 animate-bird-glide"
        style={{ left: '42%', top: '14%' }}
      >
        <path d="M2 10 Q8 4 14 9 Q20 4 26 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <svg
        viewBox="0 0 36 16"
        className="absolute w-6 h-3 text-[#E5A93C]/70 animate-bird-glide"
        style={{ left: '72%', top: '29%', animationDelay: '-9s' }}
      >
        <path d="M2 10 Q8 4 14 9 Q20 4 26 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
};

export const MapPathwaysLayer: React.FC<{
  leyPaths: LeySegment[];
}> = ({ leyPaths }) => {
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <filter id="leyGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {leyPaths.map((seg, idx) => {
        const x1 = (seg.from.x / 100) * 1600;
        const y1 = (seg.from.y / 100) * 1000;
        const x2 = (seg.to.x / 100) * 1600;
        const y2 = (seg.to.y / 100) * 1000;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        // Subtle cartographic arc perpendicular to segment
        const dx = x2 - x1;
        const dy = y2 - y1;
        const curveSign = idx % 2 === 0 ? -1 : 1;
        const cx = mx - dy * 0.14 * curveSign;
        const cy = my + dx * 0.14 * curveSign;
        const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;

        return (
          <g key={idx}>
            {/* Dark carved route bed for clear contrast on bright terrain */}
            <path
              d={pathD}
              fill="none"
              stroke="#090D0B"
              strokeWidth={seg.restored ? 9 : 7}
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
            {/* Main mystical route line */}
            <path
              d={pathD}
              fill="none"
              stroke={seg.restored ? '#9FE870' : seg.unlocked ? '#E5A93C' : '#5E6C5F'}
              strokeWidth={seg.restored ? 3.2 : seg.unlocked ? 2.6 : 2}
              strokeOpacity={seg.restored ? 0.92 : seg.unlocked ? 0.72 : 0.45}
              strokeDasharray={seg.restored ? '18 10' : seg.unlocked ? '12 10' : '6 10'}
              filter={seg.restored || seg.unlocked ? 'url(#leyGlow)' : undefined}
              className={seg.restored || seg.unlocked ? 'animate-ley-flow' : undefined}
            />
          </g>
        );
      })}
    </svg>
  );
};

interface KingdomLandmarkMarkerProps {
  kingdom: Kingdom;
  done: number;
  total: number;
  langName: string;
  unlocked: boolean;
  requirementText: string;
  hasBoss: boolean;
  bossDefeated: boolean;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onEnterModal: () => void;
  onHoverChange: (hovered: boolean) => void;
}

export const KingdomLandmarkMarker: React.FC<KingdomLandmarkMarkerProps> = ({
  kingdom,
  done,
  total,
  langName,
  unlocked,
  requirementText,
  hasBoss,
  bossDefeated,
  isSelected,
  isHovered,
  onSelect,
  onEnterModal,
  onHoverChange,
}) => {
  const isRestored = total > 0 && done === total;
  const openCount = Math.max(0, total - done);

  // Position tooltip smartly inside viewport bounds so it never clips
  const placeBelow = kingdom.mapPosition.y < 38;
  const alignRight = kingdom.mapPosition.x > 74;
  const alignLeft = kingdom.mapPosition.x < 24;

  const tooltipPosClass = `${
    placeBelow ? 'top-full mt-3' : 'bottom-full mb-3'
  } ${
    alignRight ? 'right-0' : alignLeft ? 'left-0' : 'left-1/2 -translate-x-1/2'
  }`;

  return (
    <div
      style={{
        left: `${kingdom.mapPosition.x}%`,
        top: `${kingdom.mapPosition.y}%`,
      }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 ${
        isHovered ? 'z-30' : isSelected ? 'z-20' : 'z-10'
      }`}
    >
      {/* Rich Floating Hover Card */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: placeBelow ? -6 : 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placeBelow ? -4 : 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`pointer-events-none absolute ${tooltipPosClass} w-64 rounded-xl border border-[#435241] bg-[#0B0F0D]/96 p-3.5 shadow-[0_14px_38px_rgba(0,0,0,0.75)] backdrop-blur-md z-40`}
          >
            <div className="flex items-center justify-between text-[10px] font-medium text-[#E5A93C]">
              <span>
                {kingdom.subtitle} · {kingdom.difficulty}
              </span>
              <span className="font-mono text-[#9FE870] tabular-nums">
                {total === 0 ? 'Concept' : `${done}/${total} Quests`}
              </span>
            </div>
            <div className="mt-1 font-display text-sm font-bold text-[#EAE4D3]">
              {kingdom.name}
            </div>
            <div className="text-[11px] font-medium text-[#9FE870] mt-0.5">
              {kingdom.topic}
            </div>
            <p className="mt-1.5 text-[11px] text-[#B8C4B5] leading-snug line-clamp-2">
              {kingdom.lore}
            </p>
            {!unlocked && (
              <div className="mt-2 rounded border border-[#D47B3E]/40 bg-[#201611] px-2 py-1 text-[10px] text-[#E5A93C] leading-snug">
                {requirementText}
              </div>
            )}
            <div className="mt-2 pt-1.5 border-t border-[#263127] text-[10px] text-[#8E9C8D]">
              {isSelected ? 'Click again to enter kingdom portal' : 'Click to focus · Double-click to enter'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onSelect}
        onDoubleClick={onEnterModal}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.96 }}
        aria-label={`${kingdom.name} (${isRestored ? 'Restored' : unlocked ? 'Unlocked' : 'Locked'})`}
        className="group flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870] rounded-xl"
      >
        <div className="relative">
          {/* Outer Portal Aura on Selected / Unlocked */}
          {(unlocked || isSelected) && (
            <span
              aria-hidden="true"
              className={`absolute -inset-2 rounded-full border transition-all duration-300 ${
                isSelected
                  ? 'border-[#9FE870]/85 shadow-[0_0_26px_rgba(159,232,112,0.55)] opacity-100'
                  : isRestored
                  ? 'border-[#9FE870]/45 opacity-80 group-hover:opacity-100'
                  : 'border-[#E5A93C]/45 opacity-75 group-hover:opacity-100'
              }`}
            />
          )}

          {/* Fantasy Crest Medallion */}
          <div
            className={`relative flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 transition-all duration-300 ${
              isSelected
                ? 'border-[#9FE870] bg-gradient-to-br from-[#1B301E] to-[#0E1711] text-[#9FE870] shadow-[0_0_28px_rgba(159,232,112,0.5)]'
                : isRestored
                ? 'border-[#9FE870]/85 bg-gradient-to-br from-[#162719] to-[#0E1510] text-[#9FE870] shadow-[0_0_18px_rgba(159,232,112,0.3)]'
                : unlocked
                ? 'border-[#E5A93C] bg-gradient-to-br from-[#272213] to-[#121612] text-[#E5A93C] shadow-[0_0_20px_rgba(229,169,60,0.34)]'
                : 'border-[#4A554B] bg-[#111512]/92 text-[#7E8B7D] grayscale opacity-85'
            }`}
          >
            {unlocked || isRestored ? (
              <KingdomCrestIcon kingdomId={kingdom.id} className="h-6 w-6" />
            ) : (
              <Lock className="h-5 w-5" />
            )}

            {/* Kingdom Index Seal */}
            <span
              className={`absolute -bottom-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full border px-1 font-mono text-[9px] font-bold tabular-nums ${
                isRestored
                  ? 'border-[#9FE870]/70 bg-[#0D1610] text-[#9FE870]'
                  : unlocked
                  ? 'border-[#E5A93C]/70 bg-[#12130E] text-[#E5A93C]'
                  : 'border-[#3E493F] bg-[#0D110E] text-[#8A9688]'
              }`}
            >
              0{kingdom.order}
            </span>

            {/* Restored Laurel Check OR Boss Crown Crest */}
            {isRestored ? (
              <span
                title="Realm Restored"
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#132617] border border-[#9FE870] text-[#9FE870]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
            ) : hasBoss || bossDefeated ? (
              <span
                title={bossDefeated ? 'Kingdom Boss Slain' : 'Contains Kingdom Boss'}
                className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                  bossDefeated
                    ? 'bg-[#152418] border-[#9FE870] text-[#9FE870]'
                    : 'bg-[#261810] border-[#D47B3E] text-[#E5A93C]'
                }`}
              >
                <Crown className="h-3 w-3" />
              </span>
            ) : null}
          </div>
        </div>

        {/* Carved Cartographic Nameplate */}
        <div
          className={`mt-2 rounded-lg border px-3 py-1 text-center backdrop-blur-md transition-colors shadow-lg ${
            isSelected
              ? 'border-[#9FE870]/80 bg-[#0B110D]/96 text-[#9FE870]'
              : unlocked
              ? 'border-[#394538] bg-[#0B0F0D]/92 text-[#EAE4D3] group-hover:border-[#E5A93C]/70'
              : 'border-[#273028] bg-[#0B0F0D]/88 text-[#96A295]'
          }`}
        >
          <div className="font-display text-[12px] font-bold tracking-[0.03em] whitespace-nowrap leading-tight">
            {kingdom.name}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[#A9B7A7] tabular-nums whitespace-nowrap">
            {total === 0
              ? 'Concept Realm'
              : isRestored
              ? `${done}/${total} Restored`
              : unlocked && openCount > 0
              ? `${openCount} ${langName} ${openCount === 1 ? 'Mission' : 'Missions'} Ready`
              : `${done}/${total} ${langName}`}
          </div>
        </div>
      </motion.button>
    </div>
  );
};

export const AnimatedCompassRose: React.FC<{ onResetNorth: () => void }> = ({
  onResetNorth,
}) => (
  <button
    type="button"
    onClick={onResetNorth}
    title="Reset map orientation and overview"
    aria-label="Compass rose — click to reset map view"
    className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-[#3B483A] bg-[#0B0F0D]/88 text-[#E5A93C] shadow-lg backdrop-blur-sm hover:border-[#9FE870] hover:text-[#9FE870] transition-colors cursor-pointer"
  >
    <svg viewBox="0 0 64 64" className="h-10 w-10" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 3" />
      <text x="32" y="10" textAnchor="middle" fill="#EAE4D3" fontSize="6.5" fontFamily="Cinzel, serif" fontWeight="700">
        N
      </text>
      <g className="origin-center animate-compass-sway" style={{ transformOrigin: '32px 32px' }}>
        <polygon points="32,13 36,32 32,29 28,32" fill="#E5A93C" />
        <polygon points="32,51 36,32 32,35 28,32" fill="#4E5E4F" />
        <polygon points="15,32 32,29 29,32 32,35" fill="#687A67" />
        <polygon points="49,32 32,29 35,32 32,35" fill="#687A67" />
      </g>
      <circle cx="32" cy="32" r="2.2" fill="#9FE870" />
    </svg>
    <Compass className="sr-only" />
  </button>
);
