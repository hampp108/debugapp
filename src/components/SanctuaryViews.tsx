import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Swords,
  Flame,
  Trophy,
  BookOpen,
  CheckCircle2,
  Trash2,
  Award,
  Compass,
  LogIn,
  LogOut,
  Sparkles,
  Globe,
  GitBranch,
  Search,
  AlertTriangle,
  BookmarkCheck,
  Calendar,
  Crown,
  ArrowRight,
} from 'lucide-react';
import { ACHIEVEMENTS, ART_ASSETS, KINGDOMS, KingdomId } from '../data/gameWorld';
import { ALL_QUESTS } from '../data/multiLangQuests';
import { LIBRARY_LESSONS } from '../data/libraryCurriculum';
import { KINGDOM_BOSSES, getBossLanguageProgress } from '../data/bossBattles';
import { SkillNode } from '../data/skillTreeData';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { LanguageId } from '../engine/types';
import {
  JournalEntryDoc,
  PlayerProfileDoc,
  computeLanguageLevel,
  computeLevelAndTitle,
} from '../firebase';
import { KingdomArtwork } from './FantasyArt';
import { BossArtwork } from './BossArtwork';
import { LanguageEmblem, TrophyArtwork } from './LanguageEmblems';
import { SkillTreeView } from './SkillTreeAndSearch';
import { HorizontalScrollRail } from './HorizontalScrollRail';

export type SanctuarySubTab =
  | 'base'
  | 'journal'
  | 'legends'
  | 'chronicles'
  | 'leaderboard'
  | 'skilltree';

interface BaseDashboardProps {
  profile: PlayerProfileDoc;
  activeLanguage: LanguageId;
  onSelectLanguage: (lang: LanguageId) => void;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onLaunchBattle: (questId: string) => void;
  onLaunchBoss?: (kingdomId: KingdomId, lang?: LanguageId) => void;
  onUnlockSkill?: (node: SkillNode) => Promise<void> | void;
  onOpenMap: () => void;
  onOpenPortals: () => void;
  onOpenLibrary: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenSearch: () => void;
  onSwitchSubView: (tab: SanctuarySubTab) => void;
  showEmbeddedModules?: boolean;
  showExploreJumpBar?: boolean;
}

