import React from 'react';
import { motion } from 'motion/react';
import { Compass, Swords, BookOpen, Code2, Search, ChevronDown, RotateCcw } from 'lucide-react';
import { ALL_QUESTS } from '../data/multiLangQuests';
import { LIBRARY_LESSONS } from '../data/libraryCurriculum';
import { SKILL_TREE_NODES } from '../data/skillTreeData';

interface OpeningCinematicProps {
  onStartAdventure: () => void;
  onExploreKingdoms: () => void;
  onOpenLibrary: () => void;
  onOpenPlayground: () => void;
  onOpenSearch: () => void;
  onReplayIntro?: () => void;
  completedQuests: string[];
  defeatedBossesCount: number;
  unlockedSkillsCount: number;
  completedLessonsCount: number;
  playerLevel: number;
  playerXp: number;
}

const FLOATING_SYMBOLS = [
  { text: '{ ; }', x: '48%', y: '18%', delay: '0s' },
  { text: 'def f(n):', x: '84%', y: '28%', delay: '-4s' },
  { text: 'arr.map(x => x)', x: '52%', y: '78%', delay: '-8s' },
  { text: 'display: grid;', x: '72%', y: '44%', delay: '-12s' },
];

export const OpeningCinematic: React.FC<OpeningCinematicProps> = ({
  onStartAdventure,
  onExploreKingdoms,
  onOpenLibrary,
  onOpenPlayground,
  onOpenSearch,
  onReplayIntro,
  completedQuests,
  defeatedBossesCount,
  unlockedSkillsCount,
  completedLessonsCount,
  playerLevel,
  playerXp,
}) => {
  const restorationPct = Math.round(
    (completedQuests.length / Math.max(1, ALL_QUESTS.length)) * 100,
  );

  return (
    <div className="relative z-10 min-h-[78vh] flex flex-col justify-center overflow-hidden border-b border-[#253127]/70">
      <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        {FLOATING_SYMBOLS.map((sym, i) => (
          <span
            key={i}
            className="absolute font-mono text-xs tracking-wider text-[#8CD67A]/45 select-none animate-kingdom-glow"
            style={{ left: sym.x, top: sym.y, animationDelay: sym.delay }}
          >
            {sym.text}
          </span>
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1260px] px-6 py-10 lg:py-14 xl:pr-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-label text-xs font-semibold tracking-[0.24em] text-[#E5A93C] uppercase mb-4">
            Debug Quest · The Battle Against Bugs
          </p>

          <h1
            className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-bold leading-[1.14] tracking-[0.025em] text-[#EAE4D3] drop-shadow-[0_2px_16px_rgba(11,15,13,0.85)]"
            style={{ textWrap: 'balance' }}
          >
            THE CODEVERSE
            <br />
            <span className="text-[#9FE870]">NEEDS A HERO.</span>
          </h1>

          <p className="mt-4 text-lg sm:text-xl font-medium text-[#EAE4D3]/95 max-w-xl leading-relaxed drop-shadow-[0_1px_10px_rgba(11,15,13,0.85)]">
            Six fallen kingdoms. Five programming disciplines. One debugger.
          </p>

          <p className="mt-3 text-sm sm:text-base text-[#C4CFC0] max-w-xl leading-relaxed">
            Descend into an enchanted coding realm across Java, JavaScript, Python, HTML, and CSS — awaken ancient skills, repair corrupted trials, vanquish multi-stage Kingdom Bosses, and master your craft as you journey deeper.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartAdventure}
              className="inline-flex items-center gap-2.5 rounded-lg bg-[#9FE870] px-6 py-3 text-sm font-semibold text-[#0B0F0D] shadow-[0_0_24px_rgba(159,232,112,0.26)] hover:bg-[#b2f088] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Swords className="h-4 w-4" />
              START YOUR ADVENTURE
            </button>

            <button
              type="button"
              onClick={onExploreKingdoms}
              className="inline-flex items-center gap-2.5 rounded-lg border border-[#E5A93C]/55 bg-[#121814]/90 px-5 py-3 text-sm font-semibold text-[#EAE4D3] hover:border-[#E5A93C] hover:bg-[#1A221C] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="h-4 w-4 text-[#E5A93C]" />
              WORLD MAP
            </button>

            <button
              type="button"
              onClick={onOpenLibrary}
              className="inline-flex items-center gap-2 rounded-lg border border-[#344336] bg-[#121814]/90 px-4 py-3 text-sm font-semibold text-[#EAE4D3] hover:border-[#9FE870] hover:text-[#9FE870] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#9FE870]" />
              LIBRARY
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#B5C0B2] tabular-nums">
            <span>5 Language Portals</span>
            <span aria-hidden="true">·</span>
            <span>6 Kingdoms</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenPlayground}
              className="inline-flex items-center gap-1 text-[#9FE870] hover:underline cursor-pointer"
            >
              <Code2 className="h-3.5 w-3.5" /> Code Playground
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1 text-[#E5A93C] hover:underline cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" /> Search Archive (⌘K)
            </button>
            {onReplayIntro && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1 text-[#B5C0B2] hover:text-[#9FE870] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Replay Intro
                </button>
              </>
            )}
          </div>
        </motion.div>

        {/* World Progress & Learning Statistics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-[#28352A] bg-[#0F1511]/88 p-4 sm:p-5 backdrop-blur-sm max-w-4xl"
        >
          <div className="space-y-1">
            <div className="text-[11px] font-medium text-[#A3B1A0]">Codeverse Restoration</div>
            <div className="font-mono text-2xl font-bold text-[#9FE870] tabular-nums">
              {restorationPct}%
            </div>
            <div className="text-xs text-[#8E9B8C] tabular-nums">
              <span className="font-mono text-[#EAE4D3]">{completedQuests.length}</span> /{' '}
              {ALL_QUESTS.length} Trials Cleared
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-medium text-[#A3B1A0]">Kingdom Bosses &amp; Skills</div>
            <div className="font-mono text-2xl font-bold text-[#E5A93C] tabular-nums">
              {defeatedBossesCount} <span className="text-sm font-normal text-[#A3B1A0]">Slain</span>
            </div>
            <div className="text-xs text-[#8E9B8C] tabular-nums">
              <span className="font-mono text-[#EAE4D3]">{unlockedSkillsCount}</span> /{' '}
              {SKILL_TREE_NODES.length} Skills Awakened
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-medium text-[#A3B1A0]">Library Mastery</div>
            <div className="font-mono text-2xl font-bold text-[#EAE4D3] tabular-nums">
              {completedLessonsCount}{' '}
              <span className="text-sm font-normal text-[#A3B1A0]">/ {LIBRARY_LESSONS.length}</span>
            </div>
            <div className="text-xs text-[#8E9B8C]">Interactive Visual Lessons</div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-medium text-[#A3B1A0]">Adventurer Standing</div>
            <div className="font-mono text-2xl font-bold text-[#9FE870] tabular-nums">
              Lvl {playerLevel}
            </div>
            <div className="text-xs text-[#8E9B8C] font-mono tabular-nums">
              {playerXp} Total XP Earned
            </div>
          </div>
        </motion.div>

        <div className="mt-6 hidden sm:flex items-center gap-2 text-xs text-[#9AA898]">
          <button
            type="button"
            onClick={onStartAdventure}
            className="inline-flex items-center gap-1.5 hover:text-[#9FE870] transition-colors cursor-pointer"
          >
            <ChevronDown className="h-4 w-4 text-[#E5A93C]" />
            <span>Scroll downward between chapters · Browse items sideways inside each realm</span>
          </button>
        </div>
      </div>
    </div>
  );
};
