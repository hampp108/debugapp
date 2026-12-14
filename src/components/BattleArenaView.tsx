import React, { useEffect, useMemo, useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Send,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BookMarked,
  ArrowRight,
  Volume2,
  VolumeX,
  ShieldAlert,
  Eye,
  Maximize2,
  Minimize2,
  Sparkles,
  Crown,
  Swords,
} from 'lucide-react';
import { KINGDOMS, KingdomId, MONSTERS } from '../data/gameWorld';
import { ALL_QUESTS, MultiLangQuest } from '../data/multiLangQuests';
import { BossStage, KingdomBoss } from '../data/bossBattles';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { ExecutionResult, LanguageId } from '../engine/types';
import { executeJavaProgram } from '../engine/javaRunner';
import { executeJavaScriptClientFallback } from '../engine/jsRunner';
import { validateHtmlProgram } from '../engine/htmlValidator';
import { validateCssProgram } from '../engine/cssValidator';
import { PlayerProfileDoc } from '../firebase';
import { MonsterArtwork } from './FantasyArt';
import { LanguageEmblem } from './LanguageEmblems';
import { BossBattleArena } from './BossBattleArena';

export type ArenaMode = 'quests' | 'bosses';

interface BattleArenaViewProps {
  activeLanguage: LanguageId;
  onChangeLanguage: (lang: LanguageId) => void;
  questId: string;
  onSelectQuest: (questId: string) => void;
  completedQuests: string[];
  playerLevel?: number;
  onQuestVictory: (
    quest: MultiLangQuest,
    submittedCode: string,
    result: ExecutionResult,
  ) => Promise<void> | void;
  onSaveMistakeToJournal: (
    quest: MultiLangQuest,
    submittedCode: string,
    result: ExecutionResult,
    personalNote: string,
  ) => Promise<void> | void;
  onAttemptRecorded: (language: LanguageId, passed: boolean, errorCategory?: string) => void;
  arenaMode?: ArenaMode;
  onChangeArenaMode?: (mode: ArenaMode) => void;
  activeBossKingdomId?: KingdomId;
  onSelectBossKingdom?: (kId: KingdomId) => void;
  profile?: PlayerProfileDoc;
  onBossStageCleared?: (
    boss: KingdomBoss,
    stage: BossStage,
    submittedCode: string,
    result: ExecutionResult,
  ) => Promise<void> | void;
  onSaveBossMistakeToJournal?: (
    boss: KingdomBoss,
    stage: BossStage,
    submittedCode: string,
    result: ExecutionResult,
    personalNote: string,
  ) => Promise<void> | void;
  onOpenSkillTree?: () => void;
}

type MobilePane = 'briefing' | 'editor' | 'results';

function playFeedbackTone(type: 'victory' | 'error', muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === 'victory') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.08, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.36);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch {
    // Ignore audio context blocks
  }
}