export const AdventurerBaseView: React.FC<BaseDashboardProps> = ({
  profile,
  activeLanguage,
  onSelectLanguage,
  isSignedIn,
  onSignIn,
  onSignOut,
  onLaunchBattle,
  onLaunchBoss,
  onUnlockSkill,
  onOpenMap,
  onOpenPortals,
  onOpenLibrary,
  onOpenLesson,
  onOpenSearch,
  onSwitchSubView,
  showEmbeddedModules = true,
  showExploreJumpBar = true,
}) => {
  const [activeSection, setActiveSection] = useState<
    'overview-section' | 'kingdoms-section' | 'boss-battles-section' | 'skill-tree-section'
  >('overview-section');
  const overviewRef = useRef<HTMLDivElement | null>(null);
  const kingdomsRef = useRef<HTMLDivElement | null>(null);
  const bossRef = useRef<HTMLDivElement | null>(null);
  const skillTreeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sections = [
      { id: 'overview-section' as const, el: overviewRef.current },
      { id: 'kingdoms-section' as const, el: kingdomsRef.current },
      { id: 'boss-battles-section' as const, el: bossRef.current },
      { id: 'skill-tree-section' as const, el: skillTreeRef.current },
    ].filter((s): s is { id: typeof activeSection; el: HTMLDivElement } => Boolean(s.el));

    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id as typeof activeSection);
        }
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: [0.15, 0.4] },
    );
    sections.forEach((s) => observer.observe(s.el));
    return () => observer.disconnect();
  }, []);

  const jumpToSection = (id: typeof activeSection) => {
    setActiveSection(id);
    const target =
      id === 'overview-section'
        ? overviewRef.current
        : id === 'kingdoms-section'
        ? kingdomsRef.current
        : id === 'boss-battles-section'
        ? bossRef.current
        : skillTreeRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const { level, title } = computeLevelAndTitle(profile.xp);
  const xpIntoLevel = profile.xp % 250;
  const xpPct = Math.min(100, Math.round((xpIntoLevel / 250) * 100));
  const accuracy =
    profile.totalAttempts > 0
      ? Math.round((profile.successfulRuns / profile.totalAttempts) * 100)
      : 100;

  const langConfig = LANGUAGE_ADAPTERS[activeLanguage];
  const langQuests = ALL_QUESTS.filter((q) => q.language === activeLanguage);

  // Pick next uncompleted quest in the active language as featured mission
  const activeQuest =
    langQuests.find((q) => !profile.completedQuests.includes(q.id)) ||
    langQuests[0] ||
    ALL_QUESTS[0];
  const activeKingdom =
    KINGDOMS.find((k) => k.id === activeQuest.kingdomId) || KINGDOMS[0];

  const dailyQuest =
    langQuests[Math.min(2, langQuests.length - 1)] || ALL_QUESTS[2];
  const dailyDone = profile.completedQuests.includes(dailyQuest.id);

  const recentQuests = ALL_QUESTS.filter((q) =>
    profile.completedQuests.includes(q.id),
  ).slice(-4);

  const last14Days = useMemo(() => {
    const days: { iso: string; label: string; active: boolean }[] = [];
    const activeSet = new Set(profile.activeDays || []);
    const now = new Date();
    for (let offset = 13; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        iso,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        active: activeSet.has(iso) || iso === profile.lastActiveDate,
      });
    }
    return days;
  }, [profile.activeDays, profile.lastActiveDate]);

  const topWeakCategory = useMemo(() => {
    const counts = profile.errorCategoryCounts || {
      syntax: 0,
      runtime: 0,
      logical: 0,
      markup: 0,
      style: 0,
    };
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0];
  }, [profile.errorCategoryCounts]);

  const recommendedLesson = useMemo(() => {
    const cat = topWeakCategory?.[0] || 'syntax';
    if (cat === 'markup') {
      return LIBRARY_LESSONS.find((l) => l.language === 'html') || LIBRARY_LESSONS[0];
    }
    if (cat === 'style') {
      return LIBRARY_LESSONS.find((l) => l.language === 'css') || LIBRARY_LESSONS[0];
    }
    return (
      LIBRARY_LESSONS.find(
        (l) => l.language === activeLanguage && !profile.completedLessons.includes(l.id),
      ) ||
      LIBRARY_LESSONS.find((l) => l.language === activeLanguage) ||
      LIBRARY_LESSONS[0]
    );
  }, [topWeakCategory, activeLanguage, profile.completedLessons]);

  const libraryPct = Math.round(
    (profile.completedLessons.length / Math.max(1, LIBRARY_LESSONS.length)) * 100,
  );
  const practiceTodayDone = profile.completedPracticeIds.length > 0;
  const lessonDone = profile.completedLessons.length > 0;

  return (
    <div className="space-y-6">
      {/* Smooth In-Dashboard Section Navigation */}
      {showExploreJumpBar && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#253127] bg-[#101612] px-4 py-2.5">
          <span className="font-label text-[11px] font-semibold tracking-[0.18em] text-[#E5A93C] uppercase">
            Explore Headquarters
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'overview-section', label: 'Hero & Portals' },
                { id: 'kingdoms-section', label: 'Realms & Daily' },
                { id: 'boss-battles-section', label: 'Kingdom Bosses' },
                { id: 'skill-tree-section', label: 'Skill Tree' },
              ] as const
            ).map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpToSection(sec.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === sec.id
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Hero Profile & Active Featured Mission */}
      <div
        id="overview-section"
        ref={overviewRef}
        className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Player Profile Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 rounded-xl border border-[#E5A93C]/50 overflow-hidden bg-[#182019] shrink-0">
                <img
                  src={ART_ASSETS.debuggerAvatar}
                  alt="Adventurer Debugger portrait"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-[#E5A93C]">
                  Level {level} · {title}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#EAE4D3] truncate">
                  {profile.displayName}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#A3B1A0] tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[#E5A93C]">
                    <Flame className="h-3.5 w-3.5" /> {profile.streak}d Streak
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Accuracy {accuracy}%</span>
                </div>
              </div>
            </div>

            {/* XP Bar */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                <span className="text-[#A3B1A0]">Overall Experience to Level {level + 1}</span>
                <span className="font-mono text-[#9FE870]">{xpIntoLevel} / 250 XP</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6EAE49] to-[#9FE870] transition-all duration-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[#A3B1A0] tabular-nums">
                <span>
                  Total XP: <span className="font-mono text-[#EAE4D3]">{profile.xp}</span>
                </span>
                <span className="font-mono">{profile.completedQuests.length}/{ALL_QUESTS.length} Quests</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#222C24] flex items-center justify-between gap-3">
            {isSignedIn ? (
              <>
                <span className="text-xs text-[#9FE870]">Cloud Sync Active</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3A30] bg-[#161E18] px-3 py-1.5 text-xs text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <span className="text-xs text-[#A3B1A0]">Guest Progress</span>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-3.5 py-1.5 text-xs font-semibold text-[#0B0F0D] hover:bg-[#f1b84d] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In with Google
                </button>
              </>
            )}
          </div>
        </div>

        {/* Large Featured Active Mission Area */}
        <div className="lg:col-span-8 relative rounded-2xl border border-[#2C382E] bg-[#121814] overflow-hidden flex flex-col justify-end min-h-[245px]">
          <KingdomArtwork
            kingdomId={activeKingdom.id}
            className="absolute inset-0 h-full w-full"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(11,15,13,0.94) 0%, rgba(11,15,13,0.74) 58%, rgba(11,15,13,0.36) 100%)',
            }}
          />

          <div className="relative z-10 p-5 sm:p-7 max-w-2xl">
            <div className="text-xs font-semibold tracking-[0.16em] text-[#E5A93C] uppercase">
              Active {langConfig.name} Mission · {activeKingdom.name}
            </div>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
              {activeQuest.title}
            </h3>
            <p className="mt-2.5 text-sm text-[#C4CEBE] leading-relaxed">
              {activeQuest.storyIntro}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onLaunchBattle(activeQuest.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#9FE870] px-5 py-2.5 text-xs font-bold text-[#0B0F0D] hover:bg-[#b1f087] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Swords className="h-4 w-4" />
                Enter {langConfig.name} Battle ({activeQuest.xpReward} XP)
              </button>
              <button
                type="button"
                onClick={onOpenPortals}
                className="inline-flex items-center gap-2 rounded-lg border border-[#3B4B3D] bg-[#141B16]/90 px-4 py-2.5 text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="h-4 w-4 text-[#9FE870]" />
                Switch Language
              </button>
              <button
                type="button"
                onClick={onOpenMap}
                className="inline-flex items-center gap-2 rounded-lg border border-[#3B4B3D] bg-[#141B16]/90 px-4 py-2.5 text-xs font-semibold text-[#EAE4D3] hover:border-[#E5A93C] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="h-4 w-4 text-[#E5A93C]" />
                World Map
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Language Mastery Breakdown (Horizontal Rail) */}
      <div className="rounded-2xl border border-[#2C382E] bg-[#121814] p-5">
        <HorizontalScrollRail
          ariaLabel="Multi-language mastery breakdown"
          itemCount={LANGUAGE_LIST.length}
          title={
            <h3 className="font-display text-lg font-semibold text-[#EAE4D3]">
              Multi-Language Mastery Breakdown
            </h3>
          }
          subtitle={
            <p className="text-xs text-[#A3B1A0] mt-0.5">
              Per-language XP, accuracy, mission progress, and signature bug taxonomy.
            </p>
          }
          headerRight={
            <button
              type="button"
              onClick={onOpenPortals}
              className="text-xs font-semibold text-[#9FE870] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Language Portals →
            </button>
          }
        >
          {LANGUAGE_LIST.map((lang) => {
            const totalMissions = ALL_QUESTS.filter((q) => q.language === lang.id);
            const doneMissions = totalMissions.filter((q) =>
              profile.completedQuests.includes(q.id),
            ).length;
            const pct = Math.round(
              (doneMissions / Math.max(1, totalMissions.length)) * 100,
            );
            const lXp = profile.languageXp?.[lang.id] ?? 0;
            const lLevel = computeLanguageLevel(lXp);
            const attempts = profile.languageAttempts?.[lang.id] ?? 0;
            const successes = profile.languageSuccesses?.[lang.id] ?? 0;
            const lAcc = attempts > 0 ? Math.round((successes / attempts) * 100) : 100;
            const isSelected = lang.id === activeLanguage;

            return (
              <div
                key={lang.id}
                className={`w-[235px] sm:w-[250px] shrink-0 snap-start rounded-xl border p-4 flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-[#9FE870]/60 bg-[#152018]'
                    : 'border-[#273229] bg-[#0E1410]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <LanguageEmblem language={lang.id} className="h-6 w-6 shrink-0" />
                      <span className="font-display text-base font-bold text-[#EAE4D3] truncate">
                        {lang.name}
                      </span>
                    </div>
                    <span className="font-mono text-[#E5A93C] tabular-nums shrink-0">
                      Lvl {lLevel}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#9FE870] tabular-nums">
                    {lXp} XP · {lAcc}% Acc
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-[#A3B1A0] mb-1 tabular-nums">
                      <span>Quests</span>
                      <span>
                        {doneMissions}/{totalMissions.length}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#9FE870] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 text-[11px] text-[#8FA08E] leading-snug line-clamp-2">
                    Watch for: {lang.errorTaxonomy.slice(0, 2).join(', ')}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectLanguage(lang.id)}
                  className={`mt-4 w-full rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#9FE870] text-[#0B0F0D]'
                      : 'border border-[#2E3B30] bg-[#161E18] text-[#EAE4D3] hover:border-[#E5A93C]'
                  }`}
                >
                  {isSelected ? 'Active Realm' : `Focus ${lang.name}`}
                </button>
              </div>
            );
          })}
        </HorizontalScrollRail>
      </div>

      {/* Realm Restoration Strip + Daily Mission + Sanctuary Chambers */}
      <div
        id="kingdoms-section"
        ref={kingdomsRef}
        className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Kingdom Map Preview Strip */}
        <div className="lg:col-span-5 rounded-2xl border border-[#2C382E] bg-[#121814] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-[#EAE4D3]">
              {langConfig.name} Kingdom Progress
            </h3>
            <button
              type="button"
              onClick={onOpenMap}
              className="text-xs font-medium text-[#9FE870] hover:underline cursor-pointer"
            >
              Open Map
            </button>
          </div>
          <div className="space-y-3">
            {KINGDOMS.map((k) => {
              const kQuests = ALL_QUESTS.filter(
                (q) => q.kingdomId === k.id && q.language === activeLanguage,
              );
              const done = kQuests.filter((q) =>
                profile.completedQuests.includes(q.id),
              ).length;
              const pct =
                kQuests.length > 0 ? Math.round((done / kQuests.length) * 100) : 100;
              return (
                <div key={k.id}>
                  <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                    <span className="text-[#EAE4D3] font-medium">
                      0{k.order}. {k.name}
                    </span>
                    <span className={pct === 100 ? 'text-[#9FE870]' : 'text-[#A3B1A0]'}>
                      {kQuests.length > 0 ? `${done}/${kQuests.length}` : 'Path Optional'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#9FE870] transition-all duration-500"
                      style={{ width: `${kQuests.length > 0 ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Quests Checklist & 14-Day Streak Activity */}
        <div className="lg:col-span-4 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs text-[#E5A93C] mb-2">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Sparkles className="h-3.5 w-3.5" /> Daily Quests Checklist
              </span>
              <span className="font-mono text-[#9FE870] tabular-nums">
                {(dailyDone ? 1 : 0) + (lessonDone ? 1 : 0) + (practiceTodayDone ? 1 : 0)}/3 Done
              </span>
            </div>

            <div className="space-y-2 mt-3">
              <div className="flex items-center justify-between rounded-lg border border-[#253127] bg-[#0E1410] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 text-[#EAE4D3]">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      dailyDone ? 'text-[#9FE870]' : 'text-[#5C6B5B]'
                    }`}
                  />
                  {dailyQuest.title}
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchBattle(dailyQuest.id)}
                  className="text-[#E5A93C] font-semibold hover:underline cursor-pointer shrink-0"
                >
                  {dailyDone ? 'Replay' : 'Battle'}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#253127] bg-[#0E1410] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 text-[#EAE4D3]">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      lessonDone ? 'text-[#9FE870]' : 'text-[#5C6B5B]'
                    }`}
                  />
                  Complete a Library Lesson
                </span>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="text-[#9FE870] font-semibold hover:underline cursor-pointer shrink-0"
                >
                  Study
                </button>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#253127] bg-[#0E1410] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 text-[#EAE4D3]">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      practiceTodayDone ? 'text-[#9FE870]' : 'text-[#5C6B5B]'
                    }`}
                  />
                  Solve a Library Practice Drill
                </span>
                <button
                  type="button"
                  onClick={() => onOpenLesson(recommendedLesson.id)}
                  className="text-[#9FE870] font-semibold hover:underline cursor-pointer shrink-0"
                >
                  Practice
                </button>
              </div>
            </div>
          </div>

          {/* 14-Day Streak Activity Calendar */}
          <div className="pt-4 border-t border-[#222C24]">
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#EAE4D3]">
                <Calendar className="h-3.5 w-3.5 text-[#E5A93C]" /> 14-Day Activity Calendar
              </span>
              <span className="font-mono text-[#E5A93C] tabular-nums">{profile.streak}d Streak</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {last14Days.map((d) => (
                <div
                  key={d.iso}
                  title={`${d.label}: ${d.active ? 'Active' : 'Inactive'}`}
                  className={`h-6 rounded flex items-center justify-center font-mono text-[10px] border ${
                    d.active
                      ? 'border-[#9FE870]/60 bg-[#1B301E] text-[#9FE870]'
                      : 'border-[#253027] bg-[#0D130F] text-[#5B685B]'
                  }`}
                >
                  {d.iso.slice(8)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sanctuary Chambers + Library / Weak Topic Insights */}
        <div className="lg:col-span-3 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-[#EAE4D3]">
                Sanctuary Chambers
              </h3>
              <button
                type="button"
                onClick={onOpenSearch}
                className="inline-flex items-center gap-1 text-xs text-[#E5A93C] hover:underline cursor-pointer"
              >
                <Search className="h-3 w-3" /> Search
              </button>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={onOpenLibrary}
                className="w-full flex items-center justify-between rounded-lg border border-[#2E4632] bg-[#132016] px-3.5 py-2.5 text-left text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#9FE870]" />
                  Programming Library
                </span>
                <span className="font-mono text-[#9FE870] tabular-nums">{libraryPct}%</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSubView('skilltree')}
                className="w-full flex items-center justify-between rounded-lg border border-[#283329] bg-[#161E18] px-3.5 py-2.5 text-left text-xs font-semibold text-[#EAE4D3] hover:border-[#E5A93C]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#E5A93C]" />
                  Skill Constellation Tree
                </span>
                <span className="text-[#A3B1A0]">→</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSubView('journal')}
                className="w-full flex items-center justify-between rounded-lg border border-[#283329] bg-[#161E18] px-3.5 py-2.5 text-left text-xs font-semibold text-[#EAE4D3] hover:border-[#E5A93C]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookmarkCheck className="h-4 w-4 text-[#E5A93C]" />
                  Adventurer’s Journal
                </span>
                <span className="text-[#A3B1A0]">→</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSubView('legends')}
                className="w-full flex items-center justify-between rounded-lg border border-[#283329] bg-[#161E18] px-3.5 py-2.5 text-left text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-[#9FE870]" />
                  Hall of Legends
                </span>
                <span className="font-mono text-[#9FE870] tabular-nums">
                  {profile.unlockedAchievements.length}/{ACHIEVEMENTS.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchSubView('chronicles')}
                className="w-full flex items-center justify-between rounded-lg border border-[#283329] bg-[#161E18] px-3.5 py-2.5 text-left text-xs font-semibold text-[#EAE4D3] hover:border-[#E5A93C]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#D47B3E]" />
                  Chronicles &amp; Analytics
                </span>
                <span className="text-[#A3B1A0]">→</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-[#222C24] space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#D47B3E] font-semibold">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>
                {topWeakCategory && topWeakCategory[1] > 0
                  ? `Focus Area: ${topWeakCategory[0]} bugs`
                  : 'Recommended Next Lesson'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenLesson(recommendedLesson.id)}
              className="w-full rounded-lg border border-[#2C382E] bg-[#0F1510] px-3 py-2 text-left text-[#EAE4D3] hover:border-[#9FE870] cursor-pointer"
            >
              <div className="font-semibold truncate">{recommendedLesson.title}</div>
              <div className="text-[11px] text-[#9FE870] mt-0.5">
                {LANGUAGE_ADAPTERS[recommendedLesson.language].name} · {recommendedLesson.level} →
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Recently Completed Strip (Horizontal Rail) */}
      {recentQuests.length > 0 && (
        <div className="rounded-2xl border border-[#2C382E] bg-[#121814] p-5">
          <HorizontalScrollRail
            ariaLabel="Recently completed trials"
            itemCount={recentQuests.length}
            title={
              <h3 className="font-sans text-sm font-semibold tracking-normal text-[#EAE4D3]">
                Recently Completed Trials
              </h3>
            }
            headerRight={
              <span className="font-mono text-xs text-[#9FE870] tabular-nums whitespace-nowrap shrink-0">
                {profile.bookmarkedLessons.length} Bookmarked Lessons
              </span>
            }
          >
            {recentQuests.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => onLaunchBattle(q.id)}
                className="w-[240px] sm:w-[265px] shrink-0 snap-start flex items-center justify-between rounded-lg border border-[#253127] bg-[#0E1410] px-3.5 py-2.5 text-xs text-[#B5C0B2] hover:border-[#9FE870] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#9FE870] shrink-0" />
                  <span className="truncate text-[#EAE4D3]">{q.title}</span>
                </span>
                <span className="font-mono text-[#9FE870] tabular-nums shrink-0 ml-2">
                  +{q.xpReward} XP
                </span>
              </button>
            ))}
          </HorizontalScrollRail>
        </div>
      )}

      {/* Kingdom Boss Battles Launch Section */}
      {showEmbeddedModules && onLaunchBoss && (
        <section
          id="boss-battles-section"
          ref={bossRef}
          className="scroll-mt-24 rounded-2xl border border-[#352C22] bg-[#121612] p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#D47B3E] uppercase">
                Final Debugging Gauntlets · {langConfig.name}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#EAE4D3]">
                Kingdom Boss Battles
              </h3>
              <p className="mt-1 text-xs text-[#A3B1A0] max-w-2xl">
                Conquer all 4 progressive difficulty stages (Easy → Medium → Hard → Final Stage) of each Kingdom Boss to drop its HP to 0%, restore the realm, and claim +2 Skill Points.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLaunchBoss(activeKingdom.id, activeLanguage)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-bold text-[#0B0F0D] hover:bg-[#f2b84c] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Crown className="h-4 w-4" />
              Enter Boss Arena
            </button>
          </div>

          <HorizontalScrollRail
            ariaLabel="Kingdom bosses"
            itemCount={KINGDOM_BOSSES.length}
          >
            {KINGDOM_BOSSES.map((boss) => {
              const prog = getBossLanguageProgress(
                boss.id,
                activeLanguage,
                profile.completedBossStages || [],
              );
              const k = KINGDOMS.find((item) => item.id === boss.kingdomId);
              return (
                <div
                  key={boss.id}
                  className={`w-[280px] sm:w-[305px] shrink-0 snap-start rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                    prog.defeated
                      ? 'border-[#9FE870]/50 bg-[#121D15]'
                      : 'border-[#2D362D] bg-[#0E130F]'
                  }`}
                >
                  <div>
                    <BossArtwork
                      bossId={boss.id}
                      kingdomId={boss.kingdomId}
                      reactState={prog.defeated ? 'defeated' : 'idle'}
                      restored={prog.defeated}
                      className="h-36 w-full"
                    />
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#E5A93C]">
                          0{boss.order}. {k?.name}
                        </span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            prog.defeated ? 'text-[#9FE870]' : 'text-[#D47B3E]'
                          }`}
                        >
                          {prog.defeated ? 'Restored' : `HP ${prog.bossHp}%`}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-bold text-[#EAE4D3]">
                        {boss.name}
                      </h4>
                      <p className="text-[11px] text-[#A3B1A0] line-clamp-2">
                        {boss.errorSignature}
                      </p>
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-[#9AA899] mb-1 tabular-nums">
                          <span>Stages Cleared</span>
                          <span>
                            {prog.clearedCount}/{prog.totalCount}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              prog.defeated ? 'bg-[#9FE870]' : 'bg-[#D47B3E]'
                            }`}
                            style={{
                              width: `${Math.round(
                                (prog.clearedCount / prog.totalCount) * 100,
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      onClick={() => onLaunchBoss(boss.kingdomId, activeLanguage)}
                      className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                        prog.defeated
                          ? 'border border-[#9FE870]/50 bg-[#152418] text-[#9FE870] hover:bg-[#1C3020]'
                          : 'bg-[#E5A93C] text-[#0B0F0D] hover:bg-[#f2b84c]'
                      }`}
                    >
                      {prog.defeated ? 'Replay Boss Gauntlet' : 'Challenge Boss'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </HorizontalScrollRail>
        </section>
      )}

      {/* Interactive RPG Skill Tree Section Embedded in Dashboard */}
      {showEmbeddedModules && onUnlockSkill && (
        <section
          id="skill-tree-section"
          ref={skillTreeRef}
          className="scroll-mt-24 rounded-2xl border border-[#2C382E] bg-[#111713] p-6"
        >
          <SkillTreeView
            activeLanguage={activeLanguage}
            onChangeLanguage={onSelectLanguage}
            profile={profile}
            onUnlockSkill={onUnlockSkill}
            onOpenLesson={onOpenLesson}
            onLaunchQuest={onLaunchBattle}
            onLaunchBoss={onLaunchBoss}
          />
        </section>
      )}
    </div>
  );
};

interface JournalViewProps {
  entries: JournalEntryDoc[];
  onDeleteEntry: (id: string) => void;
}

export const AdventurerJournalView: React.FC<JournalViewProps> = ({
  entries,
  onDeleteEntry,
}) => {
  const [filterLang, setFilterLang] = useState<'all' | LanguageId>('all');
  const [filterCat, setFilterCat] = useState<
    'all' | 'syntax' | 'runtime' | 'logical' | 'markup' | 'style'
  >('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'victory' | 'study' | 'example'>('all');
  const [filterKingdom, setFilterKingdom] = useState<'all' | KingdomId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = entries.filter((e) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      e.monsterName.toLowerCase().includes(q) ||
      e.topic.toLowerCase().includes(q) ||
      e.personalNote.toLowerCase().includes(q) ||
      e.lessonLearned.toLowerCase().includes(q);
    return (
      matchesSearch &&
      (filterLang === 'all' || e.language === filterLang) &&
      (filterCat === 'all' || e.errorCategory === filterCat) &&
      (filterStatus === 'all' || e.status === filterStatus) &&
      (filterKingdom === 'all' || e.kingdomId === filterKingdom)
    );
  });

  const formatDate = (val: JournalEntryDoc['createdAt']) => {
    if (!val) return 'Just now';
    if (typeof val === 'string') return new Date(val).toLocaleDateString();
    if (typeof val === 'object' && 'toDate' in val && typeof val.toDate === 'function') {
      return val.toDate().toLocaleDateString();
    }
    return 'Recorded';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
            Personal Code Archive
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#EAE4D3]">
            Adventurer’s Journal
          </h2>
          <p className="text-sm text-[#A3B1A0]">
            A multi-language chronicle of defeated monsters, saved mistakes, Library examples, and personal study notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#7B8B7A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes or topics..."
              className="rounded-lg border border-[#2C382E] bg-[#111713] pl-8 pr-3 py-1.5 text-xs text-[#EAE4D3] placeholder:text-[#6E7C6D] focus:outline-none focus:border-[#9FE870]"
            />
          </div>

          <select
            aria-label="Filter journal by language"
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value as 'all' | LanguageId)}
            className="rounded-lg border border-[#2C382E] bg-[#111713] px-3 py-1.5 text-xs text-[#EAE4D3]"
          >
            <option value="all">All Languages</option>
            {LANGUAGE_LIST.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter journal by entry type"
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as 'all' | 'victory' | 'study' | 'example')
            }
            className="rounded-lg border border-[#2C382E] bg-[#111713] px-3 py-1.5 text-xs text-[#EAE4D3]"
          >
            <option value="all">All Entry Types</option>
            <option value="victory">Victories</option>
            <option value="study">Saved Mistakes</option>
            <option value="example">Saved Examples</option>
          </select>

          <select
            aria-label="Filter journal by error category"
            value={filterCat}
            onChange={(e) =>
              setFilterCat(
                e.target.value as
                  | 'all'
                  | 'syntax'
                  | 'runtime'
                  | 'logical'
                  | 'markup'
                  | 'style',
              )
            }
            className="rounded-lg border border-[#2C382E] bg-[#111713] px-3 py-1.5 text-xs text-[#EAE4D3] capitalize"
          >
            <option value="all">All Error Types</option>
            <option value="syntax">Syntax</option>
            <option value="runtime">Runtime</option>
            <option value="logical">Logical</option>
            <option value="markup">Markup (HTML)</option>
            <option value="style">Style (CSS)</option>
          </select>

          <select
            aria-label="Filter journal by kingdom"
            value={filterKingdom}
            onChange={(e) => setFilterKingdom(e.target.value as 'all' | KingdomId)}
            className="rounded-lg border border-[#2C382E] bg-[#111713] px-3 py-1.5 text-xs text-[#EAE4D3]"
          >
            <option value="all">All Kingdoms</option>
            {KINGDOMS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#2C382E] bg-[#141813] p-10 text-center">
          <BookOpen className="h-8 w-8 text-[#E5A93C] mx-auto mb-3 opacity-80" />
          <h3 className="font-display text-lg font-semibold text-[#EAE4D3]">
            Your Journal Pages Are Waiting
          </h3>
          <p className="mt-1.5 text-sm text-[#A3B1A0] max-w-md mx-auto">
            Battle a bug monster, save an example from the Programming Library, or log a Playground snippet to review fixes and study notes here.
          </p>
        </div>
      ) : (
        <HorizontalScrollRail
          ariaLabel="Adventurer journal entries"
          itemCount={filtered.length}
          title={
            <h3 className="font-display text-lg font-semibold text-[#EAE4D3]">
              Saved Entries ({filtered.length})
            </h3>
          }
        >
          {filtered.map((entry, idx) => {
            const kingdom = KINGDOMS.find((k) => k.id === entry.kingdomId);
            const langName = LANGUAGE_ADAPTERS[entry.language]?.name || entry.language;
            const statusLabel =
              entry.status === 'victory'
                ? 'Victory'
                : entry.status === 'example'
                ? 'Saved Example'
                : 'Saved Mistake';
            return (
              <article
                key={entry.id || idx}
                className="w-[315px] sm:w-[440px] lg:w-[480px] shrink-0 snap-start rounded-2xl border border-[#3B3426] bg-gradient-to-br from-[#1C1A14] to-[#131713] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2D2A20] pb-3 mb-3.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#E5A93C]">
                        <span className="font-semibold text-[#9FE870]">{langName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{entry.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{kingdom?.name || entry.kingdomId}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#A3B1A0]">{formatDate(entry.createdAt)}</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#EAE4D3] truncate">
                        {entry.monsterName} — {statusLabel}
                      </h3>
                    </div>

                    {entry.id && (
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id!)}
                        aria-label="Delete journal entry"
                        className="rounded-lg border border-[#2F2D24] p-2 text-[#A3B1A0] hover:text-[#D47B3E] cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {entry.status === 'example' && entry.buggyCode === entry.correctedCode ? (
                    <div className="rounded-lg border border-[#283E2B] bg-[#0D140F] p-3 mb-3">
                      <div className="text-[11px] font-semibold text-[#9FE870] mb-1.5">
                        Saved Reference Code
                      </div>
                      <pre className="font-mono text-[11px] text-[#EAE4D3] overflow-x-auto max-h-36 leading-relaxed">
                        <code>{entry.correctedCode}</code>
                      </pre>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 mb-3">
                      <div className="rounded-lg border border-[#3E2A20] bg-[#120E0C] p-3">
                        <div className="text-[11px] font-semibold text-[#D47B3E] mb-1">
                          Original Incorrect Code
                        </div>
                        <pre className="font-mono text-[11px] text-[#E7DED0] overflow-x-auto max-h-24 leading-relaxed">
                          <code>{entry.buggyCode}</code>
                        </pre>
                      </div>
                      <div className="rounded-lg border border-[#283E2B] bg-[#0D140F] p-3">
                        <div className="text-[11px] font-semibold text-[#9FE870] mb-1">
                          Corrected Code
                        </div>
                        <pre className="font-mono text-[11px] text-[#EAE4D3] overflow-x-auto max-h-24 leading-relaxed">
                          <code>{entry.correctedCode}</code>
                        </pre>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg bg-[#161914] p-3 border border-[#282B23]">
                      <div className="font-semibold text-[#E5A93C] mb-1">Diagnosis</div>
                      <p className="text-[#D4CEC0] leading-relaxed line-clamp-3">{entry.explanation}</p>
                    </div>
                    <div className="rounded-lg bg-[#161914] p-3 border border-[#282B23]">
                      <div className="font-semibold text-[#9FE870] mb-1">What Was Learned</div>
                      <p className="text-[#D4CEC0] leading-relaxed line-clamp-3">{entry.lessonLearned}</p>
                    </div>
                  </div>
                </div>

                {entry.personalNote && (
                  <div className="mt-3 rounded-lg bg-[#1A1811] p-2.5 border border-[#383121] text-xs">
                    <span className="font-semibold text-[#E5A93C] mr-2">Personal Note:</span>
                    <span className="text-[#EAE4D3]">{entry.personalNote}</span>
                  </div>
                )}
              </article>
            );
          })}
        </HorizontalScrollRail>
      )}
    </div>
  );
};

export const HallOfLegendsView: React.FC<{ profile: PlayerProfileDoc }> = ({ profile }) => {
  return (
    <div className="space-y-4">
      <HorizontalScrollRail
        ariaLabel="Hall of Legends achievements"
        itemCount={ACHIEVEMENTS.length}
        title={
          <h2 className="font-display text-2xl font-bold text-[#EAE4D3]">
            Hall of Legends
          </h2>
        }
        subtitle={
          <p className="text-sm text-[#A3B1A0] mt-0.5">
            Rare trophies, kingdom completion honors, and multi-language milestones forged through real debugging victories.
          </p>
        }
        headerRight={
          <div className="font-mono text-xs text-[#E5A93C] tabular-nums whitespace-nowrap shrink-0">
            {profile.unlockedAchievements.length} / {ACHIEVEMENTS.length} Trophies Unlocked
          </div>
        }
      >
        {ACHIEVEMENTS.map((ach, idx) => {
          const unlocked = profile.unlockedAchievements.includes(ach.id);
          return (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`w-[250px] sm:w-[275px] shrink-0 snap-start rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                unlocked
                  ? 'border-[#E5A93C]/65 bg-gradient-to-b from-[#1E1C14] to-[#121713] shadow-[0_0_24px_rgba(229,169,60,0.12)]'
                  : 'border-[#263027] bg-[#111612] opacity-70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <TrophyArtwork
                    rarity={ach.rarity}
                    unlocked={unlocked}
                    className="h-14 w-14 shrink-0"
                  />
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      unlocked ? 'text-[#9FE870]' : 'text-[#839081]'
                    }`}
                  >
                    {ach.rarity} · +{ach.xpBonus} XP
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-[#EAE4D3]">
                  {ach.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#A3B1A0] leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#222B23] text-xs font-semibold">
                {unlocked ? (
                  <span className="text-[#9FE870]">Unlocked</span>
                ) : (
                  <span className="text-[#7B8879]">Locked</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </HorizontalScrollRail>
    </div>
  );
};
