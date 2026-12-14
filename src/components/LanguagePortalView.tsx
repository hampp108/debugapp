import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, BookOpen } from 'lucide-react';
import { LANGUAGE_LIST } from '../engine/languageAdapters';
import { LanguageCounts, LanguageId } from '../engine/types';
import { ALL_QUESTS } from '../data/multiLangQuests';
import { computeLanguageLevel } from '../firebase';
import { LanguageEmblem } from './LanguageEmblems';
import { HorizontalScrollRail } from './HorizontalScrollRail';

interface LanguagePortalViewProps {
  activeLanguage: LanguageId;
  completedQuests: string[];
  languageXp: LanguageCounts;
  onSelectLanguage: (lang: LanguageId) => void;
  onOpenLibrary?: (lang: LanguageId) => void;
}

export const LanguagePortalView: React.FC<LanguagePortalViewProps> = ({
  activeLanguage,
  completedQuests,
  languageXp,
  onSelectLanguage,
  onOpenLibrary,
}) => {
  return (
    <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 py-8 xl:pr-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <p className="font-label text-xs font-semibold tracking-[0.24em] text-[#E5A93C] uppercase">
            Five Portals of the Codeverse
          </p>
          <h1
            className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3] leading-tight tracking-[0.025em]"
            style={{ textWrap: 'balance' }}
          >
            CHOOSE YOUR LANGUAGE. BEGIN YOUR QUEST.
          </h1>
          <p className="mt-2 text-sm text-[#A3B1A0] leading-relaxed">
            Browse all five programming realms sideways — from Java citadels and Python serpent temples to JavaScript interactivity, HTML architecture, and CSS prisms.
          </p>
        </div>
      </div>

      <HorizontalScrollRail
        ariaLabel="Programming language portals"
        itemCount={LANGUAGE_LIST.length}
        subtitle={
          <span className="text-xs text-[#9AA898] tabular-nums">
            5 Disciplines · Drag, swipe, or scroll sideways to choose your realm
          </span>
        }
      >
        {LANGUAGE_LIST.map((lang, idx) => {
          const langQuests = ALL_QUESTS.filter((q) => q.language === lang.id);
          const doneCount = langQuests.filter((q) =>
            completedQuests.includes(q.id),
          ).length;
          const pct = Math.round((doneCount / Math.max(1, langQuests.length)) * 100);
          const isCurrent = activeLanguage === lang.id;
          const langLevel = computeLanguageLevel(languageXp[lang.id] ?? 0);

          return (
            <motion.article
              key={lang.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: idx * 0.04 }}
              whileHover={{ y: -3 }}
              className={`group w-[285px] sm:w-[315px] shrink-0 rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'border-[#9FE870] bg-[#141D16] shadow-[0_0_28px_rgba(159,232,112,0.16)]'
                  : 'border-[#2C382E] bg-[#121814] hover:border-[#E5A93C]/70'
              }`}
            >
              <div>
                <div className="relative h-40 w-full overflow-hidden bg-[#0E130F]">
                  <img
                    src={lang.imageUrl}
                    alt={`${lang.name} — ${lang.realmTitle}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0D] via-[#0B0F0D]/35 to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <div className="rounded-xl border border-[#354437] bg-[#0B0F0D]/80 p-1.5 backdrop-blur-sm shadow-lg transition-transform duration-300 group-hover:scale-105">
                      <LanguageEmblem language={lang.id} className="h-9 w-9" />
                    </div>
                  </div>

                  <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#9FE870]">
                      {lang.symbolText}
                    </span>
                    <span className="font-mono text-xs text-[#E5A93C] tabular-nums">
                      Lvl {langLevel} · {pct}%
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#E5A93C]">
                    <span className="font-medium truncate">{lang.realmTitle}</span>
                    <span className="text-[#A3B1A0] shrink-0">{lang.difficulty}</span>
                  </div>

                  <h2 className="mt-1 font-display text-xl font-bold text-[#EAE4D3]">
                    {lang.name}
                  </h2>

                  <p className="mt-1.5 text-xs text-[#B5C0B2] leading-relaxed line-clamp-2">
                    {lang.tagline}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-[#222D24] text-[11px] text-[#9AA898] truncate">
                    <span className="text-[#EAE4D3] font-medium">
                      {lang.learningTopics.length} Topics:
                    </span>{' '}
                    {lang.learningTopics.slice(0, 3).join(' · ')}
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-[#A3B1A0] mb-1 tabular-nums">
                      <span>{langQuests.length} Missions</span>
                      <span>
                        {doneCount}/{langQuests.length} Restored
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#9FE870] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 space-y-2">
                <button
                  type="button"
                  onClick={() => onSelectLanguage(lang.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isCurrent
                      ? 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b2f088]'
                      : 'border border-[#E5A93C]/65 bg-[#191D16] text-[#EAE4D3] hover:bg-[#E5A93C] hover:text-[#0B0F0D]'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Enter {lang.name} Quests
                    </>
                  ) : (
                    <>
                      Enter {lang.name} Realm
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                {onOpenLibrary && (
                  <button
                    type="button"
                    onClick={() => onOpenLibrary(lang.id)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#2C382E] bg-[#141A15] px-4 py-1.5 text-xs font-medium text-[#B5C0B2] hover:border-[#9FE870]/60 hover:text-[#EAE4D3] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#9FE870]" />
                    Study {lang.name} Academy
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </HorizontalScrollRail>
    </div>
  );
};
