import React from 'react';
import { motion } from 'motion/react';
import { BossId, KINGDOM_BOSSES } from '../data/bossTypes';
import { ART_ASSETS, KingdomId } from '../data/gameWorld';

export type BossReactState = 'idle' | 'attack' | 'hit' | 'defeated';

interface BossArtworkProps {
  bossId: BossId;
  kingdomId?: KingdomId;
  reactState?: BossReactState;
  restored?: boolean;
  className?: string;
}

const BOSS_BACKDROP: Record<BossId, string> = {
  'boss-syntax-forest': ART_ASSETS.syntaxForest,
  'boss-loop-labyrinth': ART_ASSETS.loopLabyrinth,
  'boss-array-arena': ART_ASSETS.arrayArena,
  'boss-logic-dungeon': ART_ASSETS.logicDungeon,
  'boss-function-fortress': ART_ASSETS.functionFortress,
  'boss-recursion-realm': ART_ASSETS.recursionRealm,
};

export const BossArtwork: React.FC<BossArtworkProps> = ({
  bossId,
  reactState = 'idle',
  restored = false,
  className = '',
}) => {
  const boss = KINGDOM_BOSSES.find((b) => b.id === bossId) || KINGDOM_BOSSES[0];
  const backdropUrl = BOSS_BACKDROP[bossId] || ART_ASSETS.arenaBoss;

  const isAttack = reactState === 'attack';
  const isHit = reactState === 'hit';
  const isDefeated = reactState === 'defeated' || restored;

  const creatureAnimation = isHit
    ? { x: [0, -10, 10, -6, 0], scale: [1, 0.94, 1], filter: ['brightness(1)', 'brightness(1.85)', 'brightness(1)'] }
    : isAttack
    ? { scale: [1, 1.09, 1], y: [0, -6, 0] }
    : isDefeated
    ? { opacity: 0.45, y: 12, scale: 0.9 }
    : { y: [0, -5, 0], scale: [1, 1.015, 1] };

  return (
    <div
      className={`relative overflow-hidden bg-[#0E1410] ${className}`}
      style={{
        boxShadow: isAttack
          ? 'inset 0 0 60px rgba(212, 123, 62, 0.35)'
          : isDefeated
          ? 'inset 0 0 60px rgba(159, 232, 112, 0.25)'
          : `inset 0 0 48px ${boss.glowColor}`,
      }}
    >
      {/* Kingdom Atmosphere Backdrop */}
      <img
        src={backdropUrl}
        alt={`${boss.name} arena environment`}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-all duration-700 ${
          isDefeated
            ? 'opacity-65 saturate-125 brightness-105'
            : isAttack
            ? 'opacity-45 saturate-150 brightness-75'
            : 'opacity-45 brightness-75'
        }`}
      />

      {/* Gradient Atmospheric Mask */}
      <div
        className="absolute inset-0"
        style={{
          background: isDefeated
            ? 'radial-gradient(circle at 50% 45%, rgba(159,232,112,0.18), rgba(11,15,13,0.88) 80%)'
            : isAttack
            ? 'radial-gradient(circle at 50% 45%, rgba(212,123,62,0.28), rgba(11,15,13,0.9) 82%)'
            : 'radial-gradient(circle at 50% 45%, rgba(22,31,24,0.25), rgba(11,15,13,0.92) 82%)',
        }}
      />

      {/* Magical Particle Rings */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-6 rounded-full border transition-all duration-500 ${
          isDefeated
            ? 'border-[#9FE870]/45 shadow-[0_0_32px_rgba(159,232,112,0.2)]'
            : isAttack
            ? 'border-[#D47B3E]/55 shadow-[0_0_32px_rgba(212,123,62,0.3)]'
            : 'border-[#E5A93C]/20'
        }`}
      />

      {/* Animated Original Boss Creature SVG */}
      <motion.div
        animate={creatureAnimation}
        transition={{
          duration: isHit || isAttack ? 0.45 : 4.2,
          repeat: isHit || isAttack || isDefeated ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        className="relative z-10 flex h-full w-full items-center justify-center p-4"
      >
        {bossId === 'boss-syntax-forest' && (
          <svg viewBox="0 0 220 180" className="h-full max-h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
            {/* Antlered bark silhouette */}
            <path d="M58 62 L32 28 L46 42 L54 20 L66 48 Z" fill="#2A3E2B" stroke="#9FE870" strokeWidth="1.5" />
            <path d="M162 62 L188 28 L174 42 L166 20 L154 48 Z" fill="#2A3E2B" stroke="#9FE870" strokeWidth="1.5" />
            {/* Armored beast torso */}
            <path d="M62 152 L52 94 L78 56 L110 44 L142 56 L168 94 L158 152 Z" fill="#172419" stroke="#6EAE49" strokeWidth="2" />
            {/* Broken semicolon & brace chest core */}
            <circle cx="110" cy="108" r="24" fill="#0F1711" stroke={isAttack ? '#D47B3E' : '#9FE870'} strokeWidth="2" />
            <text x="110" y="114" textAnchor="middle" fill={isDefeated ? '#9FE870' : '#E5A93C'} fontFamily="JetBrains Mono, monospace" fontSize="16" fontWeight="700">
              {isDefeated ? '{OK}' : '{ ; ?'}
            </text>
            {/* Glowing eyes */}
            <polygon points="88,78 102,82 92,88" fill={isDefeated ? '#9FE870' : isAttack ? '#FF7043' : '#E5A93C'} />
            <polygon points="132,78 118,82 128,88" fill={isDefeated ? '#9FE870' : isAttack ? '#FF7043' : '#E5A93C'} />
            {/* Floating fangs */}
            <polygon points="94,95 99,103 104,95" fill="#EAE4D3" />
            <polygon points="116,95 121,103 126,95" fill="#EAE4D3" />
          </svg>
        )}

        {bossId === 'boss-loop-labyrinth' && (
          <svg viewBox="0 0 220 180" className="h-full max-h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
            {/* Coiled infinity serpent body */}
            <path
              d="M42 122 C24 88, 66 56, 98 92 C130 128, 178 96, 162 64 C146 38, 108 58, 110 92"
              fill="none"
              stroke={isDefeated ? '#9FE870' : '#E5A93C'}
              strokeWidth="14"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M42 122 C24 88, 66 56, 98 92 C130 128, 178 96, 162 64"
              fill="none"
              stroke="#141914"
              strokeWidth="6"
              strokeDasharray="6 6"
            />
            {/* Serpent Crowned Head */}
            <polygon points="110,36 132,58 124,84 96,84 88,58" fill="#1F2418" stroke="#E5A93C" strokeWidth="2" />
            <circle cx="102" cy="60" r="3.5" fill={isAttack ? '#FF7043' : '#9FE870'} />
            <circle cx="118" cy="60" r="3.5" fill={isAttack ? '#FF7043' : '#9FE870'} />
            <text x="110" y="148" textAnchor="middle" fill={isDefeated ? '#9FE870' : '#E5A93C'} fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700">
              {isDefeated ? 'break;' : 'while(true)'}
            </text>
          </svg>
        )}

        {bossId === 'boss-array-arena' && (
          <svg viewBox="0 0 220 180" className="h-full max-h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
            {/* Twin Array Scythes */}
            <path d="M52 135 Q28 70 74 36 L68 58 Q46 84 62 132 Z" fill="#D47B3E" opacity="0.9" />
            <path d="M168 135 Q192 70 146 36 L152 58 Q174 84 158 132 Z" fill="#D47B3E" opacity="0.9" />
            {/* Hooded Reaper Frame */}
            <path d="M78 148 L86 58 L110 34 L134 58 L142 148 Z" fill="#17191A" stroke="#D47B3E" strokeWidth="2" />
            {/* Floating Index Slots */}
            <rect x="64" y="114" width="26" height="22" rx="4" fill="#111713" stroke="#9FE870" strokeWidth="1.5" />
            <rect x="97" y="114" width="26" height="22" rx="4" fill="#111713" stroke="#9FE870" strokeWidth="1.5" />
            <rect x="130" y="114" width="26" height="22" rx="4" fill="#2A1611" stroke="#D47B3E" strokeWidth="1.5" />
            <text x="77" y="129" textAnchor="middle" fill="#9FE870" fontFamily="JetBrains Mono, monospace" fontSize="10">[0]</text>
            <text x="110" y="129" textAnchor="middle" fill="#9FE870" fontFamily="JetBrains Mono, monospace" fontSize="10">[1]</text>
            <text x="143" y="129" textAnchor="middle" fill="#D47B3E" fontFamily="JetBrains Mono, monospace" fontSize="10">[N!]</text>
            {/* Glowing Reaper Visor */}
            <circle cx="101" cy="70" r="3.5" fill={isDefeated ? '#9FE870' : '#FF7043'} />
            <circle cx="119" cy="70" r="3.5" fill={isDefeated ? '#9FE870' : '#FF7043'} />
          </svg>
        )}

        {bossId === 'boss-logic-dungeon' && (
          <svg viewBox="0 0 220 180" className="h-full max-h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
            {/* Twin Obsidian Mirror Wings */}
            <polygon points="110,32 48,76 74,142 110,120" fill="#151D17" stroke="#8FB369" strokeWidth="1.8" />
            <polygon points="110,32 172,76 146,142 110,120" fill="#1C1915" stroke="#E5A93C" strokeWidth="1.8" />
            {/* Phantom Core Mask */}
            <polygon points="110,44 134,78 110,112 86,78" fill="#0E1310" stroke={isAttack ? '#D47B3E' : '#9FE870'} strokeWidth="2" />
            <text x="80" y="92" textAnchor="middle" fill="#9FE870" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">TRUE</text>
            <text x="140" y="92" textAnchor="middle" fill="#D47B3E" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">FALSE</text>
            <text x="110" y="82" textAnchor="middle" fill="#E5A93C" fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700">
              {isDefeated ? '===' : '&&/||'}
            </text>
          </svg>
        )}

        {bossId === 'boss-function-fortress' && (
          <svg viewBox="0 0 220 180" className="h-full max-h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
            {/* Giant Clockwork Gear */}
            <circle cx="110" cy="88" r="48" fill="#181F19" stroke="#E5A93C" strokeWidth="3" strokeDasharray="10 6" />
            <circle cx="110" cy="88" r="34" fill="#101511" stroke="#9FE870" strokeWidth="1.5" />
            {/* Titan Pauldrons */}
            <polygon points="42,74 72,58 72,118 46,110" fill="#242B22" stroke="#E5A93C" strokeWidth="2" />
            <polygon points="178,74 148,58 148,118 174,110" fill="#242B22" stroke="#E5A93C" strokeWidth="2" />
            {/* Titan Visor + Conduit Core */}
            <rect x="92" y="64" width="36" height="12" rx="4" fill="#0B0F0D" stroke="#E5A93C" strokeWidth="1.5" />
            <circle cx="102" cy="70" r="2.5" fill={isAttack ? '#FF7043' : '#9FE870'} />
            <circle cx="118" cy="70" r="2.5" fill={isAttack ? '#FF7043' : '#9FE870'} />
            <text x="110" y="106" textAnchor="middle" fill={isDefeated ? '#9FE870' : '#E5A93C'} fontFamily="JetBrains Mono, monospace" fontSize="15" fontWeight="700">
              {isDefeated ? 'return' : 'fn( ? )'}
            </text>
          </svg>
        )}

        {bossId === 'boss-recursion-realm' && (
          <svg viewBox="0 0 220 180" className="h-full max-h-44 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
            {/* Nested Recursive Spire Diamonds */}
            <polygon points="110,18 176,88 110,158 44,88" fill="#121A14" stroke="#9FE870" strokeWidth="1.6" opacity="0.55" />
            <polygon points="110,34 158,88 110,142 62,88" fill="#152118" stroke="#E5A93C" strokeWidth="1.8" opacity="0.8" />
            <polygon points="110,50 140,88 110,126 80,88" fill="#0E1410" stroke={isAttack ? '#FF7043' : '#9FE870'} strokeWidth="2" />
            {/* Crown Eyes */}
            <circle cx="101" cy="82" r="3" fill="#9FE870" />
            <circle cx="119" cy="82" r="3" fill="#9FE870" />
            <text x="110" y="103" textAnchor="middle" fill={isDefeated ? '#9FE870' : '#E5A93C'} fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700">
              {isDefeated ? 'base(0)' : 'f(f(n))'}
            </text>
          </svg>
        )}
      </motion.div>

      {/* Subtle State Caption */}
      {isDefeated && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-md border border-[#9FE870]/60 bg-[#0F1B12]/90 px-2.5 py-1 text-[10px] font-semibold text-[#9FE870] uppercase tracking-wider">
          Kingdom Restored
        </div>
      )}
    </div>
  );
};
