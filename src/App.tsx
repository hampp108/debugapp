import React, { Component, ErrorInfo, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft, Crown, Search, Swords, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, KINGDOMS, KingdomId } from './data/gameWorld';
import { ALL_QUESTS, MultiLangQuest } from './data/multiLangQuests';
import { LibraryLesson, LibraryPracticeExercise } from './data/libraryCurriculum';
import {
  BossStage,
  KingdomBoss,
  getBossDefeatedKey,
  getBossStages,
} from './data/bossBattles';
import {
  LANGUAGE_BRANCH_REWARDS,
  SKILL_TREE_NODES,
  SkillNode,
  evaluateSkillNodeState,
  isLanguageBranchMastered,
} from './data/skillTreeData';
import { LANGUAGE_ADAPTERS } from './engine/languageAdapters';
import { ExecutionResult, LanguageId } from './engine/types';
import {
  JournalEntryDoc,
  LeaderboardEntryDoc,
  PlayerProfileDoc,
  addJournalEntry,
  computeLevelAndTitle,
  createZeroErrorMap,
  createZeroLanguageMap,
  deleteJournalEntry,
  getTodayIsoDate,
  loadJournalEntries,
  loadLeaderboardEntries,
  loadOrCreatePlayerProfile,
  savePlayerProfileUpdate,
  signInAdventurer,
  signOutAdventurer,
  subscribeAuth,
} from './firebase';
import { BackdropViewVariant, CodeverseUniverseBackdrop } from './components/SceneBackdrop';
import { CinematicWorldIntro } from './components/CinematicWorldIntro';
import { OpeningCinematic } from './components/OpeningCinematic';
import { LanguagePortalView } from './components/LanguagePortalView';
import { WorldMapView } from './components/WorldMapView';
import { QuestsView } from './components/QuestsView';
import { BattleArenaView } from './components/BattleArenaView';
import { BossBattleArena } from './components/BossBattleArena';
import { BestiaryView } from './components/BestiaryView';
import { LibraryView } from './components/LibraryView';
import { PlaygroundView } from './components/PlaygroundView';
import { GlobalSearchModal, SkillTreeView } from './components/SkillTreeAndSearch';
import {
  AdventurerBaseView,
  AdventurerJournalView,
  HallOfLegendsView,
} from './components/SanctuaryViews';
import {
  AdventureChroniclesView,
  LeaderboardView,
} from './components/ChroniclesAndLeaderboard';

type JourneySectionId =
  | 'hero-section'
  | 'language-section'
  | 'world-map-section'
  | 'skill-tree-section'
  | 'kingdom-missions-section'
  | 'boss-arena-section'
  | 'library-section'
  | 'playground-section'
  | 'progress-section';

type ProgressChamber = 'overview' | 'journal' | 'chronicles' | 'bestiary' | 'leaderboard';

const JOURNEY_CHAPTERS: {
  id: JourneySectionId;
  num: string;
  label: string;
  backdrop: BackdropViewVariant;
}[] = [
  { id: 'hero-section', num: '01', label: 'The Codeverse', backdrop: 'home' },
  { id: 'language-section', num: '02', label: 'Languages', backdrop: 'portals' },
  { id: 'world-map-section', num: '03', label: 'World Map', backdrop: 'map' },
  { id: 'skill-tree-section', num: '04', label: 'Skill Tree', backdrop: 'skilltree' },
  { id: 'kingdom-missions-section', num: '05', label: 'Missions', backdrop: 'quests' },
  { id: 'boss-arena-section', num: '06', label: 'Boss Arena', backdrop: 'bosses' },
  { id: 'library-section', num: '07', label: 'Library', backdrop: 'library' },
  { id: 'playground-section', num: '08', label: 'Playground', backdrop: 'playground' },
  { id: 'progress-section', num: '09', label: 'Progress & Honors', backdrop: 'base' },
];

const LOCAL_PROFILE_KEY = 'debug_quest_guest_profile_v2';
const LOCAL_JOURNAL_KEY = 'debug_quest_guest_journal_v2';
const INTRO_SESSION_KEY = 'debug_quest_intro_seen_at_v1';
const INTRO_REPLAY_TTL_MS = 15 * 60 * 1000;

function shouldAutoPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(INTRO_SESSION_KEY);
    if (!raw) return true;
    const seenAt = Number(raw);
    if (!Number.isFinite(seenAt)) return true;
    return Date.now() - seenAt > INTRO_REPLAY_TTL_MS;
  } catch {
    return true;
  }
}

function createDefaultGuestProfile(): PlayerProfileDoc {
  const today = getTodayIsoDate();
  return {
    uid: 'guest-debugger',
    displayName: 'Wandering Debugger',
    email: '',
    title: 'Apprentice Debugger',
    activeLanguage: 'java',
    xp: 0,
    level: 1,
    streak: 1,
    lastActiveDate: today,
    completedQuests: [],
    defeatedMonsters: [],
    unlockedAchievements: [],
    completedLessons: [],
    bookmarkedLessons: [],
    recentLessons: [],
    completedPracticeIds: [],
    unlockedSkills: [],
    masteredSkills: [],
    completedBossStages: [],
    defeatedBosses: [],
    activeDays: [today],
    totalAttempts: 0,
    successfulRuns: 0,
    dailyMissionCompleted: false,
    languageXp: createZeroLanguageMap(),
    languageAttempts: createZeroLanguageMap(),
    languageSuccesses: createZeroLanguageMap(),
    errorCategoryCounts: createZeroErrorMap(),
  };
}

