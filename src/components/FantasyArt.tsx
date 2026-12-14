import React from 'react';
import { ART_ASSETS, KingdomId, MonsterId } from '../data/gameWorld';

export const AmbientParticles: React.FC<{ subtle?: boolean }> = ({ subtle = false }) => {
  const motes = [
    { left: '7%', top: '20%', size: 4, delay: '0s', color: '#9FE870' },
    { left: '18%', top: '66%', size: 3, delay: '1.2s', color: '#E5A93C' },
    { left: '33%', top: '14%', size: 5, delay: '2.4s', color: '#9FE870' },
    { left: '48%', top: '78%', size: 3, delay: '0.8s', color: '#E5A93C' },
    { left: '64%', top: '26%', size: 4, delay: '1.8s', color: '#9FE870' },
    { left: '77%', top: '60%', size: 5, delay: '3.1s', color: '#D47B3E' },
    { left: '87%', top: '18%', size: 3, delay: '2.1s', color: '#E5A93C' },
    { left: '92%', top: '82%', size: 4, delay: '0.4s', color: '#9FE870' },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <div
        className="absolute -inset-24 animate-drift-fog"
        style={{
          background: subtle
            ? 'radial-gradient(ellipse at 20% 25%, rgba(36, 68, 46, 0.14), transparent 55%), radial-gradient(ellipse at 80% 75%, rgba(229, 169, 60, 0.07), transparent 50%)'
            : 'radial-gradient(ellipse at 50% 45%, rgba(159, 232, 112, 0.09), transparent 55%), radial-gradient(ellipse at 18% 78%, rgba(34, 66, 44, 0.24), transparent 55%)',
        }}
      />
      {motes.map((m, idx) => (
        <span
          key={idx}
          className="absolute rounded-full animate-float-slow opacity-40"
          style={{
            left: m.left,
            top: m.top,
            width: `${m.size}px`,
            height: `${m.size}px`,
            backgroundColor: m.color,
            boxShadow: `0 0 12px ${m.color}`,
            animationDelay: m.delay,
          }}
        />
      ))}
    </div>
  );
};

const KINGDOM_ART_MAP: Record<KingdomId, { src: string; alt: string; fallbackBg: string }> = {
  'syntax-forest': {
    src: ART_ASSETS.syntaxForest,
    alt: 'Syntax Forest ancient carved monoliths veiled in emerald mist',
    fallbackBg: 'linear-gradient(135deg, #132217 0%, #0B0F0D 100%)',
  },
  'loop-labyrinth': {
    src: ART_ASSETS.loopLabyrinth,
    alt: 'Loop Labyrinth endless torchlit stone corridors',
    fallbackBg: 'linear-gradient(135deg, #211B11 0%, #0B0F0D 100%)',
  },
  'array-arena': {
    src: ART_ASSETS.arrayArena,
    alt: 'Array Arena hovering indexed stone monolith vaults over a misty chasm',
    fallbackBg: 'linear-gradient(135deg, #1E1813 0%, #0B0F0D 100%)',
  },
  'logic-dungeon': {
    src: ART_ASSETS.logicDungeon,
    alt: 'Logic Dungeon twin carved boolean stone archways in an obsidian cavern',
    fallbackBg: 'linear-gradient(135deg, #161E16 0%, #0B0F0D 100%)',
  },
  'function-fortress': {
    src: ART_ASSETS.functionFortress,
    alt: 'Function Fortress clockwork brass citadel with emerald conduits',
    fallbackBg: 'linear-gradient(135deg, #1D1D14 0%, #0B0F0D 100%)',
  },
  'recursion-realm': {
    src: ART_ASSETS.recursionRealm,
    alt: 'Recursion Realm infinite spiral staircase spire and floating mirrors',
    fallbackBg: 'linear-gradient(135deg, #132018 0%, #0B0F0D 100%)',
  },
};

