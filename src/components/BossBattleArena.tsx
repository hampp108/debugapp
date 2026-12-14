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
  ArrowRight,
  Volume2,
  VolumeX,
  ShieldAlert,
  Eye,
  Maximize2,
  Minimize2,
  Sparkles,
  Crown,
  BookMarked,
  Zap,
  Trophy,
  GitBranch,
  Flame,
  Swords,
} from 'lucide-react';
import { ACHIEVEMENTS, KINGDOMS, KingdomId } from '../data/gameWorld';
import {
  BossStage,
  KINGDOM_BOSSES,
  KingdomBoss,
  getBossByKingdom,
  getBossLanguageProgress,
} from '../data/bossBattles';
import { SKILL_TREE_NODES, evaluateSkillNodeState } from '../data/skillTreeData';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { ExecutionResult, LanguageId } from '../engine/types';
import { executeJavaProgram } from '../engine/javaRunner';
import { executeJavaScriptClientFallback } from '../engine/jsRunner';
import { validateHtmlProgram } from '../engine/htmlValidator';
import { validateCssProgram } from '../engine/cssValidator';
import { PlayerProfileDoc } from '../firebase';
import { BossArtwork, BossReactState } from './BossArtwork';
import { LanguageEmblem } from './LanguageEmblems';
import { HorizontalScrollRail } from './HorizontalScrollRail';

interface BossBattleArenaProps {
  activeLanguage: LanguageId;
  onChangeLanguage: (lang: LanguageId) => void;
  bossKingdomId: KingdomId;
  onSelectBossKingdom: (kId: KingdomId) => void;
  profile: PlayerProfileDoc;
  onBossStageCleared: (
    boss: KingdomBoss,
    stage: BossStage,
    submittedCode: string,
    result: ExecutionResult,
  ) => Promise<void> | void;
  onAttemptRecorded: (language: LanguageId, passed: boolean, errorCategory?: string) => void;
  onSaveMistakeToJournal?: (
    boss: KingdomBoss,
    stage: BossStage,
    submittedCode: string,
    result: ExecutionResult,
    personalNote: string,
  ) => Promise<void> | void;
  onOpenSkillTree?: () => void;
}

type MobileBossPane = 'boss' | 'editor' | 'status';

interface MistakeRecord {
  stageNumber: number;
  stageTitle: string;
  errorTitle: string;
  errorCategory: string;
  time: string;
}

function playBossAudio(type: 'hit' | 'victory' | 'attack', muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.08, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.44);
      });
    } else if (type === 'hit') {
      [392, 523.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.07, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.26);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.22);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch {
    // Ignore blocked audio contexts
  }
}

