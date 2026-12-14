import React, { useEffect, useState } from 'react';
import { Swords, CheckCircle2, Lightbulb, ChevronRight, BookOpen, Crown } from 'lucide-react';
import { KINGDOMS, MONSTERS, KingdomId } from '../data/gameWorld';
import { ALL_QUESTS } from '../data/multiLangQuests';
import { getBossByKingdom, getBossLanguageProgress } from '../data/bossBattles';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { LanguageId } from '../engine/types';
import { KingdomArtwork } from './FantasyArt';
import { KingdomSimulation } from './KingdomSimulations';
import { LanguageEmblem } from './LanguageEmblems';
import { HorizontalScrollRail } from './HorizontalScrollRail';

interface QuestsViewProps {
  activeLanguage: LanguageId;
  onChangeLanguage: (lang: LanguageId) => void;
  initialKingdomId: KingdomId;
  completedQuests: string[];
  completedBossStages?: string[];
  onLaunchBattle: (questId: string) => void;
  onLaunchBossBattle?: (kingdomId: KingdomId, lang?: LanguageId) => void;
  onOpenLibrary?: (lang: LanguageId) => void;
}

export const QuestsView: React.FC<QuestsViewProps> = ({
  activeLanguage,
  onChangeLanguage,
  initialKingdomId,
  completedQuests,
  completedBossStages = [],
  onLaunchBattle,
  onLaunchBossBattle,
  onOpenLibrary,
}) => {
  const [activeKingdomId, setActiveKingdomId] = useState<KingdomId>(initialKingdomId);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveKingdomId(initialKingdomId);
  }, [initialKingdomId]);

  const langConfig = LANGUAGE_ADAPTERS[activeLanguage];
  const activeKingdom = KINGDOMS.find((k) => k.id === activeKingdomId) || KINGDOMS[0];

  const langQuestsAll = ALL_QUESTS.filter((q) => q.language === activeLanguage);
  const realmQuests = langQuestsAll.filter((q) => q.kingdomId === activeKingdom.id);
  const completedInRealm = realmQuests.filter((q) => completedQuests.includes(q.id)).length;
  const kingdomBoss = getBossByKingdom(activeKingdom.id);
  const bossProg = getBossLanguageProgress(
    kingdomBoss.id,
    activeLanguage,
    completedBossStages,
  );

  return (
    <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 py-8 xl:pr-14 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <LanguageEmblem language={activeLanguage} className="h-6 w-6" />
            <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
              {langConfig.name} Learning Path · {langConfig.realmTitle}
            </p>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
            Quests &amp; Concept Discoveries
          </h1>
          <p className="mt-1.5 text-sm text-[#A3B1A0] max-w-2xl">
            Follow {langConfig.name}’s mastery curriculum, test interactive realm visualizers, and scroll sideways through corrupted code missions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenLibrary && (
            <button
              type="button"
              onClick={() => onOpenLibrary(activeLanguage)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#324034] bg-[#141C16] px-3.5 py-2 text-xs font-semibold text-[#9FE870] hover:border-[#9FE870] cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Study {langConfig.name} Library
            </button>
          )}

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1">
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onChangeLanguage(l.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeLanguage === l.id
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <LanguageEmblem language={l.id} className="h-4 w-4" />
                {l.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Mastery Curriculum + Kingdom Selector Strip */}
      <div className="rounded-xl border border-[#28342A] bg-[#121814] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7D1C5]">
            <span className="font-display text-sm font-semibold text-[#EAE4D3] mr-1">
              {langConfig.name} Path:
            </span>
            {langConfig.learningTopics.map((topic, idx) => (
              <span
                key={topic}
                className="inline-flex items-center gap-1 border-r border-[#2B372D] pr-2 last:border-r-0"
              >
                <span className="font-mono text-[#E5A93C]">0{idx + 1}.</span>
                <span>{topic}</span>
              </span>
            ))}
          </div>
          <span className="font-mono text-xs text-[#9FE870] tabular-nums shrink-0">
            {langQuestsAll.filter((q) => completedQuests.includes(q.id)).length}/{langQuestsAll.length} Cleared
          </span>
        </div>

        {/* Horizontal Kingdom Selector Tabs */}
        <div className="dq-horizontal-rail flex items-center gap-2 overflow-x-auto pb-1 touch-pan-x border-t border-[#1F2921] pt-3">
          {KINGDOMS.map((k) => {
            const active = k.id === activeKingdom.id;
            const kCount = langQuestsAll.filter((q) => q.kingdomId === k.id).length;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => setActiveKingdomId(k.id)}
                className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#9FE870] bg-[#19281C] text-[#9FE870]'
                    : 'border-[#29352B] bg-[#0F1511] text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                0{k.order}. {k.name} ({kCount})
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Kingdom Story Banner + Interactive Concept Visualizer (Eliminates tall vertical stacking) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-5 relative rounded-2xl border border-[#2C382E] bg-[#121814] overflow-hidden flex flex-col justify-end min-h-[260px]">
          <KingdomArtwork
            kingdomId={activeKingdom.id}
            restored={realmQuests.length > 0 && completedInRealm === realmQuests.length}
            className="absolute inset-0 h-full w-full"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,15,13,0.22) 0%, rgba(11,15,13,0.72) 45%, rgba(11,15,13,0.96) 100%)',
            }}
          />
          <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5A93C]">
              <span>{activeKingdom.subtitle}</span>
              <span aria-hidden="true">·</span>
              <span>{activeKingdom.topic}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9FE870] tabular-nums">
                {completedInRealm}/{realmQuests.length} Restored
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#EAE4D3]">
              {activeKingdom.name}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#C4CEBE] leading-relaxed line-clamp-3">
              {activeKingdom.lore}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-[11px] text-[#9AA898]">
                Pitfalls: {langConfig.errorTaxonomy.slice(0, 2).join(' · ')}
              </span>
              {onLaunchBossBattle && (
                <button
                  type="button"
                  onClick={() => onLaunchBossBattle(activeKingdom.id, activeLanguage)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    bossProg.defeated
                      ? 'border-[#9FE870]/50 bg-[#142318] text-[#9FE870] hover:bg-[#1B2F20]'
                      : 'border-[#E5A93C]/70 bg-[#211B11] text-[#E5A93C] hover:bg-[#2B2315]'
                  }`}
                >
                  <Crown className="h-3.5 w-3.5" />
                  {bossProg.defeated
                    ? `Boss Slain: ${kingdomBoss.name}`
                    : `Boss: ${kingdomBoss.name} (${bossProg.clearedCount}/4)`}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 flex flex-col justify-center">
          <KingdomSimulation kingdomId={activeKingdom.id} />
        </div>
      </div>

      {/* Horizontal Scrolling Missions Rail */}
      {realmQuests.length === 0 ? (
        <div className="rounded-xl border border-[#2C382E] bg-[#121814] p-7 text-center">
          <p className="text-sm text-[#B5C0B2] max-w-xl mx-auto">
            {langConfig.name} does not use procedural {activeKingdom.topic.toLowerCase()}. Select another kingdom tab above with available {langConfig.name} trials, or switch to Java, JavaScript, or Python to battle here!
          </p>
        </div>
      ) : (
        <HorizontalScrollRail
          ariaLabel={`${langConfig.name} missions in ${activeKingdom.name}`}
          itemCount={realmQuests.length}
          title={
            <h3 className="font-display text-xl font-semibold text-[#EAE4D3]">
              {langConfig.name} Missions in {activeKingdom.name}
            </h3>
          }
          subtitle={
            <p className="text-xs text-[#9AA898] tabular-nums">
              {realmQuests.length} {realmQuests.length === 1 ? 'Trial' : 'Trials'} available · Drag or scroll sideways to inspect starter scrolls
            </p>
          }
        >
          {realmQuests.map((quest) => {
            const isDone = completedQuests.includes(quest.id);
            const monster = MONSTERS.find((m) => m.id === quest.monsterId);
            const showHint = Boolean(revealedHints[quest.id]);

            return (
              <div
                key={quest.id}
                className="w-[310px] sm:w-[375px] lg:w-[410px] shrink-0 rounded-xl border border-[#2C382E] bg-[#121814] p-5 flex flex-col justify-between hover:border-[#E5A93C]/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#E5A93C] truncate">
                      {quest.codeName} · {quest.topic} ·{' '}
                      <span className="font-mono text-[#9FE870] tabular-nums">
                        {quest.xpReward} XP
                      </span>
                    </span>
                    <span
                      className={`shrink-0 ${
                        isDone ? 'text-[#9FE870] font-semibold' : 'text-[#A3B1A0]'
                      }`}
                    >
                      {isDone ? 'Restored' : monster?.name || 'Guardian'}
                    </span>
                  </div>

                  <h4 className="mt-1.5 font-display text-lg font-bold text-[#EAE4D3] truncate">
                    {quest.title} {quest.isBoss ? '· Boss' : ''}
                  </h4>

                  <p className="mt-1.5 text-xs text-[#B5C0B2] leading-relaxed line-clamp-2">
                    {quest.storyIntro}
                  </p>

                  <div className="mt-3 rounded-lg border border-[#253127] bg-[#0D120F] p-3">
                    <div className="text-[10px] text-[#A3B1A0] mb-1">
                      Starter {langConfig.name} Scroll ({langConfig.fileName})
                    </div>
                    <pre className="font-mono text-[11px] text-[#EAE4D3] max-h-28 overflow-auto leading-relaxed">
                      <code>{quest.starterCode}</code>
                    </pre>
                  </div>

                  {showHint && (
                    <div className="mt-2.5 rounded-lg border border-[#E5A93C]/40 bg-[#1E1A11] p-2.5 text-[11px] text-[#EAE4D3] space-y-1">
                      {quest.hints.map((h, i) => (
                        <div key={i}>• {h}</div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#222C24]">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedHints((prev) => ({ ...prev, [quest.id]: !prev[quest.id] }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] hover:text-[#f5be58] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showHint ? 'Hide Clues' : 'Reveal Clues'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onLaunchBattle(quest.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDone
                        ? 'border border-[#9FE870]/50 bg-[#17251A] text-[#9FE870] hover:bg-[#1E3122]'
                        : 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b1f087]'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Replay Trial
                      </>
                    ) : (
                      <>
                        <Swords className="h-3.5 w-3.5" />
                        Enter Arena
                        <ChevronRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </HorizontalScrollRail>
      )}
    </div>
  );
};