export const BattleArenaView: React.FC<BattleArenaViewProps> = ({
  activeLanguage,
  onChangeLanguage,
  questId,
  onSelectQuest,
  completedQuests,
  playerLevel = 1,
  onQuestVictory,
  onSaveMistakeToJournal,
  onAttemptRecorded,
  arenaMode = 'quests',
  onChangeArenaMode,
  activeBossKingdomId = 'syntax-forest',
  onSelectBossKingdom,
  profile,
  onBossStageCleared,
  onSaveBossMistakeToJournal,
  onOpenSkillTree,
}) => {
  const quest =
    ALL_QUESTS.find((q) => q.id === questId) ||
    ALL_QUESTS.find((q) => q.language === activeLanguage) ||
    ALL_QUESTS[0];

  const langConfig = LANGUAGE_ADAPTERS[quest.language];
  const kingdom = KINGDOMS.find((k) => k.id === quest.kingdomId) || KINGDOMS[0];
  const monster = MONSTERS.find((m) => m.id === quest.monsterId) || MONSTERS[0];

  const [draftsByQuest, setDraftsByQuest] = useState<Record<string, string>>({});
  const [hintIndex, setHintIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [victoryBanner, setVictoryBanner] = useState(false);
  const [readyToSubmitBanner, setReadyToSubmitBanner] = useState(false);
  const [personalNote, setPersonalNote] = useState('');
  const [journalSavedNotice, setJournalSavedNotice] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [fullscreenEditor, setFullscreenEditor] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>('editor');
  const [monsterHitFlash, setMonsterHitFlash] = useState(false);

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  const code = draftsByQuest[quest.id] ?? quest.starterCode;

  const updateCurrentCode = (nextVal: string) => {
    setDraftsByQuest((prev) => ({
      ...prev,
      [quest.id]: nextVal,
    }));
  };

  useEffect(() => {
    setHintIndex(0);
    setResult(null);
    setVictoryBanner(false);
    setReadyToSubmitBanner(false);
    setPersonalNote('');
    setJournalSavedNotice(null);
    setMonsterHitFlash(false);
  }, [quest.id]);

  // Sync error line markers inside Monaco Editor
  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    if (!ed || !monaco) return;
    const model = ed.getModel();
    if (!model) return;

    if (result && !result.passed && result.line && result.line >= 1) {
      const safeLine = Math.min(result.line, model.getLineCount());
      monaco.editor.setModelMarkers(model, 'debug-quest', [
        {
          startLineNumber: safeLine,
          endLineNumber: safeLine,
          startColumn: 1,
          endColumn: model.getLineMaxColumn(safeLine),
          message: `${result.errorTitle}: ${result.errorMessage}`,
          severity: monaco.MarkerSeverity.Error,
        },
      ]);
    } else {
      monaco.editor.setModelMarkers(model, 'debug-quest', []);
    }
  }, [result, quest.id]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  const langQuests = ALL_QUESTS.filter((q) => q.language === quest.language);
  const currentIdx = langQuests.findIndex((q) => q.id === quest.id);
  const nextQuest = langQuests[(currentIdx + 1) % langQuests.length] || ALL_QUESTS[0];
  const isCompletedBefore = completedQuests.includes(quest.id);
  const monsterDefeatedNow = victoryBanner || isCompletedBefore;

  // Compute monster HP dynamically from test results
  const monsterHp = useMemo(() => {
    if (monsterDefeatedNow) return 0;
    if (!result || result.testResults.length === 0) return 100;
    const passedCount = result.testResults.filter((t) => t.passed).length;
    const pctDone = passedCount / result.testResults.length;
    return Math.max(15, Math.round(100 * (1 - pctDone * 0.7)));
  }, [monsterDefeatedNow, result]);

  const isPreviewLanguage = quest.language === 'html' || quest.language === 'css';

  const livePreviewHtml = useMemo(() => {
    if (quest.language === 'html') {
      return validateHtmlProgram(code, []).previewHtml || '';
    }
    if (quest.language === 'css') {
      return validateCssProgram(code, quest.starterHtmlTemplate || '', []).previewHtml || '';
    }
    return '';
  }, [quest.language, quest.starterHtmlTemplate, code]);

  const handleSwitchLanguageInArena = (targetLang: LanguageId) => {
    onChangeLanguage(targetLang);
    if (quest.language !== targetLang) {
      const nextForLang =
        ALL_QUESTS.find(
          (q) => q.language === targetLang && !completedQuests.includes(q.id),
        ) || ALL_QUESTS.find((q) => q.language === targetLang);
      if (nextForLang) {
        onSelectQuest(nextForLang.id);
      }
    }
  };

  const runClientFallback = (
    targetQuest: MultiLangQuest,
    source: string,
  ): ExecutionResult => {
    if (targetQuest.language === 'java') {
      return executeJavaProgram(source, targetQuest.testCases);
    }
    if (targetQuest.language === 'javascript') {
      return executeJavaScriptClientFallback(source, targetQuest.testCases);
    }
    if (targetQuest.language === 'html') {
      return validateHtmlProgram(source, targetQuest.testCases);
    }
    if (targetQuest.language === 'css') {
      return validateCssProgram(
        source,
        targetQuest.starterHtmlTemplate || '',
        targetQuest.testCases,
      );
    }
    return {
      language: 'python',
      passed: false,
      errorCategory: 'runtime',
      errorTitle: 'Python Runtime Unavailable',
      errorMessage:
        'Could not reach the Python execution service. Please retry in a moment.',
      stdout: '',
      testResults: [],
      executionTimeMs: 0,
      stepsExecuted: 0,
    };
  };

  const executeCode = async (mode: 'run' | 'submit') => {
    setRunning(true);
    setJournalSavedNotice(null);
    setMobilePane('results');
    let execResult: ExecutionResult;

    try {
      const resp = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: quest.language,
          code,
          testCases: quest.testCases,
          starterHtmlTemplate: quest.starterHtmlTemplate,
        }),
      });
      if (resp.ok) {
        execResult = (await resp.json()) as ExecutionResult;
      } else {
        execResult = runClientFallback(quest, code);
      }
    } catch {
      execResult = runClientFallback(quest, code);
    }

    setResult(execResult);
    setRunning(false);

    if (mode === 'submit') {
      onAttemptRecorded(
        quest.language,
        execResult.passed,
        execResult.passed ? undefined : execResult.errorCategory,
      );
      if (execResult.passed) {
        setReadyToSubmitBanner(false);
        setVictoryBanner(true);
        playFeedbackTone('victory', muted);
        await onQuestVictory(quest, code, execResult);
      } else {
        setVictoryBanner(false);
        setReadyToSubmitBanner(false);
        setMonsterHitFlash(true);
        setTimeout(() => setMonsterHitFlash(false), 750);
        playFeedbackTone('error', muted);
      }
    } else {
      if (execResult.passed) {
        setReadyToSubmitBanner(true);
        playFeedbackTone('victory', muted);
      } else {
        setReadyToSubmitBanner(false);
        setMonsterHitFlash(true);
        setTimeout(() => setMonsterHitFlash(false), 750);
        playFeedbackTone('error', muted);
      }
    }
  };

  const handleSaveMistake = async () => {
    if (!result || result.passed) return;
    await onSaveMistakeToJournal(quest, code, result, personalNote.trim());
    setPersonalNote('');
    setJournalSavedNotice('Encounter recorded in your Adventurer’s Journal.');
  };

  const editorFilename =
    quest.language === 'java'
      ? quest.starterCode.includes('class Main')
        ? 'Main.java'
        : 'Solution.java'
      : langConfig.fileName;

  const monsterReactState: 'idle' | 'hit' | 'defeated' = monsterDefeatedNow
    ? 'defeated'
    : monsterHitFlash
    ? 'hit'
    : 'idle';

  const enemyLevel =
    quest.difficulty === 'Master'
      ? 9
      : quest.difficulty === 'Adept'
      ? 6
      : quest.difficulty === 'Apprentice'
      ? 4
      : 2;

  return (
    <div className="relative z-10 mx-auto max-w-[1460px] px-4 sm:px-6 py-6">
      {/* Arena Mode Switcher: Quest Trials vs Kingdom Boss Battles */}
      {onChangeArenaMode && profile && onBossStageCleared && onSelectBossKingdom && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2A362C] bg-[#101612] px-4 py-2.5">
          <div className="flex items-center gap-1 rounded-lg border border-[#2C382E] bg-[#0B0F0D] p-1">
            <button
              type="button"
              onClick={() => onChangeArenaMode('quests')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                arenaMode === 'quests'
                  ? 'bg-[#212E24] text-[#9FE870]'
                  : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Quest Trials
            </button>
            <button
              type="button"
              onClick={() => onChangeArenaMode('bosses')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                arenaMode === 'bosses'
                  ? 'bg-[#2B2014] text-[#E5A93C]'
                  : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              Kingdom Boss Battles (6 Multi-Stage)
            </button>
          </div>
          <span className="text-xs text-[#9BA899]">
            {arenaMode === 'bosses'
              ? 'Defeat all 4 progressive stages of a Kingdom Boss to restore the realm & claim +2 SP.'
              : 'Solve single-encounter quests or switch to Kingdom Boss Battles for multi-stage gauntlets.'}
          </span>
        </div>
      )}

      {arenaMode === 'bosses' && profile && onBossStageCleared && onSelectBossKingdom ? (
        <BossBattleArena
          activeLanguage={activeLanguage}
          onChangeLanguage={onChangeLanguage}
          bossKingdomId={activeBossKingdomId}
          onSelectBossKingdom={onSelectBossKingdom}
          profile={profile}
          onBossStageCleared={onBossStageCleared}
          onAttemptRecorded={onAttemptRecorded}
          onSaveMistakeToJournal={onSaveBossMistakeToJournal}
          onOpenSkillTree={onOpenSkillTree}
        />
      ) : (
        <>
      {/* Arena Header & Controls */}
      <div
        className={`rounded-xl border px-5 py-3.5 mb-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-colors duration-500 ${
          monsterDefeatedNow
            ? 'border-[#9FE870]/45 bg-[#121F16]'
            : 'border-[#2D382E] bg-[#121814]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <LanguageEmblem language={quest.language} className="h-8 w-8 shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5A93C]">
              <span className="font-semibold">{langConfig.name}</span>
              <span aria-hidden="true">·</span>
              <span>{kingdom.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#9FE870] tabular-nums">{quest.xpReward} XP</span>
              {quest.isBoss && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D47B3E] font-semibold">Boss Battle</span>
                </>
              )}
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#EAE4D3] truncate">
              {quest.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 5-Language Mode Switcher */}
          <div
            role="group"
            aria-label="Select programming language"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C382E] bg-[#0E1410] p-1"
          >
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => handleSwitchLanguageInArena(l.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  quest.language === l.id
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          <select
            aria-label="Switch quest battle"
            value={quest.id}
            onChange={(e) => onSelectQuest(e.target.value)}
            className="rounded-lg border border-[#2E3A30] bg-[#0E1410] px-3 py-1.5 text-xs text-[#EAE4D3] focus:outline-none focus:border-[#9FE870]"
          >
            {langQuests.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title} ({completedQuests.includes(q.id) ? 'Restored' : q.difficulty})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute battle sound' : 'Mute battle sound'}
            className="rounded-lg border border-[#2E3A30] bg-[#161E18] p-2 text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              updateCurrentCode(quest.starterCode);
              setResult(null);
              setVictoryBanner(false);
              setReadyToSubmitBanner(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3A30] bg-[#161E18] px-3 py-1.5 text-xs font-medium text-[#EAE4D3] hover:border-[#E5A93C] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={() => void executeCode('run')}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#9FE870]/55 bg-[#162319] px-3.5 py-1.5 text-xs font-semibold text-[#9FE870] hover:bg-[#1E3122] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? 'Scanning...' : 'Run Code'}
          </button>

          <button
            type="button"
            onClick={() => void executeCode('submit')}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9FE870] px-4 py-1.5 text-xs font-bold text-[#0B0F0D] hover:bg-[#b3f18a] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            {running ? 'Verifying...' : 'Submit Solution'}
          </button>
        </div>
      </div>

      {/* Victory Celebration Banner */}
      <AnimatePresence>
        {victoryBanner && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            className="mb-5 rounded-xl border border-[#9FE870]/65 bg-gradient-to-r from-[#162B1C] via-[#1C3522] to-[#142318] p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_0_32px_rgba(159,232,112,0.18)]"
          >
            <div className="flex items-start gap-3">
              <Sparkles className="h-6 w-6 text-[#9FE870] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#EAE4D3]">
                  {monster.name} Defeated — {langConfig.name} Sector Restored!
                </h2>
                <p className="text-sm text-[#B7C7B5] mt-0.5">
                  All {langConfig.name} checks passed. Earned +{quest.xpReward} XP (Hero Level {playerLevel}) and archived your victory in the Journal.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectQuest(nextQuest.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-bold text-[#0B0F0D] hover:bg-[#f2b94e] cursor-pointer whitespace-nowrap shrink-0"
            >
              Next {langConfig.name} Mission: {nextQuest.title}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dry-run Pass Prompt to Submit */}
      <AnimatePresence>
        {!victoryBanner && readyToSubmitBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-5 rounded-xl border border-[#E5A93C]/55 bg-[#1C1A12] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-xs text-[#EAE4D3]">
              <CheckCircle2 className="h-4 w-4 text-[#9FE870] shrink-0" />
              <span>
                Dry run passed every test case! Submit your solution to defeat <strong>{monster.name}</strong> and claim <strong>+{quest.xpReward} XP</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void executeCode('submit')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#9FE870] px-4 py-1.5 text-xs font-bold text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Submit &amp; Claim XP
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Zone Switcher */}
      <div className="lg:hidden flex items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1 mb-4">
        {(
          [
            { id: 'briefing', label: 'Enemy & Mission' },
            { id: 'editor', label: 'Code Workshop' },
            { id: 'results', label: 'Results & Preview' },
          ] as { id: MobilePane; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobilePane(tab.id)}
            className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mobilePane === tab.id
                ? 'bg-[#212E24] text-[#9FE870]'
                : 'text-[#A3B1A0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Three-Zone Boss Battle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Zone 1 (Left): Animated Enemy Monster, HP Bar, Story, Problem & Hints */}
        <div
          className={`${
            mobilePane === 'briefing' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-3 rounded-xl border border-[#2C382E] bg-[#121814] overflow-hidden flex-col`}
        >
          <div className="relative">
            <MonsterArtwork
              monsterId={monster.id}
              isBoss={Boolean(quest.isBoss)}
              reactState={monsterReactState}
              className="h-52 w-full"
            />
            <div className="px-4 py-3 border-b border-[#242F26] bg-[#101511]">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-display font-bold text-[#EAE4D3]">{monster.name}</span>
                <span className="font-mono text-[11px] text-[#E5A93C] tabular-nums">
                  Lvl {enemyLevel} · {quest.difficulty}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] mb-1.5 tabular-nums">
                <span className="text-[#A3B1A0]">{monster.errorCategory}</span>
                <span className={monsterDefeatedNow ? 'text-[#9FE870] font-semibold' : 'text-[#D47B3E]'}>
                  HP: {monsterHp} / 100
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#1C241E] overflow-hidden">
                <motion.div
                  animate={{ width: `${monsterHp}%` }}
                  transition={{ duration: 0.45 }}
                  className={`h-full ${
                    monsterDefeatedNow
                      ? 'bg-[#9FE870]'
                      : monsterHp < 50
                      ? 'bg-[#E5A93C]'
                      : 'bg-[#D47B3E]'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="p-4 space-y-4 flex-1 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-[#E5A93C] mb-1">
                  Topic · {quest.topic}
                </div>
                <p className="text-xs text-[#B5C0B2] leading-relaxed">{quest.storyIntro}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#9FE870] mb-1">Problem Objective</div>
                <p className="text-xs text-[#EAE4D3] leading-relaxed">{quest.objective}</p>
              </div>
              <div className="pt-2 border-t border-[#202921]">
                <div className="text-[11px] font-semibold text-[#A3B1A0] mb-1.5">
                  Expected Verification Checks ({quest.testCases.length})
                </div>
                <div className="space-y-1">
                  {quest.testCases.map((tc) => (
                    <div
                      key={tc.id}
                      className="font-mono text-[11px] text-[#B5C0B2] rounded bg-[#0D120F] px-2.5 py-1.5 border border-[#1E2720]"
                    >
                      {tc.label} · {tc.inputDescription}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 2-Tier Progressive Hints */}
            <div className="pt-3 border-t border-[#222C24]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#E5A93C]">Progressive Hints</span>
                {hintIndex < quest.hints.length && (
                  <button
                    type="button"
                    onClick={() => setHintIndex((i) => Math.min(quest.hints.length, i + 1))}
                    className="inline-flex items-center gap-1 text-xs text-[#E5A93C] hover:underline cursor-pointer"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {hintIndex === 0 ? 'Tier 1: Concept Clue' : 'Tier 2: Specific Fix'} ({hintIndex}/{quest.hints.length})
                  </button>
                )}
              </div>
              {hintIndex === 0 ? (
                <p className="text-xs text-[#7D8B7B]">
                  Stuck on a {langConfig.name} bug? Unlock Tier 1 conceptual guidance or Tier 2 line clues without penalty.
                </p>
              ) : (
                <ul className="space-y-2 text-xs text-[#EAE4D3]">
                  {quest.hints.slice(0, hintIndex).map((h, i) => (
                    <li key={i} className="rounded bg-[#1A1811] border border-[#342D1E] px-2.5 py-1.5">
                      <span className="text-[#E5A93C] font-semibold mr-1.5">
                        Tier {i + 1}:
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Zone 2 (Center): Multi-Language Monaco Editor */}
        <div
          className={`${
            fullscreenEditor
              ? 'fixed inset-4 z-50 flex shadow-2xl'
              : mobilePane === 'editor'
              ? 'flex'
              : 'hidden lg:flex'
          } ${
            fullscreenEditor ? '' : 'lg:col-span-5'
          } rounded-xl border border-[#2C382E] bg-[#0E1310] overflow-hidden flex-col min-h-[500px]`}
        >
          <div className="flex items-center justify-between border-b border-[#222D24] bg-[#131915] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="font-mono font-semibold text-[#EAE4D3]">{editorFilename}</span>
              <span className="text-[#8E9B8C]">·</span>
              <span className="text-[#A3B1A0]">{langConfig.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {fullscreenEditor && (
                <button
                  type="button"
                  onClick={() => void executeCode('submit')}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded bg-[#9FE870] px-3 py-1 text-[11px] font-bold text-[#0B0F0D] cursor-pointer"
                >
                  <Send className="h-3 w-3" />
                  Submit
                </button>
              )}
              <button
                type="button"
                onClick={() => setFullscreenEditor((f) => !f)}
                aria-label={fullscreenEditor ? 'Exit fullscreen editor' : 'Fullscreen editor'}
                className="rounded border border-[#2D382F] bg-[#18201A] p-1.5 text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
              >
                {fullscreenEditor ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {quest.language === 'css' && quest.starterHtmlTemplate && (
            <div className="border-b border-[#202A22] bg-[#101612] px-4 py-2 text-[11px] text-[#A3B1A0]">
              <span className="font-semibold text-[#E5A93C] mr-2">Target HTML:</span>
              <code className="font-mono text-[#CBD6C8]">
                {quest.starterHtmlTemplate.replace(/\s+/g, ' ').slice(0, 150)}
                {quest.starterHtmlTemplate.length > 150 ? '…' : ''}
              </code>
            </div>
          )}

          <div className="flex-1 min-h-[450px]">
            <Editor
              height={fullscreenEditor ? 'calc(100vh - 7rem)' : '500px'}
              language={langConfig.monacoLanguage}
              theme="vs-dark"
              value={code}
              onMount={handleEditorMount}
              onChange={(val) => updateCurrentCode(val ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: 'JetBrains Mono, monospace',
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: quest.language === 'python' ? 4 : 2,
                padding: { top: 14, bottom: 14 },
              }}
            />
          </div>
        </div>

        {/* Zone 3 (Right): Scanning FX, Live Browser Preview, Diagnostics & Animated Test Cases */}
        <div
          className={`${
            mobilePane === 'results' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-4 relative rounded-xl border border-[#2C382E] bg-[#121814] p-4 flex-col justify-between min-h-[500px] overflow-hidden`}
        >
          {/* Scanning Bar Overlay during Execution */}
          {running && (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-[#9FE870]/25 via-[#9FE870]/10 to-transparent animate-scan-sweep" />
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#222D24] pb-2.5">
              <h3 className="font-sans text-sm font-semibold tracking-normal text-[#EAE4D3]">
                {isPreviewLanguage ? 'Live Browser Preview & Checks' : 'Combat Diagnostics & Test Cases'}
              </h3>
              {result && (
                <span className="font-mono text-[11px] text-[#A3B1A0] tabular-nums">
                  {result.executionTimeMs}ms · {result.stepsExecuted} ops
                </span>
              )}
            </div>

            {isPreviewLanguage && (
              <div className="rounded-lg border border-[#29362B] bg-[#0D130F] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#222C24] text-[11px] text-[#A3B1A0]">
                  <span className="inline-flex items-center gap-1.5 text-[#9FE870] font-medium">
                    <Eye className="h-3.5 w-3.5" /> Sandboxed Live Preview
                  </span>
                  <span className="font-mono">{quest.language.toUpperCase()}</span>
                </div>
                <iframe
                  title="Live HTML and CSS preview"
                  sandbox=""
                  srcDoc={result?.previewHtml || livePreviewHtml}
                  className="w-full h-44 bg-[#101612] border-0"
                />
              </div>
            )}

            {!result ? (
              <div className="rounded-lg border border-[#242F26] bg-[#0D120F] p-4 text-xs text-[#A3B1A0] space-y-2">
                <p className="font-medium text-[#EAE4D3]">
                  Ready for {langConfig.name} verification
                </p>
                <p>
                  Use <strong className="text-[#9FE870]">Run Code</strong> to preview diagnostics and line highlights, or <strong className="text-[#9FE870]">Submit Solution</strong> to strike {monster.name}.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Error / Pass Classification Banner */}
                <div
                  className={`rounded-lg border p-3.5 text-xs ${
                    result.passed
                      ? 'border-[#9FE870]/50 bg-[#162419] text-[#9FE870]'
                      : result.errorCategory === 'logical' ||
                        result.errorCategory === 'markup' ||
                        result.errorCategory === 'style'
                      ? 'border-[#E5A93C]/50 bg-[#231D12] text-[#E5A93C]'
                      : 'border-[#D47B3E]/60 bg-[#261611] text-[#D47B3E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      {result.passed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : result.errorCategory === 'logical' ||
                        result.errorCategory === 'markup' ||
                        result.errorCategory === 'style' ? (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                      )}
                      <span>{result.errorTitle}</span>
                    </span>
                    {result.line && (
                      <span className="font-mono text-[11px] text-[#EAE4D3]/85">
                        Line {result.line}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[#EAE4D3]/90 leading-relaxed">
                    {result.errorMessage}
                  </p>
                  {result.specificHint && !result.passed && (
                    <p className="mt-1.5 text-[#E5A93C] text-[11px]">
                      Suggested Correction: {result.specificHint}
                    </p>
                  )}
                </div>

                {/* Output Terminal */}
                {result.stdout && (
                  <div className="rounded-lg border border-[#253127] bg-[#0C100D] p-3">
                    <div className="text-[11px] text-[#A3B1A0] mb-1">
                      {isPreviewLanguage ? 'Validator Log' : 'Terminal Output'}
                    </div>
                    <pre className="font-mono text-xs text-[#EAE4D3] whitespace-pre-wrap">
                      {result.stdout}
                    </pre>
                  </div>
                )}

                {/* Animated Individual Test Cases */}
                {result.testResults.length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    <div className="text-xs font-semibold text-[#EAE4D3]">
                      Test Case Results
                    </div>
                    {result.testResults.map((tc, idx) => (
                      <motion.div
                        key={tc.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.06 }}
                        className={`rounded-lg border p-3 text-xs ${
                          tc.passed
                            ? 'border-[#9FE870]/35 bg-[#131F16]'
                            : 'border-[#D47B3E]/45 bg-[#201511]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-medium">
                          <span className="text-[#EAE4D3]">{tc.label}</span>
                          {tc.passed ? (
                            <span className="inline-flex items-center gap-1 text-[#9FE870]">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Pass
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#D47B3E]">
                              <XCircle className="h-3.5 w-3.5" /> Fail
                            </span>
                          )}
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[11px]">
                          <div className="rounded bg-[#0B0F0D] p-2">
                            <div className="text-[#8E9B8C] mb-0.5">Expected</div>
                            <div className="text-[#9FE870] whitespace-pre-wrap">
                              {tc.expectedOutput}
                            </div>
                          </div>
                          <div className="rounded bg-[#0B0F0D] p-2">
                            <div className="text-[#8E9B8C] mb-0.5">Actual</div>
                            <div className="text-[#EAE4D3] whitespace-pre-wrap">
                              {tc.runtimeError || tc.actualOutput || '(empty)'}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Save Mistake + Optional Personal Note to Journal */}
          {result && !result.passed && (
            <div className="mt-4 pt-3 border-t border-[#222D24] space-y-2.5">
              <div>
                <label
                  htmlFor="journal-personal-note"
                  className="block text-[11px] font-medium text-[#A3B1A0] mb-1"
                >
                  Personal Study Note (optional)
                </label>
                <input
                  id="journal-personal-note"
                  type="text"
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  placeholder="What triggered this bug or how will you fix it?"
                  className="w-full rounded-lg border border-[#2B372D] bg-[#0D120F] px-3 py-1.5 text-xs text-[#EAE4D3] placeholder:text-[#667365] focus:outline-none focus:border-[#E5A93C]"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveMistake}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5A93C]/50 bg-[#1B1810] px-4 py-2 text-xs font-semibold text-[#E5A93C] hover:bg-[#241F14] transition-colors cursor-pointer"
              >
                <BookMarked className="h-3.5 w-3.5" />
                Save Mistake to Adventurer’s Journal
              </button>
              {journalSavedNotice && (
                <p className="text-center text-xs text-[#9FE870]">{journalSavedNotice}</p>
              )}
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
};