export const BossBattleArena: React.FC<BossBattleArenaProps> = ({
  activeLanguage,
  onChangeLanguage,
  bossKingdomId,
  onSelectBossKingdom,
  profile,
  onBossStageCleared,
  onAttemptRecorded,
  onSaveMistakeToJournal,
  onOpenSkillTree,
}) => {
  const boss = useMemo(() => getBossByKingdom(bossKingdomId), [bossKingdomId]);
  const kingdom = useMemo(
    () => KINGDOMS.find((k) => k.id === boss.kingdomId) || KINGDOMS[0],
    [boss.kingdomId],
  );
  const langConfig = LANGUAGE_ADAPTERS[activeLanguage];

  const completedBossStages = profile.completedBossStages || [];
  const bossProgress = useMemo(
    () => getBossLanguageProgress(boss.id, activeLanguage, completedBossStages),
    [boss.id, activeLanguage, completedBossStages],
  );

  const [selectedStageId, setSelectedStageId] = useState<string>(
    bossProgress.nextStage?.id || '',
  );
  const [draftsByStage, setDraftsByStage] = useState<Record<string, string>>({});
  const [hintTier, setHintTier] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [reactState, setReactState] = useState<BossReactState>('idle');
  const [stageClearBanner, setStageClearBanner] = useState<string | null>(null);
  const [dryRunReadyBanner, setDryRunReadyBanner] = useState(false);
  const [victoryModalOpen, setVictoryModalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreenEditor, setFullscreenEditor] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobileBossPane>('editor');
  const [mistakeLogByBoss, setMistakeLogByBoss] = useState<Record<string, MistakeRecord[]>>({});
  const [retryCountByBoss, setRetryCountByBoss] = useState<Record<string, number>>({});
  const [personalNote, setPersonalNote] = useState('');
  const [journalSavedNotice, setJournalSavedNotice] = useState<string | null>(null);

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  // Keep selected stage valid when switching boss or language
  const stage: BossStage = useMemo(() => {
    const found = bossProgress.stages.find((s) => s.id === selectedStageId);
    return found || bossProgress.nextStage || bossProgress.stages[0];
  }, [bossProgress, selectedStageId]);

  useEffect(() => {
    setSelectedStageId(bossProgress.nextStage?.id || bossProgress.stages[0]?.id || '');
    setVictoryModalOpen(false);
    setStageClearBanner(null);
  }, [boss.id, activeLanguage]);

  useEffect(() => {
    setHintTier(0);
    setResult(null);
    setDryRunReadyBanner(false);
    setStageClearBanner(null);
    setJournalSavedNotice(null);
    setPersonalNote('');
    setReactState(bossProgress.defeated ? 'defeated' : 'idle');
  }, [stage?.id]);

  // Sync error markers into Monaco Editor
  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    if (!ed || !monaco) return;
    const model = ed.getModel();
    if (!model) return;

    if (result && !result.passed && result.line && result.line >= 1) {
      const safeLine = Math.min(result.line, model.getLineCount());
      monaco.editor.setModelMarkers(model, 'boss-battle', [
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
      monaco.editor.setModelMarkers(model, 'boss-battle', []);
    }
  }, [result, stage?.id]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  const code = stage ? (draftsByStage[stage.id] ?? stage.starterCode) : '';

  const livePreviewHtml = useMemo(() => {
    if (!stage) return '';
    if (stage.language === 'html') {
      return validateHtmlProgram(code, []).previewHtml || '';
    }
    if (stage.language === 'css') {
      return validateCssProgram(code, stage.starterHtmlTemplate || '', []).previewHtml || '';
    }
    return '';
  }, [stage?.language, stage?.starterHtmlTemplate, code]);

  const newlyAvailableSkills = useMemo(() => {
    return SKILL_TREE_NODES.filter(
      (n) => n.language === activeLanguage && evaluateSkillNodeState(n, profile).canUnlockNow,
    );
  }, [activeLanguage, profile]);

  if (!stage) return null;

  const updateStageCode = (val: string) => {
    setDraftsByStage((prev) => ({ ...prev, [stage.id]: val }));
  };

  const bossKey = `${boss.id}:${activeLanguage}`;
  const currentMistakes = mistakeLogByBoss[bossKey] || [];
  const currentRetries = retryCountByBoss[bossKey] || 0;

  const isStageCleared = completedBossStages.includes(stage.id);
  const isPreviewLanguage = activeLanguage === 'html' || activeLanguage === 'css';

  const runClientFallback = (targetStage: BossStage, source: string): ExecutionResult => {
    if (targetStage.language === 'java') {
      return executeJavaProgram(source, targetStage.testCases);
    }
    if (targetStage.language === 'javascript') {
      return executeJavaScriptClientFallback(source, targetStage.testCases);
    }
    if (targetStage.language === 'html') {
      return validateHtmlProgram(source, targetStage.testCases);
    }
    if (targetStage.language === 'css') {
      return validateCssProgram(
        source,
        targetStage.starterHtmlTemplate || '',
        targetStage.testCases,
      );
    }
    return {
      language: 'python',
      passed: false,
      errorCategory: 'runtime',
      errorTitle: 'Python Service Unavailable',
      errorMessage: 'Unable to reach Python runner. Please retry in a moment.',
      stdout: '',
      testResults: [],
      executionTimeMs: 0,
      stepsExecuted: 0,
    };
  };

  const executeStage = async (mode: 'run' | 'submit') => {
    setRunning(true);
    setJournalSavedNotice(null);
    setMobilePane('status');
    let execResult: ExecutionResult;

    try {
      const resp = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: stage.language,
          code,
          testCases: stage.testCases,
          starterHtmlTemplate: stage.starterHtmlTemplate,
        }),
      });
      if (resp.ok) {
        execResult = (await resp.json()) as ExecutionResult;
      } else {
        execResult = runClientFallback(stage, code);
      }
    } catch {
      execResult = runClientFallback(stage, code);
    }

    setResult(execResult);
    setRunning(false);

    if (!execResult.passed) {
      setDryRunReadyBanner(false);
      setStageClearBanner(null);
      setReactState('attack');
      playBossAudio('attack', muted);
      setTimeout(() => {
        setReactState((cur) => (cur === 'attack' ? (bossProgress.defeated ? 'defeated' : 'idle') : cur));
      }, 950);

      if (mode === 'submit') {
        onAttemptRecorded(stage.language, false, execResult.errorCategory);
        setRetryCountByBoss((prev) => ({
          ...prev,
          [bossKey]: (prev[bossKey] || 0) + 1,
        }));
        setMistakeLogByBoss((prev) => ({
          ...prev,
          [bossKey]: [
            {
              stageNumber: stage.stageNumber,
              stageTitle: stage.title,
              errorTitle: execResult.errorTitle,
              errorCategory: execResult.errorCategory,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
            ...(prev[bossKey] || []),
          ].slice(0, 6),
        }));
      }
      return;
    }

    if (mode === 'run') {
      setDryRunReadyBanner(true);
      playBossAudio('hit', muted);
      return;
    }

    // Submitted and passed!
    onAttemptRecorded(stage.language, true);
    setDryRunReadyBanner(false);

    const updatedSet = new Set([...completedBossStages, stage.id]);
    const willBeDefeated = bossProgress.stages.every((s) => updatedSet.has(s.id));

    await onBossStageCleared(boss, stage, code, execResult);

    if (willBeDefeated) {
      setReactState('defeated');
      playBossAudio('victory', muted);
      setStageClearBanner(
        `FINAL STRIKE LANDED! ${boss.name} has been defeated and ${kingdom.name} is Restored!`,
      );
      setVictoryModalOpen(true);
    } else {
      setReactState('hit');
      playBossAudio('hit', muted);
      const remaining = bossProgress.stages.filter((s) => !updatedSet.has(s.id));
      const nextUnfinished = remaining[0];
      setStageClearBanner(
        `Stage ${stage.stageNumber} (${stage.difficultyLabel}) Cleared! Boss HP drops to ${
          100 - Math.round(((4 - remaining.length) / 4) * 100)
        }%.`,
      );
      setTimeout(() => {
        setReactState('idle');
        if (nextUnfinished) {
          setSelectedStageId(nextUnfinished.id);
        }
      }, 1150);
    }
  };

  const handleSaveMistake = async () => {
    if (!result || result.passed || !onSaveMistakeToJournal) return;
    await onSaveMistakeToJournal(boss, stage, code, result, personalNote.trim());
    setPersonalNote('');
    setJournalSavedNotice('Boss encounter logged to your Adventurer’s Journal.');
  };

  const editorFilename =
    stage.language === 'java'
      ? stage.starterCode.includes('class Main')
        ? 'Main.java'
        : 'Solution.java'
      : langConfig.fileName;

  const bossAchievement = ACHIEVEMENTS.find((a) => a.id === boss.achievementId);

  const currentBossIdx = KINGDOM_BOSSES.findIndex((b) => b.id === boss.id);
  const nextBoss = KINGDOM_BOSSES[(currentBossIdx + 1) % KINGDOM_BOSSES.length];

  const effectiveReactState: BossReactState =
    bossProgress.defeated && reactState === 'idle' ? 'defeated' : reactState;

  return (
    <div className="space-y-5">
      {/* 6-Kingdom Boss Challenge Horizontal Rail */}
      <HorizontalScrollRail
        ariaLabel="Kingdom Boss challenges"
        itemCount={KINGDOM_BOSSES.length}
        title={
          <div className="text-xs font-semibold text-[#EAE4D3]">
            Select Kingdom Boss Encounter ({langConfig.name})
          </div>
        }
      >
        {KINGDOM_BOSSES.map((b) => {
          const prog = getBossLanguageProgress(b.id, activeLanguage, completedBossStages);
          const isCurrent = b.id === boss.id;
          const k = KINGDOMS.find((item) => item.id === b.kingdomId);
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBossKingdom(b.kingdomId)}
              className={`w-[215px] sm:w-[235px] shrink-0 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                isCurrent
                  ? 'border-[#E5A93C] bg-[#1C1A11] shadow-[0_0_20px_rgba(229,169,60,0.16)]'
                  : prog.defeated
                  ? 'border-[#9FE870]/45 bg-[#121D15] hover:border-[#9FE870]'
                  : 'border-[#273229] bg-[#111713] hover:border-[#E5A93C]/50'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] tabular-nums">
                <span className="font-mono text-[#E5A93C]">
                  B0{b.order} · Lvl {b.level}
                </span>
                {prog.defeated ? (
                  <span className="font-semibold text-[#9FE870]">Slain</span>
                ) : (
                  <span className="font-mono text-[#D47B3E]">{prog.bossHp}% HP</span>
                )}
              </div>
              <div className="mt-1 font-display text-xs font-bold text-[#EAE4D3] truncate">
                {b.name}
              </div>
              <div className="text-[10px] text-[#95A494] truncate">
                {k?.name} · {prog.clearedCount}/4 Stages
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    prog.defeated ? 'bg-[#9FE870]' : 'bg-[#D47B3E]'
                  }`}
                  style={{ width: `${prog.defeated ? 100 : prog.bossHp}%` }}
                />
              </div>
            </button>
          );
        })}
      </HorizontalScrollRail>

      {/* Boss Arena Top Control Bar */}
      <div
        className={`rounded-xl border px-5 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-colors duration-500 ${
          bossProgress.defeated
            ? 'border-[#9FE870]/50 bg-[#121F16]'
            : 'border-[#3B2E22] bg-[#141612]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <LanguageEmblem language={activeLanguage} className="h-8 w-8 shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5A93C]">
              <span className="font-semibold">{kingdom.name} Final Encounter</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#9FE870] tabular-nums">
                +{boss.xpReward} XP &amp; +{boss.spReward} SP
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#EAE4D3]">
                Stage {stage.stageNumber}/4 ({stage.difficultyLabel})
              </span>
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#EAE4D3] truncate">
              {boss.name} — {stage.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 5-Language Boss Arena Switcher */}
          <div
            role="group"
            aria-label="Select boss battle language"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C382E] bg-[#0E1410] p-1"
          >
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onChangeLanguage(l.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeLanguage === l.id
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          {bossProgress.defeated && (
            <button
              type="button"
              onClick={() => setVictoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#9FE870]/50 bg-[#17281B] px-3 py-1.5 text-xs font-semibold text-[#9FE870] hover:bg-[#1E3323] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Crown className="h-3.5 w-3.5" />
              Victory Summary
            </button>
          )}

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute boss sound' : 'Mute boss sound'}
            className="rounded-lg border border-[#2E3A30] bg-[#161E18] p-2 text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              updateStageCode(stage.starterCode);
              setResult(null);
              setDryRunReadyBanner(false);
              setStageClearBanner(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3A30] bg-[#161E18] px-3 py-1.5 text-xs font-medium text-[#EAE4D3] hover:border-[#E5A93C] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Stage
          </button>

          <button
            type="button"
            onClick={() => void executeStage('run')}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#9FE870]/55 bg-[#162319] px-3.5 py-1.5 text-xs font-semibold text-[#9FE870] hover:bg-[#1E3122] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? 'Scanning...' : 'Run Attack'}
          </button>

          <button
            type="button"
            onClick={() => void executeStage('submit')}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-1.5 text-xs font-bold text-[#0B0F0D] hover:bg-[#f1b84c] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Swords className="h-3.5 w-3.5" />
            {running ? 'Striking...' : 'Submit Strike'}
          </button>
        </div>
      </div>

      {/* Stage Clear / Ready-to-Strike Banners */}
      <AnimatePresence>
        {stageClearBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-xl border border-[#9FE870]/60 bg-gradient-to-r from-[#162B1C] to-[#132018] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#EAE4D3]">
              <Sparkles className="h-4 w-4 text-[#9FE870] shrink-0" />
              <span>{stageClearBanner}</span>
            </div>
            {bossProgress.defeated && (
              <button
                type="button"
                onClick={() => setVictoryModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9FE870] px-3.5 py-1.5 text-xs font-bold text-[#0B0F0D] cursor-pointer"
              >
                Open Kingdom Restored Summary
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!stageClearBanner && dryRunReadyBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-[#E5A93C]/55 bg-[#1C1A12] px-5 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-xs text-[#EAE4D3]">
              <CheckCircle2 className="h-4 w-4 text-[#9FE870] shrink-0" />
              <span>
                Test attack passed every check! Click <strong>Submit Strike</strong> to damage <strong>{boss.name}</strong> and advance the encounter.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void executeStage('submit')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 py-1.5 text-xs font-bold text-[#0B0F0D] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Strike
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Pane Switcher */}
      <div className="lg:hidden flex items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1">
        {(
          [
            { id: 'boss', label: 'The Boss' },
            { id: 'editor', label: 'Code Battle' },
            { id: 'status', label: 'Battle Status' },
          ] as { id: MobileBossPane; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobilePane(tab.id)}
            className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mobilePane === tab.id ? 'bg-[#212E24] text-[#9FE870]' : 'text-[#A3B1A0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3-Zone Boss Arena Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* ZONE 1 (LEFT): THE BOSS */}
        <div
          className={`${
            mobilePane === 'boss' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-3 rounded-xl border border-[#2F352B] bg-[#121713] overflow-hidden flex-col`}
        >
          <BossArtwork
            bossId={boss.id}
            kingdomId={boss.kingdomId}
            reactState={effectiveReactState}
            restored={bossProgress.defeated}
            className="h-52 w-full"
          />

          {/* Boss Health & 4-Stage Progress Bar */}
          <div className="px-4 py-3.5 border-b border-[#242E25] bg-[#0F1410] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div>
                <div className="font-display font-bold text-[#EAE4D3]">{boss.name}</div>
                <div className="text-[11px] text-[#A3B1A0]">{boss.epithet}</div>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#E5A93C] tabular-nums">
                Lvl {boss.level} · {boss.difficultyRank}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                <span className="text-[#A3B1A0]">
                  {bossProgress.clearedCount}/{bossProgress.totalCount} Stages Cleared
                </span>
                <span
                  className={
                    bossProgress.defeated
                      ? 'text-[#9FE870] font-bold'
                      : 'text-[#D47B3E] font-bold'
                  }
                >
                  HP: {bossProgress.bossHp} / 100
                </span>
              </div>

              {/* 4-segment HP Bar */}
              <div className="grid grid-cols-4 gap-1">
                {bossProgress.stages.map((st) => {
                  const stCleared = completedBossStages.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      className="h-2 rounded-full bg-[#1C241E] overflow-hidden"
                    >
                      <div
                        className={`h-full transition-all duration-500 ${
                          bossProgress.defeated
                            ? 'w-full bg-[#9FE870]'
                            : stCleared
                            ? 'w-0 bg-[#1C241E]'
                            : 'w-full bg-gradient-to-r from-[#D47B3E] to-[#E5A93C]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4-Stage Selector Pills */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {bossProgress.stages.map((st) => {
                const cleared = completedBossStages.includes(st.id);
                const active = st.id === stage.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStageId(st.id)}
                    className={`rounded-lg border px-1.5 py-1.5 text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E5A93C] bg-[#211D12] text-[#E5A93C]'
                        : cleared
                        ? 'border-[#9FE870]/45 bg-[#132116] text-[#9FE870]'
                        : 'border-[#273128] bg-[#141A15] text-[#A3B1A0] hover:text-[#EAE4D3]'
                    }`}
                  >
                    <div className="font-mono text-[10px] font-bold">
                      S{st.stageNumber}
                    </div>
                    <div className="text-[9px] truncate">
                      {cleared ? 'Done' : st.difficultyLabel === 'Final Stage' ? 'Final' : st.difficultyLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Boss Threat, Stage Prompt & Hints */}
          <div className="p-4 space-y-4 flex-1 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-3">
              {/* Live Boss Dialogue / Reaction */}
              <div
                className={`rounded-lg border p-2.5 text-[11px] leading-relaxed ${
                  effectiveReactState === 'defeated'
                    ? 'border-[#9FE870]/45 bg-[#122015] text-[#9FE870]'
                    : effectiveReactState === 'attack'
                    ? 'border-[#D47B3E]/55 bg-[#241510] text-[#E5A93C]'
                    : effectiveReactState === 'hit'
                    ? 'border-[#E5A93C]/55 bg-[#201D11] text-[#EAE4D3]'
                    : 'border-[#273229] bg-[#0D130F] text-[#B8C4B5]'
                }`}
              >
                “{boss.reactions[effectiveReactState]}”
              </div>

              <div>
                <div className="text-[11px] font-semibold text-[#D47B3E] mb-0.5">
                  Error Signature · {boss.errorSignature}
                </div>
                <p className="text-xs text-[#9AA899] leading-relaxed">{boss.threatStory}</p>
              </div>

              <div className="rounded-lg border border-[#253127] bg-[#0D120F] p-3">
                <div className="flex items-center justify-between text-[11px] text-[#E5A93C] mb-1">
                  <span>
                    Stage {stage.stageNumber}: {stage.difficultyLabel}
                  </span>
                  <span className="text-[#9FE870]">{stage.conceptTag}</span>
                </div>
                <p className="text-xs text-[#EAE4D3] leading-relaxed">{stage.prompt}</p>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#A3B1A0]">
                  Stage Verification Checks ({stage.testCases.length})
                </div>
                {stage.testCases.map((tc) => (
                  <div
                    key={tc.id}
                    className="font-mono text-[11px] text-[#B5C0B2] rounded bg-[#0D120F] px-2.5 py-1.5 border border-[#1E2720]"
                  >
                    {tc.label} · {tc.inputDescription}
                  </div>
                ))}
              </div>
            </div>

            {/* 2-Tier Progressive Hints */}
            <div className="pt-3 border-t border-[#222C24]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#E5A93C]">Tactical Hints</span>
                {hintTier < stage.hints.length && (
                  <button
                    type="button"
                    onClick={() => setHintTier((t) => Math.min(stage.hints.length, t + 1))}
                    className="inline-flex items-center gap-1 text-xs text-[#E5A93C] hover:underline cursor-pointer"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {hintTier === 0 ? 'Reveal Hint 1' : 'Reveal Hint 2'} ({hintTier}/{stage.hints.length})
                  </button>
                )}
              </div>
              {hintTier === 0 ? (
                <p className="text-xs text-[#7D8B7B]">
                  Need tactical insight? Reveal a hint without reducing your Boss XP or Skill Point rewards.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-[#EAE4D3]">
                  {stage.hints.slice(0, hintTier).map((h, i) => (
                    <li
                      key={i}
                      className="rounded bg-[#1A1811] border border-[#342D1E] px-2.5 py-1.5"
                    >
                      <span className="text-[#E5A93C] font-semibold mr-1.5">
                        Hint {i + 1}:
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* ZONE 2 (CENTER): THE CODE BATTLE */}
        <div
          className={`${
            fullscreenEditor
              ? 'fixed inset-4 z-50 flex shadow-2xl'
              : mobilePane === 'editor'
              ? 'flex'
              : 'hidden lg:flex'
          } ${
            fullscreenEditor ? '' : 'lg:col-span-5'
          } rounded-xl border border-[#2C382E] bg-[#0E1310] overflow-hidden flex-col min-h-[540px]`}
        >
          <div className="flex items-center justify-between border-b border-[#222D24] bg-[#131915] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono font-semibold text-[#EAE4D3]">{editorFilename}</span>
              <span className="text-[#6F7C6F]">·</span>
              <span className="text-[#9FE870] truncate">
                Stage {stage.stageNumber} {isStageCleared ? '(Cleared)' : ''}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {fullscreenEditor && (
                <button
                  type="button"
                  onClick={() => void executeStage('submit')}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded bg-[#E5A93C] px-3 py-1 text-[11px] font-bold text-[#0B0F0D] cursor-pointer"
                >
                  <Swords className="h-3 w-3" />
                  Strike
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

          {stage.language === 'css' && stage.starterHtmlTemplate && (
            <div className="border-b border-[#202A22] bg-[#101612] px-4 py-2 text-[11px] text-[#A3B1A0]">
              <span className="font-semibold text-[#E5A93C] mr-2">Target HTML:</span>
              <code className="font-mono text-[#CBD6C8]">
                {stage.starterHtmlTemplate.replace(/\s+/g, ' ').slice(0, 150)}
                {stage.starterHtmlTemplate.length > 150 ? '…' : ''}
              </code>
            </div>
          )}

          <div className="flex-1 min-h-[480px]">
            <Editor
              height={fullscreenEditor ? 'calc(100vh - 7rem)' : '530px'}
              language={langConfig.monacoLanguage}
              theme="vs-dark"
              value={code}
              onMount={handleEditorMount}
              onChange={(val) => updateStageCode(val ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: 'JetBrains Mono, monospace',
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: stage.language === 'python' ? 4 : 2,
                padding: { top: 14, bottom: 14 },
              }}
            />
          </div>
        </div>

        {/* ZONE 3 (RIGHT): BATTLE STATUS */}
        <div
          className={`${
            mobilePane === 'status' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-4 relative rounded-xl border border-[#2C382E] bg-[#121814] p-4 flex-col justify-between min-h-[540px] overflow-hidden`}
        >
          {running && (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-[#E5A93C]/25 via-[#9FE870]/10 to-transparent animate-scan-sweep" />
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#222D24] pb-2.5">
              <h3 className="font-sans text-sm font-semibold tracking-normal text-[#EAE4D3]">
                {isPreviewLanguage ? 'Live Render & Boss Diagnostics' : 'Battle Status & Test Cases'}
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
                    <Eye className="h-3.5 w-3.5" /> Sandboxed Live Render
                  </span>
                  <span className="font-mono">{stage.language.toUpperCase()}</span>
                </div>
                <iframe
                  title="Boss stage live preview"
                  sandbox=""
                  srcDoc={result?.previewHtml || livePreviewHtml}
                  className="w-full h-44 bg-[#101612] border-0"
                />
              </div>
            )}

            {!result ? (
              <div className="rounded-lg border border-[#242F26] bg-[#0D120F] p-4 text-xs text-[#A3B1A0] space-y-2">
                <p className="font-semibold text-[#EAE4D3]">
                  Encounter Ready — Stage {stage.stageNumber}: {stage.title}
                </p>
                <p>
                  Click <strong className="text-[#9FE870]">Run Attack</strong> to test your repair or{' '}
                  <strong className="text-[#E5A93C]">Submit Strike</strong> to damage {boss.name}.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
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
                      Diagnostic Fix Clue: {result.specificHint}
                    </p>
                  )}
                </div>

                {result.stdout && (
                  <div className="rounded-lg border border-[#253127] bg-[#0C100D] p-3">
                    <div className="text-[11px] text-[#A3B1A0] mb-1">
                      {isPreviewLanguage ? 'Validator Output' : 'Terminal Output'}
                    </div>
                    <pre className="font-mono text-xs text-[#EAE4D3] whitespace-pre-wrap">
                      {result.stdout}
                    </pre>
                  </div>
                )}

                {result.testResults.length > 0 && (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    <div className="text-xs font-semibold text-[#EAE4D3]">
                      Stage Verification Checks
                    </div>
                    {result.testResults.map((tc) => (
                      <div
                        key={tc.id}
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Mistake & Retry Encounter Log */}
            {currentMistakes.length > 0 && (
              <div className="rounded-lg border border-[#2C2520] bg-[#110F0D] p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#D47B3E] inline-flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5" /> Encounter Mistake Log ({currentRetries} retries)
                  </span>
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {currentMistakes.map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-[11px] text-[#C8BEB3]"
                    >
                      <span className="truncate">
                        S{m.stageNumber}: {m.errorTitle}
                      </span>
                      <span className="font-mono text-[10px] text-[#8E9B8C] shrink-0 ml-2">
                        {m.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Save Boss Mistake to Journal */}
          {result && !result.passed && onSaveMistakeToJournal && (
            <div className="mt-4 pt-3 border-t border-[#222D24] space-y-2">
              <input
                type="text"
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Note what caught this boss bug..."
                className="w-full rounded-lg border border-[#2B372D] bg-[#0D120F] px-3 py-1.5 text-xs text-[#EAE4D3] placeholder:text-[#667365] focus:outline-none focus:border-[#E5A93C]"
              />
              <button
                type="button"
                onClick={() => void handleSaveMistake()}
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

      {/* CINEMATIC VICTORY / KINGDOM RESTORED MODAL */}
      <AnimatePresence>
        {victoryModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setVictoryModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#9FE870]/60 bg-[#0F1511] shadow-[0_0_60px_rgba(159,232,112,0.22)]"
            >
              <div className="relative">
                <BossArtwork
                  bossId={boss.id}
                  kingdomId={boss.kingdomId}
                  reactState="defeated"
                  restored
                  className="h-56 w-full"
                />
                <div className="absolute bottom-4 left-6 right-6">
                  <div className="font-label text-xs font-semibold tracking-[0.22em] text-[#9FE870] uppercase">
                    Kingdom Restored · {langConfig.name} Mastery
                  </div>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
                    {boss.name} Defeated!
                  </h2>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <p className="text-sm text-[#C7D2C3] leading-relaxed">
                  {boss.reactions.defeated}
                </p>

                {/* Rewards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="rounded-xl border border-[#9FE870]/40 bg-[#142217] p-3.5 text-center">
                    <div className="font-mono text-xl font-bold text-[#9FE870] tabular-nums">
                      +{boss.xpReward} XP
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#B5C0B2]">Boss Bounty</div>
                  </div>
                  <div className="rounded-xl border border-[#E5A93C]/45 bg-[#1F1C11] p-3.5 text-center">
                    <div className="font-mono text-xl font-bold text-[#E5A93C] tabular-nums">
                      +{boss.spReward} SP
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#B5C0B2]">Skill Points</div>
                  </div>
                  <div className="rounded-xl border border-[#2C3A2E] bg-[#131915] p-3.5 text-center">
                    <Trophy className="h-5 w-5 text-[#E5A93C] mx-auto mb-1" />
                    <div className="text-xs font-bold text-[#EAE4D3] truncate">
                      {bossAchievement?.title || 'Boss Slayer'}
                    </div>
                    <div className="text-[10px] text-[#9FE870]">Trophy Unlocked</div>
                  </div>
                  <div className="rounded-xl border border-[#2C3A2E] bg-[#131915] p-3.5 text-center">
                    <Zap className="h-5 w-5 text-[#9FE870] mx-auto mb-1" />
                    <div className="font-mono text-base font-bold text-[#EAE4D3] tabular-nums">
                      {newlyAvailableSkills.length} Ready
                    </div>
                    <div className="text-[10px] text-[#A3B1A0]">New Skill Nodes</div>
                  </div>
                </div>

                {/* Concept Mastery Summary Across 4 Stages */}
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#EAE4D3] mb-2.5">
                    Concepts Mastered Across All 4 Stages
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {bossProgress.stages.map((st) => (
                      <div
                        key={st.id}
                        className="rounded-xl border border-[#253327] bg-[#121814] p-3 text-xs"
                      >
                        <div className="flex items-center gap-1.5 text-[#9FE870] font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Stage {st.stageNumber}: {st.conceptTag}
                          </span>
                        </div>
                        <p className="mt-1 text-[#A3B1A0] leading-snug">{st.lessonSummary}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Battle Mistake & Retry Summary */}
                <div className="rounded-xl border border-[#29342B] bg-[#111613] p-4 text-xs flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-semibold text-[#E5A93C]">Combat Diagnostic Review:</span>{' '}
                    <span className="text-[#CBD4C6]">
                      {currentRetries === 0
                        ? 'Flawless victory — cleared all 4 boss phases without a failed strike!'
                        : `Overcame ${currentRetries} failed strike(s) across ${currentMistakes.length} logged error pattern(s) before conquering ${boss.name}.`}
                    </span>
                  </div>
                </div>

                {/* Victory CTAs */}
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setVictoryModalOpen(false)}
                    className="rounded-lg border border-[#324034] bg-[#161E18] px-4 py-2 text-xs font-semibold text-[#EAE4D3] hover:border-[#9FE870] cursor-pointer"
                  >
                    Retry Any Stage
                  </button>
                  {onOpenSkillTree && (
                    <button
                      type="button"
                      onClick={() => {
                        setVictoryModalOpen(false);
                        onOpenSkillTree();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5A93C]/60 bg-[#1F1C11] px-4 py-2 text-xs font-semibold text-[#E5A93C] hover:bg-[#292415] cursor-pointer"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      Spend SP in Skill Tree
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setVictoryModalOpen(false);
                      onSelectBossKingdom(nextBoss.kingdomId);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#9FE870] px-5 py-2 text-xs font-bold text-[#0B0F0D] hover:bg-[#b1f087] cursor-pointer"
                  >
                    Challenge {nextBoss.name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