export const KingdomArtwork: React.FC<{
  kingdomId: KingdomId;
  className?: string;
  restored?: boolean;
}> = ({ kingdomId, className = 'w-full h-56', restored = false }) => {
  const art = KINGDOM_ART_MAP[kingdomId] || KINGDOM_ART_MAP['syntax-forest'];

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: art.fallbackBg }}
    >
      <img
        src={art.src}
        alt={art.alt}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
          restored ? 'brightness-105 saturate-110' : 'saturate-95'
        }`}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: restored
            ? 'linear-gradient(180deg, rgba(159,232,112,0.08) 0%, rgba(11,15,13,0.18) 45%, rgba(11,15,13,0.92) 100%)'
            : 'linear-gradient(180deg, rgba(11,15,13,0.12) 0%, rgba(11,15,13,0.28) 48%, rgba(11,15,13,0.94) 100%)',
        }}
      />
    </div>
  );
};

export const MonsterArtwork: React.FC<{
  monsterId: MonsterId;
  defeated?: boolean;
  isBoss?: boolean;
  reactState?: 'idle' | 'hit' | 'defeated';
  className?: string;
}> = ({ monsterId, defeated = false, isBoss = false, reactState = 'idle', className = 'w-full h-56' }) => {
  const state = defeated ? 'defeated' : reactState;

  if (monsterId === 'recursion-hydra' || isBoss) {
    const imgSrc =
      monsterId === 'recursion-hydra' ? ART_ASSETS.hydraMonster : ART_ASSETS.arenaBoss;
    return (
      <div className={`relative overflow-hidden bg-[#101411] ${className}`}>
        <img
          src={imgSrc}
          alt={monsterId === 'recursion-hydra' ? 'Recursion Hydra Boss' : 'Corrupted Guardian Boss'}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-all duration-500 ${
            state === 'defeated'
              ? 'grayscale opacity-40 scale-95'
              : state === 'hit'
              ? 'scale-105 brightness-110'
              : 'scale-100'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0D] via-[#0B0F0D]/20 to-transparent" />
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-[#101612] ${className}`}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            state === 'defeated'
              ? 'radial-gradient(circle at 50% 50%, rgba(159,232,112,0.12), transparent 70%)'
              : state === 'hit'
              ? 'radial-gradient(circle at 50% 50%, rgba(212,123,62,0.28), transparent 70%)'
              : 'radial-gradient(circle at 50% 50%, rgba(159,232,112,0.14), rgba(11,15,13,0.92) 75%)',
        }}
      />
      <svg
        viewBox="0 0 240 240"
        className={`relative z-10 h-full w-full max-w-[230px] transition-all duration-500 ${
          state === 'defeated'
            ? 'opacity-35 grayscale scale-90'
            : state === 'hit'
            ? 'scale-105'
            : 'animate-float-slow'
        }`}
      >
        <defs>
          <radialGradient id={`aura-${monsterId}`} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={state === 'defeated' ? '#4A554C' : state === 'hit' ? '#D47B3E' : '#9FE870'}
              stopOpacity="0.28"
            />
            <stop offset="100%" stopColor="#0B0F0D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="102" fill={`url(#aura-${monsterId})`} />

        {monsterId === 'syntax-goblin' && (
          <g>
            <polygon points="46,96 18,70 64,74" fill="#2A422D" stroke="#9FE870" strokeWidth="1.5" />
            <polygon points="194,96 222,70 176,74" fill="#2A422D" stroke="#9FE870" strokeWidth="1.5" />
            <path d="M58 198 Q120 128 182 198 Z" fill="#1C2A1E" stroke="#6E8C62" strokeWidth="2" />
            <circle cx="120" cy="108" r="46" fill="#233726" stroke="#9FE870" strokeWidth="2" />
            <polygon points="94,102 110,96 106,110" fill="#9FE870" />
            <polygon points="146,102 130,96 134,110" fill="#9FE870" />
            <path d="M98 130 Q120 144 142 130" fill="none" stroke="#E5A93C" strokeWidth="3" strokeLinecap="round" />
            <text x="120" y="50" textAnchor="middle" fill="#E5A93C" fontSize="20" fontFamily="JetBrains Mono" fontWeight="700">
              {`{ ; }`}
            </text>
          </g>
        )}

        {monsterId === 'infinite-loop-monster' && (
          <g>
            <path
              d="M62 126 C62 84, 108 84, 120 120 C132 156, 178 156, 178 114 C178 72, 132 72, 120 108 C108 144, 62 144, 62 126 Z"
              fill="none"
              stroke="#E5A93C"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle cx="120" cy="114" r="30" fill="#1E2119" stroke="#D47B3E" strokeWidth="2.5" />
            <circle cx="109" cy="110" r="5" fill="#D47B3E" />
            <circle cx="131" cy="110" r="5" fill="#D47B3E" />
            <text x="120" y="184" textAnchor="middle" fill="#E5A93C" fontSize="14" fontFamily="JetBrains Mono">
              while(true)
            </text>
          </g>
        )}

        {monsterId === 'array-index-phantom' && (
          <g>
            <path d="M74 196 L94 76 Q120 44 146 76 L166 196 Q142 178 120 196 Q98 178 74 196 Z" fill="#1D2620" stroke="#D47B3E" strokeWidth="2" />
            <ellipse cx="120" cy="96" rx="22" ry="26" fill="#0B0F0D" />
            <circle cx="111" cy="95" r="4" fill="#D47B3E" />
            <circle cx="129" cy="95" r="4" fill="#D47B3E" />
            <rect x="82" y="136" width="76" height="32" rx="4" fill="#141B16" stroke="#E5A93C" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="120" y="157" textAnchor="middle" fill="#D47B3E" fontSize="14" fontFamily="JetBrains Mono">
              arr[len]
            </text>
          </g>
        )}

        {monsterId === 'null-pointer-beast' && (
          <g>
            <polygon points="62,74 86,44 102,80" fill="#1C221E" stroke="#9FE870" strokeWidth="1.5" />
            <polygon points="178,74 154,44 138,80" fill="#1C221E" stroke="#9FE870" strokeWidth="1.5" />
            <polygon points="66,94 120,62 174,94 156,174 84,174" fill="#161C18" stroke="#D47B3E" strokeWidth="2" />
            <circle cx="120" cy="128" r="22" fill="#070908" stroke="#E5A93C" strokeWidth="2" strokeDasharray="5 4" />
            <text x="120" y="133" textAnchor="middle" fill="#EAE4D3" fontSize="12" fontFamily="JetBrains Mono">
              null
            </text>
            <circle cx="96" cy="96" r="4.5" fill="#D47B3E" />
            <circle cx="144" cy="96" r="4.5" fill="#D47B3E" />
          </g>
        )}

        {monsterId === 'logic-glitch' && (
          <g>
            <polygon points="120,38 178,108 152,188 88,188 62,108" fill="#1A241B" stroke="#E5A93C" strokeWidth="2" />
            <line x1="120" y1="38" x2="120" y2="188" stroke="#9FE870" strokeWidth="2" strokeDasharray="5 4" />
            <text x="95" y="114" textAnchor="middle" fill="#9FE870" fontSize="16" fontFamily="JetBrains Mono" fontWeight="700">
              &amp;&amp;
            </text>
            <text x="145" y="114" textAnchor="middle" fill="#D47B3E" fontSize="16" fontFamily="JetBrains Mono" fontWeight="700">
              ||
            </text>
            <path d="M92 146 L120 138 L148 152" stroke="#E5A93C" strokeWidth="2.5" fill="none" />
          </g>
        )}
      </svg>
    </div>
  );
};