function normalizeGuestProfile(raw: Partial<PlayerProfileDoc>): PlayerProfileDoc {
  const base = createDefaultGuestProfile();
  const today = getTodayIsoDate();
  const activeDays = Array.isArray(raw.activeDays) ? [...raw.activeDays] : [today];
  if (!activeDays.includes(today)) activeDays.push(today);
  return {
    ...base,
    ...raw,
    activeLanguage: raw.activeLanguage || 'java',
    completedQuests: Array.isArray(raw.completedQuests) ? raw.completedQuests : [],
    defeatedMonsters: Array.isArray(raw.defeatedMonsters) ? raw.defeatedMonsters : [],
    unlockedAchievements: Array.isArray(raw.unlockedAchievements) ? raw.unlockedAchievements : [],
    completedLessons: Array.isArray(raw.completedLessons) ? raw.completedLessons : [],
    bookmarkedLessons: Array.isArray(raw.bookmarkedLessons) ? raw.bookmarkedLessons : [],
    recentLessons: Array.isArray(raw.recentLessons) ? raw.recentLessons : [],
    completedPracticeIds: Array.isArray(raw.completedPracticeIds) ? raw.completedPracticeIds : [],
    unlockedSkills: Array.isArray(raw.unlockedSkills) ? raw.unlockedSkills : [],
    masteredSkills: Array.isArray(raw.masteredSkills) ? raw.masteredSkills : [],
    completedBossStages: Array.isArray(raw.completedBossStages) ? raw.completedBossStages : [],
    defeatedBosses: Array.isArray(raw.defeatedBosses) ? raw.defeatedBosses : [],
    activeDays: activeDays.slice(-90),
    languageXp: { ...createZeroLanguageMap(), ...(raw.languageXp || {}) },
    languageAttempts: { ...createZeroLanguageMap(), ...(raw.languageAttempts || {}) },
    languageSuccesses: { ...createZeroLanguageMap(), ...(raw.languageSuccesses || {}) },
    errorCategoryCounts: { ...createZeroErrorMap(), ...(raw.errorCategoryCounts || {}) },
  };
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Debug Quest ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0F0D] text-[#EAE4D3] flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border border-[#D47B3E]/50 bg-[#141814] p-6 text-center">
            <h1 className="font-display text-2xl font-bold text-[#EAE4D3]">
              A Rift Interrupted the Codeverse
            </h1>
            <p className="mt-2 text-sm text-[#A3B1A0]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-5 rounded-lg bg-[#9FE870] px-5 py-2 text-xs font-bold text-[#0B0F0D] cursor-pointer"
            >
              Restore Session
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activeChapter, setActiveChapter] = useState<JourneySectionId>('hero-section');
  const [progressChamber, setProgressChamber] = useState<ProgressChamber>('overview');
  const [activeKingdomId, setActiveKingdomId] = useState<KingdomId>('syntax-forest');
  const [activeQuestId, setActiveQuestId] = useState<string>(ALL_QUESTS[0].id);
  const [questArenaOpen, setQuestArenaOpen] = useState(false);
  const [activeBossKingdomId, setActiveBossKingdomId] = useState<KingdomId>('syntax-forest');
  const [activeLibraryLessonId, setActiveLibraryLessonId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showWorldIntro, setShowWorldIntro] = useState<boolean>(() => shouldAutoPlayIntro());
  const scrollBarRef = useRef<HTMLDivElement | null>(null);

  const [authUserUid, setAuthUserUid] = useState<string | null>(null);
  const [profile, setProfile] = useState<PlayerProfileDoc>(() => {
    try {
      const saved =
        localStorage.getItem(LOCAL_PROFILE_KEY) ||
        localStorage.getItem('debug_quest_guest_profile_v1');
      if (saved) return normalizeGuestProfile(JSON.parse(saved) as Partial<PlayerProfileDoc>);
    } catch {
      // ignore
    }
    return createDefaultGuestProfile();
  });
  const profileRef = useRef<PlayerProfileDoc>(profile);
  profileRef.current = profile;

  const [journalEntries, setJournalEntries] = useState<JournalEntryDoc[]>(() => {
    try {
      const saved =
        localStorage.getItem(LOCAL_JOURNAL_KEY) ||
        localStorage.getItem('debug_quest_guest_journal_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<JournalEntryDoc>[];
        return parsed.map((e) => ({
          id: e.id,
          userId: e.userId || 'guest-debugger',
          language: e.language || 'java',
          topic: e.topic || 'General Debugging',
          questId: e.questId || '',
          kingdomId: e.kingdomId || 'syntax-forest',
          monsterId: e.monsterId || 'syntax-goblin',
          monsterName: e.monsterName || 'Bug Encounter',
          errorCategory: e.errorCategory || 'syntax',
          buggyCode: e.buggyCode || '',
          correctedCode: e.correctedCode || '',
          explanation: e.explanation || '',
          lessonLearned: e.lessonLearned || '',
          personalNote: e.personalNote || '',
          status: e.status || 'study',
          createdAt: e.createdAt,
        }));
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [liveLeaderboard, setLiveLeaderboard] = useState<LeaderboardEntryDoc[]>([]);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  const activeLanguage = profile.activeLanguage || 'java';

  // Persist guest data locally when not signed in
  useEffect(() => {
    if (!authUserUid) {
      try {
        localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
      } catch {
        // ignore
      }
    }
  }, [profile, authUserUid]);

  useEffect(() => {
    if (!authUserUid) {
      try {
        localStorage.setItem(LOCAL_JOURNAL_KEY, JSON.stringify(journalEntries));
      } catch {
        // ignore
      }
    }
  }, [journalEntries, authUserUid]);

  // Global Cmd+K / Ctrl+K shortcut for Search Everything and Escape for Combat Overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && questArenaOpen) {
        setQuestArenaOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [questArenaOpen]);

  // Smooth scroll progress hairline + IntersectionObserver chapter tracking
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const updateBar = () => {
      rafId = 0;
      if (!scrollBarRef.current) return;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      scrollBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateBar);
      }
    };

    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          const topId = visible[0]?.target?.id as JourneySectionId | undefined;
          if (topId) {
            setActiveChapter(topId);
          }
        },
        { rootMargin: '-25% 0px -45% 0px', threshold: [0.05, 0.2, 0.45] },
      );

      JOURNEY_CHAPTERS.forEach((ch) => {
        const el = document.getElementById(ch.id);
        if (el) observer?.observe(el);
      });
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  // Subscribe to Firebase Authentication
  useEffect(() => {
    const unsub = subscribeAuth(async (user) => {
      if (!user) {
        setAuthUserUid(null);
        return;
      }
      setAuthUserUid(user.uid);
      try {
        const cloudProfile = await loadOrCreatePlayerProfile(user);
        profileRef.current = cloudProfile;
        setProfile(cloudProfile);
        const [entries, board] = await Promise.all([
          loadJournalEntries(user.uid),
          loadLeaderboardEntries(),
        ]);
        setJournalEntries(entries);
        setLiveLeaderboard(board);
      } catch (err) {
        console.error('Failed to load cloud adventurer data:', err);
      }
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToastNotice(msg);
    setTimeout(() => {
      setToastNotice((cur) => (cur === msg ? null : cur));
    }, 4500);
  };

  const handleSignIn = async () => {
    try {
      await signInAdventurer();
      showToast('Signed in! Multi-language progress synced to your Codeverse Chronicle.');
    } catch (err) {
      console.error('Sign in failed:', err);
      showToast('Sign-in was cancelled or blocked by popup settings.');
    }
  };

  const handleSignOut = async () => {
    await signOutAdventurer();
    setAuthUserUid(null);
    const fresh = createDefaultGuestProfile();
    profileRef.current = fresh;
    setProfile(fresh);
    setJournalEntries([]);
    showToast('Signed out cleanly.');
  };

  const syncMasteredSkills = (
    candidate: PlayerProfileDoc,
  ): { profile: PlayerProfileDoc; newlyMasteredNames: string[]; branchMasteredTitle: string | null } => {
    const unlocked = candidate.unlockedSkills || [];
    const currentMastered = [...(candidate.masteredSkills || [])];
    const newlyMasteredNames: string[] = [];

    const prevBranchesMastered = new Set<LanguageId>();
    (['java', 'javascript', 'python', 'html', 'css'] as LanguageId[]).forEach((lang) => {
      if (isLanguageBranchMastered(lang, unlocked, currentMastered)) {
        prevBranchesMastered.add(lang);
      }
    });

    for (const node of SKILL_TREE_NODES) {
      if (!unlocked.includes(node.id) || currentMastered.includes(node.id)) continue;
      const ev = evaluateSkillNodeState(node, {
        ...candidate,
        masteredSkills: currentMastered,
      });
      if (ev.completionPct >= 100) {
        currentMastered.push(node.id);
        newlyMasteredNames.push(node.name);
      }
    }

    let branchBonusXp = 0;
    let branchMasteredTitle: string | null = null;
    let nextLanguageXp = { ...candidate.languageXp };

    (['java', 'javascript', 'python', 'html', 'css'] as LanguageId[]).forEach((lang) => {
      if (!prevBranchesMastered.has(lang) && isLanguageBranchMastered(lang, unlocked, currentMastered)) {
        const reward = LANGUAGE_BRANCH_REWARDS[lang];
        branchBonusXp += reward.bonusXp;
        branchMasteredTitle = reward.masteryTitle;
        nextLanguageXp = {
          ...nextLanguageXp,
          [lang]: (nextLanguageXp[lang] ?? 0) + reward.bonusXp,
        };
      }
    });

    const nextXp = candidate.xp + branchBonusXp;
    const { level, title } = computeLevelAndTitle(nextXp);

    return {
      profile: {
        ...candidate,
        xp: nextXp,
        level,
        title,
        masteredSkills: currentMastered,
        languageXp: nextLanguageXp,
      },
      newlyMasteredNames,
      branchMasteredTitle,
    };
  };

  const persistProfile = async (next: PlayerProfileDoc) => {
    profileRef.current = next;
    setProfile(next);
    if (authUserUid) {
      try {
        await savePlayerProfileUpdate(authUserUid, next);
        const board = await loadLeaderboardEntries();
        setLiveLeaderboard(board);
      } catch (err) {
        console.error('Failed to sync profile:', err);
      }
    }
  };

  const handleChangeLanguage = (lang: LanguageId) => {
    const current = profileRef.current;
    if (current.activeLanguage !== lang) {
      const next: PlayerProfileDoc = {
        ...current,
        activeLanguage: lang,
      };
      void persistProfile(next);
    }

    const currentQuest = ALL_QUESTS.find((q) => q.id === activeQuestId);
    if (!currentQuest || currentQuest.language !== lang) {
      const firstForLang =
        ALL_QUESTS.find(
          (q) => q.language === lang && !current.completedQuests.includes(q.id),
        ) || ALL_QUESTS.find((q) => q.language === lang);
      if (firstForLang) {
        setActiveQuestId(firstForLang.id);
        setActiveKingdomId(firstForLang.kingdomId);
      }
    }
  };

  const handleSelectPortalLanguage = (lang: LanguageId) => {
    handleChangeLanguage(lang);
    scrollToSection('kingdom-missions-section');
  };

  const handleAttemptRecorded = (
    language: LanguageId,
    passed: boolean,
    errorCategory?: string,
  ) => {
    const prev = profileRef.current;
    const validCat =
      errorCategory === 'syntax' ||
      errorCategory === 'runtime' ||
      errorCategory === 'logical' ||
      errorCategory === 'markup' ||
      errorCategory === 'style'
        ? errorCategory
        : null;

    const nextErrorCounts = { ...prev.errorCategoryCounts };
    if (!passed && validCat) {
      nextErrorCounts[validCat] = (nextErrorCounts[validCat] ?? 0) + 1;
    }

    const next: PlayerProfileDoc = {
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      successfulRuns: prev.successfulRuns + (passed ? 1 : 0),
      languageAttempts: {
        ...prev.languageAttempts,
        [language]: (prev.languageAttempts[language] ?? 0) + 1,
      },
      languageSuccesses: {
        ...prev.languageSuccesses,
        [language]: (prev.languageSuccesses[language] ?? 0) + (passed ? 1 : 0),
      },
      errorCategoryCounts: nextErrorCounts,
    };
    profileRef.current = next;
    setProfile(next);
  };

  const handleQuestVictory = async (
    quest: MultiLangQuest,
    submittedCode: string,
    _result: ExecutionResult,
  ) => {
    const current = profileRef.current;
    const firstTimeQuest = !current.completedQuests.includes(quest.id);
    const updatedCompleted = firstTimeQuest
      ? [...current.completedQuests, quest.id]
      : current.completedQuests;

    const updatedMonsters = current.defeatedMonsters.includes(quest.monsterId)
      ? current.defeatedMonsters
      : [...current.defeatedMonsters, quest.monsterId];

    const questXpEarned = firstTimeQuest ? quest.xpReward : 0;
    let bonusAchievementXp = 0;

    // Evaluate Newly Unlocked Achievements
    const newlyUnlocked: string[] = [];
    const candidateAchievements = [...current.unlockedAchievements];

    const unlock = (id: string) => {
      if (!candidateAchievements.includes(id)) {
        candidateAchievements.push(id);
        newlyUnlocked.push(id);
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (ach) bonusAchievementXp += ach.xpBonus;
      }
    };

    if (updatedMonsters.length >= 1) unlock('first-blood');

    const kingdomAchMap: Record<KingdomId, string> = {
      'syntax-forest': 'syntax-guardian',
      'loop-labyrinth': 'loop-conqueror',
      'array-arena': 'vault-warden',
      'logic-dungeon': 'logic-master',
      'function-fortress': 'fortress-architect',
      'recursion-realm': 'recursion-legend',
    };

    for (const k of KINGDOMS) {
      const kLangQuests = ALL_QUESTS.filter(
        (q) => q.kingdomId === k.id && q.language === quest.language,
      );
      if (
        kLangQuests.length > 0 &&
        kLangQuests.every((q) => updatedCompleted.includes(q.id))
      ) {
        unlock(kingdomAchMap[k.id]);
      }
    }

    const thisLangQuests = ALL_QUESTS.filter((q) => q.language === quest.language);
    if (
      thisLangQuests.length > 0 &&
      thisLangQuests.every((q) => updatedCompleted.includes(q.id))
    ) {
      unlock('codeverse-hero');
    }

    const totalXp = current.xp + questXpEarned + bonusAchievementXp;
    const { level, title } = computeLevelAndTitle(totalXp);
    const leveledUp = level > current.level;
    const today = getTodayIsoDate();
    const activeDays = current.activeDays.includes(today)
      ? current.activeDays
      : [...current.activeDays, today].slice(-90);

    const synced = syncMasteredSkills({
      ...current,
      activeLanguage: quest.language,
      xp: totalXp,
      level,
      title,
      lastActiveDate: today,
      activeDays,
      completedQuests: updatedCompleted,
      defeatedMonsters: updatedMonsters,
      unlockedAchievements: candidateAchievements,
      dailyMissionCompleted:
        current.dailyMissionCompleted || quest.id === ALL_QUESTS[2].id,
      languageXp: {
        ...current.languageXp,
        [quest.language]: (current.languageXp[quest.language] ?? 0) + questXpEarned,
      },
    });

    await persistProfile(synced.profile);

    // Record victory in Journal on first completion
    if (firstTimeQuest) {
      const langName = LANGUAGE_ADAPTERS[quest.language].name;
      const entryPayload: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'> = {
        language: quest.language,
        topic: quest.topic,
        questId: quest.id,
        kingdomId: quest.kingdomId,
        monsterId: quest.monsterId,
        monsterName: quest.title,
        errorCategory: quest.expectedBugType,
        buggyCode: quest.starterCode,
        correctedCode: submittedCode,
        explanation: `Completed ${langName} trial "${quest.title}" and passed all ${quest.testCases.length} checks.`,
        lessonLearned: quest.lessonSummary,
        personalNote: '',
        status: 'victory',
      };

      if (authUserUid) {
        try {
          const id = await addJournalEntry(authUserUid, entryPayload);
          setJournalEntries((prev) => [
            {
              id,
              userId: authUserUid,
              ...entryPayload,
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]);
        } catch (err) {
          console.error('Failed to add journal entry:', err);
        }
      } else {
        setJournalEntries((prev) => [
          {
            id: `local-${Date.now()}`,
            userId: 'guest-debugger',
            ...entryPayload,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    }

    if (newlyUnlocked.length > 0) {
      const achTitle = ACHIEVEMENTS.find((a) => a.id === newlyUnlocked[0])?.title;
      showToast(
        `Trophy Unlocked: ${achTitle}!${leveledUp ? ` Level Up -> Level ${level}!` : ''}`,
      );
    } else if (leveledUp) {
      showToast(`Level Up! You reached Level ${level} (${title}).`);
    }
  };

  const handleSaveMistakeToJournal = async (
    quest: MultiLangQuest,
    submittedCode: string,
    result: ExecutionResult,
    personalNote: string,
  ) => {
    const category: JournalEntryDoc['errorCategory'] =
      result.errorCategory === 'syntax' ||
      result.errorCategory === 'runtime' ||
      result.errorCategory === 'logical' ||
      result.errorCategory === 'markup' ||
      result.errorCategory === 'style'
        ? result.errorCategory
        : quest.expectedBugType;

    const entryPayload: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'> = {
      language: quest.language,
      topic: quest.topic,
      questId: quest.id,
      kingdomId: quest.kingdomId,
      monsterId: quest.monsterId,
      monsterName: quest.title,
      errorCategory: category,
      buggyCode: submittedCode,
      correctedCode: quest.solutionCode,
      explanation: `${result.errorTitle}: ${result.errorMessage}`,
      lessonLearned: quest.lessonSummary,
      personalNote,
      status: 'study',
    };

    if (authUserUid) {
      try {
        const id = await addJournalEntry(authUserUid, entryPayload);
        setJournalEntries((prev) => [
          {
            id,
            userId: authUserUid,
            ...entryPayload,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      } catch (err) {
        console.error('Failed to save mistake to journal:', err);
      }
    } else {
      setJournalEntries((prev) => [
        {
          id: `local-${Date.now()}`,
          userId: 'guest-debugger',
          ...entryPayload,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteJournalEntry = async (entryId: string) => {
    setJournalEntries((prev) => prev.filter((e) => e.id !== entryId));
    if (authUserUid && !entryId.startsWith('local-')) {
      try {
        await deleteJournalEntry(authUserUid, entryId);
      } catch (err) {
        console.error('Failed to delete journal entry:', err);
      }
    }
  };

  const handleSaveExampleToJournal = async (
    entryPayload: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'>,
  ) => {
    if (authUserUid) {
      try {
        const id = await addJournalEntry(authUserUid, entryPayload);
        setJournalEntries((prev) => [
          {
            id,
            userId: authUserUid,
            ...entryPayload,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        showToast('Saved snippet to your Adventurer’s Journal.');
      } catch (err) {
        console.error('Failed to save example to journal:', err);
      }
    } else {
      setJournalEntries((prev) => [
        {
          id: `local-${Date.now()}`,
          userId: 'guest-debugger',
          ...entryPayload,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      showToast('Saved snippet to your Adventurer’s Journal.');
    }
  };

  const handleOpenLesson = (lessonId: string) => {
    setActiveLibraryLessonId(lessonId);
    const current = profileRef.current;
    const deduped = [lessonId, ...current.recentLessons.filter((id) => id !== lessonId)].slice(
      0,
      20,
    );
    const next: PlayerProfileDoc = {
      ...current,
      recentLessons: deduped,
    };
    void persistProfile(next);
    scrollToSection('library-section');
  };

  const handleToggleBookmark = (lessonId: string) => {
    const current = profileRef.current;
    const exists = current.bookmarkedLessons.includes(lessonId);
    const updated = exists
      ? current.bookmarkedLessons.filter((id) => id !== lessonId)
      : [...current.bookmarkedLessons, lessonId];
    const next: PlayerProfileDoc = {
      ...current,
      bookmarkedLessons: updated,
    };
    void persistProfile(next);
    showToast(exists ? 'Bookmark removed.' : 'Lesson bookmarked in Library.');
  };

  const handleMarkLessonComplete = async (lesson: LibraryLesson) => {
    const current = profileRef.current;
    if (current.completedLessons.includes(lesson.id)) return;
    const today = getTodayIsoDate();
    const activeDays = current.activeDays.includes(today)
      ? current.activeDays
      : [...current.activeDays, today].slice(-90);
    const totalXp = current.xp + lesson.xpReward;
    const { level, title } = computeLevelAndTitle(totalXp);
    const synced = syncMasteredSkills({
      ...current,
      xp: totalXp,
      level,
      title,
      lastActiveDate: today,
      activeDays,
      completedLessons: [...current.completedLessons, lesson.id],
      languageXp: {
        ...current.languageXp,
        [lesson.language]: (current.languageXp[lesson.language] ?? 0) + lesson.xpReward,
      },
    });
    await persistProfile(synced.profile);
    showToast(`Lesson Mastered: ${lesson.title} (+${lesson.xpReward} XP)!`);
  };

  const handleRecordPracticePass = async (
    exercise: LibraryPracticeExercise,
    lesson: LibraryLesson,
  ) => {
    const current = profileRef.current;
    if (current.completedPracticeIds.includes(exercise.id)) return;
    const today = getTodayIsoDate();
    const activeDays = current.activeDays.includes(today)
      ? current.activeDays
      : [...current.activeDays, today].slice(-90);
    const bonusXp = 15;
    const totalXp = current.xp + bonusXp;
    const { level, title } = computeLevelAndTitle(totalXp);
    const synced = syncMasteredSkills({
      ...current,
      xp: totalXp,
      level,
      title,
      lastActiveDate: today,
      activeDays,
      completedPracticeIds: [...current.completedPracticeIds, exercise.id],
      languageXp: {
        ...current.languageXp,
        [lesson.language]: (current.languageXp[lesson.language] ?? 0) + bonusXp,
      },
    });
    await persistProfile(synced.profile);
    showToast(`Practice Solved (${exercise.tier}): +${bonusXp} XP!`);
  };

  const handleUnlockSkill = async (node: SkillNode) => {
    const current = profileRef.current;
    const ev = evaluateSkillNodeState(node, current);
    if (!ev.canUnlockNow) return;

    const updatedUnlocked = [...(current.unlockedSkills || []), node.id];
    const bonusXp = 25;
    const totalXp = current.xp + bonusXp;
    const { level, title } = computeLevelAndTitle(totalXp);
    const synced = syncMasteredSkills({
      ...current,
      xp: totalXp,
      level,
      title,
      unlockedSkills: updatedUnlocked,
      languageXp: {
        ...current.languageXp,
        [node.language]: (current.languageXp[node.language] ?? 0) + bonusXp,
      },
    });
    await persistProfile(synced.profile);
    if (synced.branchMasteredTitle) {
      showToast(
        `Skill Awakened: ${node.name}! Branch Mastery Earned: ${synced.branchMasteredTitle}!`,
      );
    } else {
      showToast(`Skill Awakened: ${node.name} (+${bonusXp} XP · ${node.rewardBadge})!`);
    }
  };

  const handleBossStageCleared = async (
    boss: KingdomBoss,
    stage: BossStage,
    submittedCode: string,
    _result: ExecutionResult,
  ) => {
    const current = profileRef.current;
    const currentStages = current.completedBossStages || [];
    const firstTimeStage = !currentStages.includes(stage.id);
    const updatedStages = firstTimeStage ? [...currentStages, stage.id] : currentStages;

    const langStages = getBossStages(boss.id, stage.language);
    const allStagesDone =
      langStages.length > 0 && langStages.every((s) => updatedStages.includes(s.id));

    const bossKey = getBossDefeatedKey(boss.id, stage.language);
    const currentBosses = current.defeatedBosses || [];
    const firstTimeBoss = allStagesDone && !currentBosses.includes(bossKey);
    const updatedBosses = firstTimeBoss ? [...currentBosses, bossKey] : currentBosses;

    const stageXp = firstTimeStage ? 40 : 0;
    const bossBountyXp = firstTimeBoss ? boss.xpReward : 0;
    let achievementBonusXp = 0;

    const candidateAchievements = [...current.unlockedAchievements];
    const newlyUnlockedAch: string[] = [];
    const unlockAch = (id: string) => {
      if (!candidateAchievements.includes(id)) {
        candidateAchievements.push(id);
        newlyUnlockedAch.push(id);
        const found = ACHIEVEMENTS.find((a) => a.id === id);
        if (found) achievementBonusXp += found.xpBonus;
      }
    };

    if (firstTimeBoss) {
      unlockAch(boss.achievementId);
      unlockAch('first-blood');
      const allSixDefeatedInLang = KINGDOMS.every((k) =>
        updatedBosses.includes(`boss-${k.id}:${stage.language}`),
      );
      if (allSixDefeatedInLang) {
        unlockAch('codeverse-hero');
      }
    }

    const totalXp = current.xp + stageXp + bossBountyXp + achievementBonusXp;
    const { level, title } = computeLevelAndTitle(totalXp);
    const today = getTodayIsoDate();
    const activeDays = current.activeDays.includes(today)
      ? current.activeDays
      : [...current.activeDays, today].slice(-90);

    const synced = syncMasteredSkills({
      ...current,
      activeLanguage: stage.language,
      xp: totalXp,
      level,
      title,
      lastActiveDate: today,
      activeDays,
      completedBossStages: updatedStages,
      defeatedBosses: updatedBosses,
      unlockedAchievements: candidateAchievements,
      languageXp: {
        ...current.languageXp,
        [stage.language]: (current.languageXp[stage.language] ?? 0) + stageXp + bossBountyXp,
      },
    });

    await persistProfile(synced.profile);

    if (firstTimeBoss) {
      const langName = LANGUAGE_ADAPTERS[stage.language].name;
      const entryPayload: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'> = {
        language: stage.language,
        topic: `${boss.name} Final Gauntlet`,
        questId: stage.id,
        kingdomId: boss.kingdomId,
        monsterId: boss.id,
        monsterName: `${boss.name} (${langName})`,
        errorCategory: 'logical',
        buggyCode: stage.starterCode,
        correctedCode: submittedCode,
        explanation: `Defeated all 4 progressive stages of ${boss.name} in ${langName} and restored the kingdom.`,
        lessonLearned: stage.lessonSummary,
        personalNote: '',
        status: 'victory',
      };
      if (authUserUid) {
        try {
          const id = await addJournalEntry(authUserUid, entryPayload);
          setJournalEntries((prev) => [
            { id, userId: authUserUid, ...entryPayload, createdAt: new Date().toISOString() },
            ...prev,
          ]);
        } catch (err) {
          console.error('Failed to add boss victory journal entry:', err);
        }
      } else {
        setJournalEntries((prev) => [
          {
            id: `local-${Date.now()}`,
            userId: 'guest-debugger',
            ...entryPayload,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      const achTitle = ACHIEVEMENTS.find((a) => a.id === newlyUnlockedAch[0])?.title;
      showToast(
        `${boss.name} Slain! +${boss.xpReward} XP & +${boss.spReward} SP${
          achTitle ? ` · Trophy: ${achTitle}` : ''
        }!`,
      );
    } else if (firstTimeStage) {
      showToast(`Boss Stage ${stage.stageNumber}/4 Cleared! +${stageXp} XP`);
    }
  };

  const handleSaveBossMistakeToJournal = async (
    boss: KingdomBoss,
    stage: BossStage,
    submittedCode: string,
    result: ExecutionResult,
    personalNote: string,
  ) => {
    const category: JournalEntryDoc['errorCategory'] =
      result.errorCategory === 'syntax' ||
      result.errorCategory === 'runtime' ||
      result.errorCategory === 'logical' ||
      result.errorCategory === 'markup' ||
      result.errorCategory === 'style'
        ? result.errorCategory
        : 'logical';

    const entryPayload: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'> = {
      language: stage.language,
      topic: `${boss.name} · Stage ${stage.stageNumber}`,
      questId: stage.id,
      kingdomId: boss.kingdomId,
      monsterId: boss.id,
      monsterName: `${boss.name} — ${stage.title}`,
      errorCategory: category,
      buggyCode: submittedCode,
      correctedCode: stage.solutionCode,
      explanation: `${result.errorTitle}: ${result.errorMessage}`,
      lessonLearned: stage.lessonSummary,
      personalNote,
      status: 'study',
    };

    if (authUserUid) {
      try {
        const id = await addJournalEntry(authUserUid, entryPayload);
        setJournalEntries((prev) => [
          { id, userId: authUserUid, ...entryPayload, createdAt: new Date().toISOString() },
          ...prev,
        ]);
      } catch (err) {
        console.error('Failed to save boss mistake:', err);
      }
    } else {
      setJournalEntries((prev) => [
        {
          id: `local-${Date.now()}`,
          userId: 'guest-debugger',
          ...entryPayload,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const scrollToSection = (sectionId: JourneySectionId) => {
    setQuestArenaOpen(false);
    setActiveChapter(sectionId);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const launchQuestBattle = (questId: string) => {
    setActiveQuestId(questId);
    const q = ALL_QUESTS.find((item) => item.id === questId);
    if (q) {
      setActiveKingdomId(q.kingdomId);
      if (q.language !== profileRef.current.activeLanguage) {
        void persistProfile({ ...profileRef.current, activeLanguage: q.language });
      }
    }
    setQuestArenaOpen(true);
  };

  const launchBossBattle = (kingdomId: KingdomId, lang?: LanguageId) => {
    setActiveBossKingdomId(kingdomId);
    setActiveKingdomId(kingdomId);
    if (lang && lang !== profileRef.current.activeLanguage) {
      void persistProfile({ ...profileRef.current, activeLanguage: lang });
    }
    scrollToSection('boss-arena-section');
  };

  const activeChapterMeta =
    JOURNEY_CHAPTERS.find((c) => c.id === activeChapter) || JOURNEY_CHAPTERS[0];
  const backdropVariant: BackdropViewVariant = questArenaOpen
    ? 'arena'
    : activeChapterMeta.backdrop;

  const activeQuestObj =
    ALL_QUESTS.find((q) => q.id === activeQuestId) ||
    ALL_QUESTS.find((q) => q.language === activeLanguage) ||
    ALL_QUESTS[0];

  const unlockedSkillCount = (profile.unlockedSkills || []).length;
  const defeatedBossCount = (profile.defeatedBosses || []).length;

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    setShowWorldIntro(false);
  }, []);

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowWorldIntro(true);
  };

  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#0B0F0D] text-[#EAE4D3] flex flex-col relative selection:bg-[#9FE870]/30">
          <AnimatePresence>
            {showWorldIntro && (
              <CinematicWorldIntro key="cinematic-world-intro" onComplete={handleIntroComplete} />
            )}
          </AnimatePresence>

          <CodeverseUniverseBackdrop
            variant={backdropVariant}
            activeLanguage={activeLanguage}
            activeKingdomId={activeKingdomId}
          />

          {/* Minimal Sticky RPG Header (No Horizontal Navigation Tabs) */}
          <header className="sticky top-0 z-40 border-b border-[#222D24]/85 bg-[#0B0F0D]/88 backdrop-blur-md">
            <div className="mx-auto max-w-[1440px] px-6 h-16 flex items-center justify-between gap-4">
              {/* Top Left: DEBUG QUEST Brand Logo */}
              <button
                type="button"
                onClick={() => scrollToSection('hero-section')}
                className="font-display text-lg sm:text-xl font-bold tracking-[0.05em] text-[#EAE4D3] hover:text-[#9FE870] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Debug Quest
              </button>

              {/* Top Right: Search Trigger & Player Status Badge */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search quests, lessons, and monsters"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C382E] bg-[#121914]/90 px-3 py-2 text-xs font-medium text-[#B5C0B2] hover:border-[#9FE870] hover:text-[#EAE4D3] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Search className="h-3.5 w-3.5 text-[#E5A93C]" />
                  <span className="hidden sm:inline">Search</span>
                  <span className="hidden md:inline font-mono text-[10px] text-[#7D8C7D]">⌘K</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProgressChamber('overview');
                    scrollToSection('progress-section');
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#354437] bg-[#151D17]/95 px-3.5 py-2 text-xs font-semibold text-[#EAE4D3] hover:border-[#E5A93C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="text-[#E5A93C]">
                    {LANGUAGE_ADAPTERS[activeLanguage].name}
                  </span>
                  <span aria-hidden="true" className="text-[#4F5D4E]">·</span>
                  <span className="font-mono text-[#9FE870] tabular-nums">
                    Lvl {profile.level}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-[#4F5D4E]">·</span>
                  <span className="hidden sm:inline text-[#CBD5C8] max-w-[140px] truncate">
                    {profile.title}
                  </span>
                  {authUserUid && (
                    <>
                      <span aria-hidden="true" className="hidden md:inline text-[#4F5D4E]">·</span>
                      <span className="hidden md:inline truncate max-w-[110px] text-[#9FE870]">
                        {profile.displayName}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Subtle Scroll-Progress Hairline */}
            <div
              className="h-[2px] w-full bg-[#18211A] overflow-hidden"
              aria-hidden="true"
            >
              <div
                ref={scrollBarRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#6EAE49] via-[#9FE870] to-[#E5A93C]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </header>

          {/* Subtle Desktop-Only Vertical Chapter Markers */}
          <aside
            aria-label="Quest chapter progress"
            className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2 pointer-events-auto"
          >
            {JOURNEY_CHAPTERS.map((ch) => {
              const isCurrent = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToSection(ch.id)}
                  title={`${ch.num}. ${ch.label}`}
                  className="group flex items-center gap-2 py-0.5 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-all ${
                      isCurrent
                        ? 'border-[#E5A93C]/60 bg-[#141A13]/95 text-[#EAE4D3] opacity-100'
                        : 'border-[#283329] bg-[#0E1410]/90 text-[#A3B1A0] opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {ch.num} · {ch.label}
                  </span>
                  <span
                    className={`block rounded-full transition-all ${
                      isCurrent
                        ? 'h-2.5 w-2.5 bg-[#9FE870] shadow-[0_0_10px_rgba(159,232,112,0.75)]'
                        : 'h-1.5 w-1.5 bg-[#465647] group-hover:bg-[#E5A93C]'
                    }`}
                  />
                </button>
              );
            })}
          </aside>

          {/* Toast Notification */}
          <AnimatePresence>
            {toastNotice && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 18 }}
                className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-[#E5A93C]/70 bg-[#181B14] px-4 py-3 text-xs font-semibold text-[#EAE4D3] shadow-2xl"
              >
                <Trophy className="h-4 w-4 text-[#E5A93C] shrink-0" />
                <span>{toastNotice}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Global Search Modal */}
          <GlobalSearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            journalEntries={journalEntries}
            onSelectLesson={handleOpenLesson}
            onSelectQuest={launchQuestBattle}
            onOpenBestiary={() => {
              setProgressChamber('bestiary');
              scrollToSection('progress-section');
            }}
            onOpenJournal={() => {
              setProgressChamber('journal');
              scrollToSection('progress-section');
            }}
          />

          {/* Quest Trial Combat Focus Overlay (Launched from Map, Skill Tree, Missions, Bestiary, or Search) */}
          <AnimatePresence>
            {questArenaOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                role="dialog"
                aria-modal="true"
                aria-label="Quest Combat Arena"
                className="fixed inset-0 z-50 overflow-y-auto bg-[#0B0F0D]/96 backdrop-blur-md"
              >
                <div className="sticky top-0 z-20 border-b border-[#253227] bg-[#0B0F0D]/95 backdrop-blur-md">
                  <div className="mx-auto max-w-[1460px] px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setQuestArenaOpen(false)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#344336] bg-[#141C16] px-3.5 py-1.5 text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] hover:text-[#9FE870] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Return to Journey
                    </button>

                    <div className="hidden md:flex items-center gap-2 text-xs text-[#A3B1A0]">
                      <span className="font-mono text-[#E5A93C]">
                        {LANGUAGE_ADAPTERS[activeQuestObj.language].name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-display font-semibold text-[#EAE4D3]">
                        {activeQuestObj.title}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToSection('boss-arena-section')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5A93C]/50 bg-[#1B1810] px-3 py-1.5 text-xs font-semibold text-[#E5A93C] hover:border-[#E5A93C] cursor-pointer"
                    >
                      <Crown className="h-3.5 w-3.5" />
                      Go to Boss Arena
                    </button>
                  </div>
                </div>

                <div className="py-2">
                  <BattleArenaView
                    activeLanguage={activeLanguage}
                    onChangeLanguage={handleChangeLanguage}
                    questId={activeQuestId}
                    onSelectQuest={(qId) => setActiveQuestId(qId)}
                    completedQuests={profile.completedQuests}
                    playerLevel={profile.level}
                    onQuestVictory={handleQuestVictory}
                    onSaveMistakeToJournal={handleSaveMistakeToJournal}
                    onAttemptRecorded={handleAttemptRecorded}
                    arenaMode="quests"
                    onOpenSkillTree={() => scrollToSection('skill-tree-section')}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Continuous Vertically Scrolling 9-Section RPG Experience */}
          <main className="flex-1 relative z-10">
            {/* 1. HERO SECTION */}
            <section id="hero-section" className="scroll-mt-20">
              <OpeningCinematic
                onStartAdventure={() => scrollToSection('language-section')}
                onExploreKingdoms={() => scrollToSection('world-map-section')}
                onOpenLibrary={() => {
                  setActiveLibraryLessonId(null);
                  scrollToSection('library-section');
                }}
                onOpenPlayground={() => scrollToSection('playground-section')}
                onOpenSearch={() => setSearchOpen(true)}
                onReplayIntro={handleReplayIntro}
                completedQuests={profile.completedQuests}
                defeatedBossesCount={defeatedBossCount}
                unlockedSkillsCount={unlockedSkillCount}
                completedLessonsCount={profile.completedLessons.length}
                playerLevel={profile.level}
                playerXp={profile.xp}
              />
            </section>

            {/* 2. CHOOSE YOUR LANGUAGE */}
            <motion.section
              id="language-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#1E2920]/75 py-2"
            >
              <LanguagePortalView
                activeLanguage={activeLanguage}
                completedQuests={profile.completedQuests}
                languageXp={profile.languageXp}
                onSelectLanguage={handleSelectPortalLanguage}
                onOpenLibrary={(lang) => {
                  handleChangeLanguage(lang);
                  setActiveLibraryLessonId(null);
                  scrollToSection('library-section');
                }}
              />
            </motion.section>

            {/* 3. WORLD MAP */}
            <motion.section
              id="world-map-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#1E2920]/75 py-2"
            >
              <WorldMapView
                activeLanguage={activeLanguage}
                onChangeLanguage={handleChangeLanguage}
                completedQuests={profile.completedQuests}
                completedBossStages={profile.completedBossStages || []}
                onEnterKingdomQuests={(kId) => {
                  setActiveKingdomId(kId);
                  scrollToSection('kingdom-missions-section');
                }}
                onLaunchQuestBattle={launchQuestBattle}
                onLaunchBossBattle={launchBossBattle}
              />
            </motion.section>

            {/* 4. SKILL TREE */}
            <motion.section
              id="skill-tree-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.03 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#1E2920]/75"
            >
              <div className="mx-auto max-w-[1280px] px-6 xl:pr-14 py-7">
                <SkillTreeView
                  activeLanguage={activeLanguage}
                  onChangeLanguage={handleChangeLanguage}
                  profile={profile}
                  onUnlockSkill={handleUnlockSkill}
                  onOpenLesson={handleOpenLesson}
                  onLaunchQuest={launchQuestBattle}
                  onLaunchBoss={launchBossBattle}
                />
              </div>
            </motion.section>

            {/* 5. KINGDOM MISSIONS */}
            <motion.section
              id="kingdom-missions-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#1E2920]/75 py-2"
            >
              <QuestsView
                activeLanguage={activeLanguage}
                onChangeLanguage={handleChangeLanguage}
                initialKingdomId={activeKingdomId}
                completedQuests={profile.completedQuests}
                completedBossStages={profile.completedBossStages || []}
                onLaunchBattle={launchQuestBattle}
                onLaunchBossBattle={launchBossBattle}
                onOpenLibrary={(lang) => {
                  handleChangeLanguage(lang);
                  setActiveLibraryLessonId(null);
                  scrollToSection('library-section');
                }}
              />
            </motion.section>

            {/* 6. BOSS BATTLE ARENA */}
            <motion.section
              id="boss-arena-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.02 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#2A261E]/80"
            >
              <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:pr-14 py-7 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div>
                    <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#D47B3E] uppercase">
                      Boss Battle Arena · Six Multi-Stage Guardians
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
                      Confront the Kingdom Bosses
                    </h2>
                    <p className="mt-1 text-sm text-[#A3B1A0] max-w-2xl">
                      Battle all four escalating stages (Easy → Medium → Hard → Final Stage) of each Kingdom Boss across any of the five languages to drop its HP to zero and earn +2 Skill Points.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => launchQuestBattle(activeQuestId)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#344336] bg-[#131A15] px-3.5 py-2 text-xs font-semibold text-[#9FE870] hover:border-[#9FE870] transition-colors cursor-pointer"
                    >
                      <Swords className="h-3.5 w-3.5" />
                      Open Active Quest Trial
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('skill-tree-section')}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#3B3324] bg-[#171510] px-3.5 py-2 text-xs font-semibold text-[#E5A93C] hover:border-[#E5A93C] transition-colors cursor-pointer"
                    >
                      View Skill Tree
                    </button>
                  </div>
                </div>

                <BossBattleArena
                  activeLanguage={activeLanguage}
                  onChangeLanguage={handleChangeLanguage}
                  bossKingdomId={activeBossKingdomId}
                  onSelectBossKingdom={(kId) => setActiveBossKingdomId(kId)}
                  profile={profile}
                  onBossStageCleared={handleBossStageCleared}
                  onAttemptRecorded={handleAttemptRecorded}
                  onSaveMistakeToJournal={handleSaveBossMistakeToJournal}
                  onOpenSkillTree={() => scrollToSection('skill-tree-section')}
                />
              </div>
            </motion.section>

            {/* 7. SANCTUARY LIBRARY */}
            <motion.section
              id="library-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.02 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#1E2920]/75 py-2"
            >
              <LibraryView
                activeLanguage={activeLanguage}
                initialLessonId={activeLibraryLessonId}
                completedLessons={profile.completedLessons}
                bookmarkedLessons={profile.bookmarkedLessons}
                recentLessons={profile.recentLessons}
                completedPracticeIds={profile.completedPracticeIds}
                errorCategoryCounts={profile.errorCategoryCounts}
                onChangeLanguage={handleChangeLanguage}
                onOpenLesson={handleOpenLesson}
                onScrollToLibrary={() => scrollToSection('library-section')}
                onToggleBookmark={handleToggleBookmark}
                onMarkLessonComplete={handleMarkLessonComplete}
                onRecordPracticePass={handleRecordPracticePass}
                onSaveExampleToJournal={handleSaveExampleToJournal}
              />
            </motion.section>

            {/* 8. CODE PLAYGROUND */}
            <motion.section
              id="playground-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.03 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#1E2920]/75 py-2"
            >
              <PlaygroundView
                activeLanguage={activeLanguage}
                onChangeLanguage={handleChangeLanguage}
                onSaveSnippetToJournal={handleSaveExampleToJournal}
              />
            </motion.section>

            {/* 9. ACHIEVEMENTS AND PLAYER PROGRESS */}
            <motion.section
              id="progress-section"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.02 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 border-t border-[#263127]/85"
            >
              <div className="mx-auto max-w-[1280px] px-6 xl:pr-14 py-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div>
                    <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
                      Achievements &amp; Player Progress
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
                      Adventurer’s Sanctuary &amp; Hall of Legends
                    </h2>
                    <p className="mt-1 text-sm text-[#A3B1A0] max-w-2xl">
                      Track your XP level, multi-language mastery, 14-day streak, earned trophies, field journal, bug bestiary, and global rankings.
                    </p>
                  </div>

                  {/* Section-Local Archive Switcher */}
                  <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1">
                    {(
                      [
                        { id: 'overview', label: 'Progress & Achievements' },
                        { id: 'journal', label: 'Journal' },
                        { id: 'chronicles', label: 'Chronicles' },
                        { id: 'bestiary', label: 'Bestiary' },
                        { id: 'leaderboard', label: 'Leaderboard' },
                      ] as { id: ProgressChamber; label: string }[]
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setProgressChamber(tab.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          progressChamber === tab.id
                            ? 'bg-[#212E24] text-[#9FE870]'
                            : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {progressChamber === 'overview' && (
                  <div className="space-y-7">
                    <AdventurerBaseView
                      profile={profile}
                      activeLanguage={activeLanguage}
                      onSelectLanguage={handleChangeLanguage}
                      isSignedIn={Boolean(authUserUid)}
                      onSignIn={handleSignIn}
                      onSignOut={handleSignOut}
                      onLaunchBattle={launchQuestBattle}
                      onLaunchBoss={launchBossBattle}
                      onUnlockSkill={handleUnlockSkill}
                      onOpenMap={() => scrollToSection('world-map-section')}
                      onOpenPortals={() => scrollToSection('language-section')}
                      onOpenLibrary={() => {
                        setActiveLibraryLessonId(null);
                        scrollToSection('library-section');
                      }}
                      onOpenLesson={handleOpenLesson}
                      onOpenSearch={() => setSearchOpen(true)}
                      onSwitchSubView={(t) => {
                        if (t === 'skilltree') {
                          scrollToSection('skill-tree-section');
                        } else if (t === 'journal') {
                          setProgressChamber('journal');
                        } else if (t === 'chronicles') {
                          setProgressChamber('chronicles');
                        } else if (t === 'leaderboard') {
                          setProgressChamber('leaderboard');
                        } else {
                          setProgressChamber('overview');
                        }
                      }}
                      showEmbeddedModules={false}
                      showExploreJumpBar={false}
                    />

                    <div className="pt-8 border-t border-[#222D24]">
                      <HallOfLegendsView profile={profile} />
                    </div>
                  </div>
                )}

                {progressChamber === 'journal' && (
                  <AdventurerJournalView
                    entries={journalEntries}
                    onDeleteEntry={handleDeleteJournalEntry}
                  />
                )}

                {progressChamber === 'chronicles' && (
                  <AdventureChroniclesView profile={profile} />
                )}

                {progressChamber === 'bestiary' && (
                  <BestiaryView
                    activeLanguage={activeLanguage}
                    defeatedMonsters={profile.defeatedMonsters}
                    onChallengeQuest={launchQuestBattle}
                  />
                )}

                {progressChamber === 'leaderboard' && (
                  <LeaderboardView profile={profile} liveEntries={liveLeaderboard} />
                )}
              </div>
            </motion.section>
          </main>

          {/* Clean Quiet Footer with Contextual Section Scroll Links */}
          <footer className="relative z-10 border-t border-[#1E2820] bg-[#090D0B]/92 backdrop-blur-sm">
            <div className="mx-auto max-w-[1440px] px-6 py-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#889687]">
              <div>
                Debug Quest — Five Languages · Six Kingdoms of the Codeverse
              </div>
              <div className="flex flex-wrap items-center justify-center gap-5">
                {JOURNEY_CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => scrollToSection(ch.id)}
                    className="hover:text-[#EAE4D3] transition-colors cursor-pointer"
                  >
                    {ch.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleReplayIntro}
                  className="text-[#E5A93C] hover:text-[#9FE870] transition-colors cursor-pointer"
                >
                  Replay Intro
                </button>
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
