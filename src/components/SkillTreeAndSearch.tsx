import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Crown,
  Search,
  Sparkles,
  Swords,
  BookOpen,
  Bug,
  X,
  ArrowRight,
  Lock,
  Shield,
  Zap,
  Award,
} from 'lucide-react';
import { KINGDOMS, KingdomId } from '../data/gameWorld';
import { ALL_QUESTS, MULTI_LANG_MONSTERS } from '../data/multiLangQuests';
import { LIBRARY_LESSONS } from '../data/libraryCurriculum';
import {
  EvaluatedSkillNode,
  LANGUAGE_BRANCH_REWARDS,
  SkillNode,
  computeSpentSkillPoints,
  evaluateSkillNodeState,
  getSkillsByLanguage,
  isLanguageBranchMastered,
} from '../data/skillTreeData';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { LanguageId } from '../engine/types';
import { JournalEntryDoc, PlayerProfileDoc, computeEarnedSkillPoints } from '../firebase';
import { LanguageEmblem } from './LanguageEmblems';

interface SkillTreeViewProps {
  activeLanguage: LanguageId;
  onChangeLanguage: (lang: LanguageId) => void;
  profile: PlayerProfileDoc;
  onUnlockSkill: (node: SkillNode) => Promise<void> | void;
  onOpenLesson: (lessonId: string) => void;
  onLaunchQuest: (questId: string) => void;
  onLaunchBoss?: (kingdomId: KingdomId, lang?: LanguageId) => void;
}

export const SkillTreeView: React.FC<SkillTreeViewProps> = ({
  activeLanguage,
  onChangeLanguage,
  profile,
  onUnlockSkill,
  onOpenLesson,
  onLaunchQuest,
  onLaunchBoss,
}) => {
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [justUnlockedId, setJustUnlockedId] = useState<string | null>(null);

  const langConfig = LANGUAGE_ADAPTERS[activeLanguage];
  const branchReward = LANGUAGE_BRANCH_REWARDS[activeLanguage];
  const branchNodes = useMemo(
    () => getSkillsByLanguage(activeLanguage),
    [activeLanguage],
  );

  const evaluatedMap = useMemo(() => {
    const map = new Map<string, EvaluatedSkillNode>();
    for (const node of branchNodes) {
      map.set(node.id, evaluateSkillNodeState(node, profile));
    }
    return map;
  }, [branchNodes, profile]);

  const activeSelectedId =
    selectedSkillId && evaluatedMap.has(selectedSkillId)
      ? selectedSkillId
      : branchNodes[0]?.id || null;

  const selectedEval = activeSelectedId
    ? evaluatedMap.get(activeSelectedId) || null
    : null;

  const spSummary = useMemo(() => computeEarnedSkillPoints(profile), [profile]);
  const spentSp = useMemo(
    () => computeSpentSkillPoints(profile.unlockedSkills || []),
    [profile.unlockedSkills],
  );
  const availableSp = Math.max(0, spSummary.totalEarned - spentSp);

  const unlockedCount = branchNodes.filter((n) => {
    const st = evaluatedMap.get(n.id)?.state;
    return st === 'unlocked' || st === 'mastered';
  }).length;
  const masteredCount = branchNodes.filter(
    (n) => evaluatedMap.get(n.id)?.state === 'mastered',
  ).length;
  const branchMastered = isLanguageBranchMastered(
    activeLanguage,
    profile.unlockedSkills || [],
    profile.masteredSkills || [],
  );

  const langXp = profile.languageXp?.[activeLanguage] ?? 0;

  const handleUnlockClick = async (node: SkillNode) => {
    setJustUnlockedId(node.id);
    await onUnlockSkill(node);
    setTimeout(() => {
      setJustUnlockedId((cur) => (cur === node.id ? null : cur));
    }, 1200);
  };

  return (
    <div className="space-y-4">
      {/* Header & Language Branch Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
            The Debugger’s Power Path
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
            {langConfig.name} Skill Constellation
          </h2>
          <p className="mt-1 text-sm text-[#A3B1A0] max-w-2xl">
            Earn Skill Points through real lessons, quests, practice drills, and Kingdom Boss victories to awaken new abilities along the ancient Codeverse tree.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Skill Points HUD */}
          <div className="rounded-xl border border-[#E5A93C]/45 bg-[#171811] px-4 py-2 text-xs">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#E5A93C]" />
              <span className="font-mono font-bold text-[#EAE4D3] tabular-nums">
                {availableSp} SP Available
              </span>
              <span className="text-[#8E9B8C] tabular-nums">
                ({spSummary.totalEarned} earned · {spentSp} spent)
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Select skill branch language"
            className="dq-horizontal-rail flex items-center gap-1 overflow-x-auto max-w-full rounded-lg border border-[#2C382E] bg-[#111713] p-1"
          >
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  onChangeLanguage(l.id);
                  setSelectedSkillId(null);
                }}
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

      {/* Branch Progress & Mastery Title Strip */}
      <div className="rounded-xl border border-[#2A362C] bg-[#121814] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 ${
              branchMastered
                ? 'border-[#E5A93C] bg-[#221F12] shadow-[0_0_20px_rgba(229,169,60,0.28)]'
                : 'border-[#2E3C30] bg-[#161E18]'
            }`}
          >
            <Crown
              className={`h-5 w-5 ${
                branchMastered ? 'text-[#E5A93C]' : 'text-[#7F8E7F]'
              }`}
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#E5A93C]">
                {branchReward.branchName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9FE870] font-mono tabular-nums">
                {langXp} {langConfig.name} XP
              </span>
            </div>
            <div className="text-sm font-display font-bold text-[#EAE4D3]">
              {branchMastered
                ? `Branch Mastered: ${branchReward.masteryTitle}`
                : `Branch Mastery Reward: "${branchReward.masteryTitle}" (+${branchReward.bonusXp} XP)`}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs tabular-nums">
          <div>
            <div className="text-[#8E9B8C]">Unlocked</div>
            <div className="font-mono font-bold text-[#9FE870]">
              {unlockedCount} / {branchNodes.length}
            </div>
          </div>
          <div>
            <div className="text-[#8E9B8C]">Mastered</div>
            <div className="font-mono font-bold text-[#E5A93C]">
              {masteredCount} / {branchNodes.length}
            </div>
          </div>
          <div className="hidden sm:block text-[11px] text-[#A3B1A0] border-l border-[#273229] pl-4">
            SP Sources: {spSummary.fromLessons} Lessons · {spSummary.fromQuests} Quests ·{' '}
            {spSummary.fromPractice} Drills · {spSummary.fromBosses} Bosses ·{' '}
            {spSummary.fromXp} XP Bonus
          </div>
        </div>
      </div>

      {/* Main Interactive RPG Skill Tree Map + Inspector Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Interactive Ancient Digital Skill Map */}
        <div className="xl:col-span-8 rounded-2xl border border-[#2C382E] bg-[#0D130F] overflow-hidden shadow-2xl">
          {/* Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#212B22] bg-[#111813] px-5 py-3 text-[11px] text-[#B5C0B2]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#4D5A4E] bg-[#182019]" />
                Locked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5A93C] shadow-[0_0_8px_#E5A93C]" />
                Available to Unlock
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#9FE870] shadow-[0_0_8px_#9FE870]" />
                Unlocked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Crown className="h-3.5 w-3.5 text-[#E5A93C]" />
                Mastered
              </span>
            </div>
            <span className="text-[#8E9B8C]">
              Select any node to inspect prerequisites &amp; abilities
            </span>
          </div>

          {/* SVG Rune Progression Canvas */}
          <div className="relative w-full overflow-x-auto">
            <div className="relative min-w-[720px] aspect-[1000/580] w-full bg-[radial-gradient(ellipse_at_25%_50%,rgba(159,232,112,0.08),transparent_55%),radial-gradient(ellipse_at_78%_50%,rgba(229,169,60,0.09),transparent_55%)]">
              {/* Ancient Digital Tree Silhouette & Glowing Bezier Edges */}
              <svg
                viewBox="0 0 1000 580"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="skillPathLit" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9FE870" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#E5A93C" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="skillPathReady" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9FE870" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#E5A93C" stopOpacity="0.85" />
                  </linearGradient>
                </defs>

                {/* Subtle illustrated sacred tree roots & canopy arc */}
                <path
                  d="M 40 290 C 200 290, 310 150, 520 150 C 710 150, 810 290, 960 290"
                  fill="none"
                  stroke="#1B261D"
                  strokeWidth="36"
                  opacity="0.45"
                />
                <path
                  d="M 40 290 C 200 290, 310 430, 520 430 C 710 430, 810 290, 960 290"
                  fill="none"
                  stroke="#1B261D"
                  strokeWidth="36"
                  opacity="0.45"
                />

                {/* Tier subtle vertical guides */}
                {[120, 290, 495, 695, 870].map((xPos, i) => (
                  <line
                    key={i}
                    x1={xPos}
                    y1={36}
                    x2={xPos}
                    y2={544}
                    stroke="#1B251D"
                    strokeDasharray="4 8"
                    strokeWidth="1"
                  />
                ))}

                {/* Connected Branch Paths */}
                {branchNodes.map((child) =>
                  child.parentIds.map((pid) => {
                    const parent = branchNodes.find((n) => n.id === pid);
                    if (!parent) return null;
                    const pState = evaluatedMap.get(parent.id)?.state || 'locked';
                    const cState = evaluatedMap.get(child.id)?.state || 'locked';

                    const isMasteredEdge =
                      cState === 'mastered' &&
                      (pState === 'unlocked' || pState === 'mastered');
                    const isUnlockedEdge =
                      (cState === 'unlocked' || cState === 'mastered') &&
                      (pState === 'unlocked' || pState === 'mastered');
                    const isAvailableEdge =
                      cState === 'available' &&
                      (pState === 'unlocked' || pState === 'mastered');

                    const mx = (parent.x + child.x) / 2;
                    const d = `M ${parent.x} ${parent.y} C ${mx} ${parent.y}, ${mx} ${child.y}, ${child.x} ${child.y}`;

                    return (
                      <g key={`${pid}->${child.id}`}>
                        {/* Outer aura glow */}
                        {(isUnlockedEdge || isAvailableEdge) && (
                          <path
                            d={d}
                            fill="none"
                            stroke={isMasteredEdge ? '#E5A93C' : '#9FE870'}
                            strokeWidth={isMasteredEdge ? 9 : 6}
                            strokeOpacity={isUnlockedEdge ? 0.16 : 0.12}
                          />
                        )}
                        <path
                          d={d}
                          fill="none"
                          stroke={
                            isUnlockedEdge
                              ? 'url(#skillPathLit)'
                              : isAvailableEdge
                              ? 'url(#skillPathReady)'
                              : '#2D3A2F'
                          }
                          strokeWidth={isUnlockedEdge ? 3.2 : isAvailableEdge ? 2.5 : 2}
                          strokeDasharray={
                            isUnlockedEdge
                              ? undefined
                              : isAvailableEdge
                              ? '8 5'
                              : '4 6'
                          }
                          className={
                            isAvailableEdge ? 'animate-ley-flow' : undefined
                          }
                        />
                      </g>
                    );
                  }),
                )}
              </svg>

              {/* Interactive Skill Nodes */}
              {branchNodes.map((node) => {
                const ev = evaluatedMap.get(node.id);
                if (!ev) return null;
                const { state, completionPct } = ev;
                const isSelected = activeSelectedId === node.id;
                const isJustUnlocked = justUnlockedId === node.id;

                return (
                  <div
                    key={node.id}
                    style={{
                      left: `${(node.x / 1000) * 100}%`,
                      top: `${(node.y / 580) * 100}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                  >
                    <motion.button
                      type="button"
                      onClick={() => setSelectedSkillId(node.id)}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.96 }}
                      animate={
                        isJustUnlocked
                          ? { scale: [1, 1.28, 1], rotate: [0, 8, -8, 0] }
                          : state === 'available'
                          ? { y: [0, -2, 0] }
                          : undefined
                      }
                      transition={
                        isJustUnlocked
                          ? { duration: 0.65 }
                          : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                      }
                      aria-label={`${node.name} skill node (${state})`}
                      className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all cursor-pointer focus:outline-none ${
                        state === 'mastered'
                          ? 'border-[#E5A93C] bg-gradient-to-br from-[#232613] to-[#132116] text-[#E5A93C] shadow-[0_0_26px_rgba(229,169,60,0.45)]'
                          : state === 'unlocked'
                          ? 'border-[#9FE870] bg-[#16271A] text-[#9FE870] shadow-[0_0_20px_rgba(159,232,112,0.35)]'
                          : state === 'available'
                          ? 'border-[#E5A93C] bg-[#1E1A10] text-[#E5A93C] shadow-[0_0_20px_rgba(229,169,60,0.35)]'
                          : 'border-[#3A463B] bg-[#121713] text-[#728071]'
                      } ${isSelected ? 'ring-4 ring-[#EAE4D3]/35' : ''}`}
                    >
                      {state === 'mastered' ? (
                        <Crown className="h-6 w-6" />
                      ) : state === 'unlocked' ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : state === 'available' ? (
                        <Sparkles className="h-6 w-6" />
                      ) : (
                        <Lock className="h-5 w-5" />
                      )}

                      {/* SP Cost Tag */}
                      {state !== 'unlocked' && state !== 'mastered' && (
                        <span className="absolute -bottom-1.5 -right-1.5 rounded-full border border-[#344236] bg-[#0B0F0D] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#E5A93C]">
                          {node.spCost}SP
                        </span>
                      )}
                    </motion.button>

                    {/* Node Label Plate */}
                    <button
                      type="button"
                      onClick={() => setSelectedSkillId(node.id)}
                      className={`mt-2 max-w-[136px] rounded-lg border px-2.5 py-1 text-center backdrop-blur-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#9FE870] bg-[#142117]/95 text-[#9FE870]'
                          : state === 'mastered'
                          ? 'border-[#E5A93C]/55 bg-[#121611]/92 text-[#EAE4D3]'
                          : state === 'unlocked'
                          ? 'border-[#9FE870]/45 bg-[#111913]/92 text-[#EAE4D3]'
                          : state === 'available'
                          ? 'border-[#E5A93C]/60 bg-[#18160F]/92 text-[#E5A93C]'
                          : 'border-[#273128] bg-[#0E130F]/90 text-[#96A395]'
                      }`}
                    >
                      <div className="text-[11px] font-semibold leading-tight">
                        {node.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[9px] opacity-85 tabular-nums">
                        {state === 'mastered'
                          ? 'Mastered'
                          : state === 'unlocked'
                          ? `Unlocked · ${completionPct}%`
                          : state === 'available'
                          ? 'Ready'
                          : `Tier 0${node.tier}`}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Skill Detail Inspector Panel */}
        <div className="xl:col-span-4 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 flex flex-col justify-between space-y-5">
          {selectedEval ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedEval.node.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#242F26] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5A93C]">
                      <span>Tier 0{selectedEval.node.tier}</span>
                      <span aria-hidden="true">·</span>
                      <span>{langConfig.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase font-semibold">
                        {selectedEval.state}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#EAE4D3]">
                      {selectedEval.node.name}
                    </h3>
                  </div>

                  <span className="font-mono text-xs font-bold text-[#9FE870] tabular-nums shrink-0">
                    {selectedEval.completionPct}%
                  </span>
                </div>

                {/* Mastery Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#A3B1A0] mb-1 tabular-nums">
                    <span>Skill Mastery Progress</span>
                    <span>
                      {selectedEval.state === 'mastered'
                        ? '100% Mastered'
                        : `${selectedEval.completionPct}%`}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#1C241E] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        selectedEval.state === 'mastered'
                          ? 'bg-gradient-to-r from-[#9FE870] to-[#E5A93C]'
                          : 'bg-[#9FE870]'
                      }`}
                      style={{ width: `${selectedEval.completionPct}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-[#CBD4C6] leading-relaxed">
                  {selectedEval.node.description}
                </p>
                <p className="text-[11px] italic text-[#9BA899] border-l-2 border-[#394A3B] pl-3">
                  {selectedEval.node.lore}
                </p>

                {/* Learning Objectives */}
                <div>
                  <div className="text-xs font-semibold text-[#9FE870] mb-1.5">
                    Learning Objectives
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#B8C4B5]">
                    {selectedEval.node.learningObjectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#E5A93C] mt-0.5">•</span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Requirements & Action Shortcuts */}
                <div className="pt-3 border-t border-[#222D24] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#E5A93C]">
                      Requirements &amp; Related Lessons
                    </span>
                    <span className="font-mono text-[11px] text-[#A3B1A0]">
                      Cost: {selectedEval.node.spCost} SP
                    </span>
                  </div>

                  <div className="space-y-2">
                    {selectedEval.requirements.map((req, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
                          req.met
                            ? 'border-[#9FE870]/35 bg-[#132016] text-[#EAE4D3]'
                            : 'border-[#29342B] bg-[#0E1410] text-[#B5C0B2]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {req.met ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#9FE870] shrink-0" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-[#E5A93C] shrink-0" />
                          )}
                          <span className="truncate">{req.label}</span>
                        </span>

                        {!req.met && req.actionType === 'lesson' && req.targetId && (
                          <button
                            type="button"
                            onClick={() => onOpenLesson(req.targetId!)}
                            className="text-[11px] font-semibold text-[#9FE870] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Study →
                          </button>
                        )}
                        {!req.met && req.actionType === 'quest' && req.targetId && (
                          <button
                            type="button"
                            onClick={() => onLaunchQuest(req.targetId!)}
                            className="text-[11px] font-semibold text-[#E5A93C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Quest →
                          </button>
                        )}
                        {!req.met &&
                          req.actionType === 'boss' &&
                          req.targetId &&
                          onLaunchBoss && (
                            <button
                              type="button"
                              onClick={() =>
                                onLaunchBoss(req.targetId as KingdomId, activeLanguage)
                              }
                              className="text-[11px] font-semibold text-[#D47B3E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Fight Boss →
                            </button>
                          )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reward Ability & Title */}
                <div className="rounded-xl border border-[#2C3A2E] bg-[#0E1510] p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#E5A93C]">
                    <Award className="h-3.5 w-3.5" />
                    <span>Skill Reward: {selectedEval.node.rewardBadge}</span>
                  </div>
                  <div className="text-[#A3B1A0]">
                    {selectedEval.node.rewardAbility}
                  </div>
                </div>

                {/* Unlock Action CTA */}
                <div className="pt-2">
                  {selectedEval.state === 'mastered' ? (
                    <div className="w-full rounded-xl border border-[#E5A93C]/55 bg-[#201E12] px-4 py-3 text-center text-xs font-bold text-[#E5A93C] flex items-center justify-center gap-2">
                      <Crown className="h-4 w-4" />
                      Skill Fully Mastered
                    </div>
                  ) : selectedEval.state === 'unlocked' ? (
                    <div className="space-y-2">
                      <div className="w-full rounded-xl border border-[#9FE870]/45 bg-[#142318] px-4 py-2.5 text-center text-xs font-semibold text-[#9FE870] flex items-center justify-center gap-2">
                        <Shield className="h-4 w-4" />
                        Skill Unlocked — Complete Quests &amp; Drills to Master
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!selectedEval.canUnlockNow}
                      onClick={() => void handleUnlockClick(selectedEval.node)}
                      className={`w-full rounded-xl px-4 py-3 text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        selectedEval.canUnlockNow
                          ? 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b2f088] shadow-[0_0_24px_rgba(159,232,112,0.3)] cursor-pointer'
                          : 'border border-[#2A352C] bg-[#161D17] text-[#7D8A7C] cursor-not-allowed'
                      }`}
                    >
                      {selectedEval.canUnlockNow ? (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Unlock Skill (-{selectedEval.node.spCost} SP)
                        </>
                      ) : !selectedEval.spMet &&
                        selectedEval.parentMet &&
                        selectedEval.xpMet &&
                        selectedEval.prereqActivityMet ? (
                        <>
                          <Zap className="h-4 w-4 text-[#E5A93C]" />
                          Need {selectedEval.node.spCost} SP (Complete Lessons/Quests)
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" />
                          Complete Prerequisites Above to Unlock
                        </>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          ) : null}
        </div>
      </div>
    </div>
  );
};

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  journalEntries: JournalEntryDoc[];
  onSelectLesson: (lessonId: string) => void;
  onSelectQuest: (questId: string) => void;
  onOpenBestiary: () => void;
  onOpenJournal: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  journalEntries,
  onSelectLesson,
  onSelectQuest,
  onOpenBestiary,
  onOpenJournal,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const lessons = LIBRARY_LESSONS.filter(
      (l) =>
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.moduleTitle.toLowerCase().includes(q) ||
        LANGUAGE_ADAPTERS[l.language].name.toLowerCase().includes(q),
    ).slice(0, 5);

    const quests = ALL_QUESTS.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        LANGUAGE_ADAPTERS[item.language].name.toLowerCase().includes(q),
    ).slice(0, 5);

    const monsters = MULTI_LANG_MONSTERS.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.errorCategory.toLowerCase().includes(q),
    ).slice(0, 4);

    const notes = journalEntries
      .filter(
        (j) =>
          !q ||
          j.monsterName.toLowerCase().includes(q) ||
          j.topic.toLowerCase().includes(q) ||
          j.personalNote.toLowerCase().includes(q),
      )
      .slice(0, 3);

    return { lessons, quests, monsters, notes };
  }, [query, journalEntries]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 pt-16 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-[#354437] bg-[#101612] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-[#242F26] px-4 py-3.5">
              <Search className="h-4 w-4 text-[#9FE870] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, missions, bug monsters, or journal notes..."
                className="flex-1 bg-transparent text-sm text-[#EAE4D3] placeholder:text-[#758274] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded p-1 text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5 text-xs">
              {results.lessons.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#E5A93C] uppercase tracking-wider text-[11px]">
                    Library Lessons
                  </div>
                  {results.lessons.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        onSelectLesson(l.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-lg border border-[#242F26] bg-[#141B16] px-3.5 py-2.5 text-left hover:border-[#9FE870] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5 text-[#EAE4D3] font-medium">
                        <BookOpen className="h-3.5 w-3.5 text-[#9FE870]" />
                        {l.title} ({LANGUAGE_ADAPTERS[l.language].name} · {l.level})
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E9B8C]" />
                    </button>
                  ))}
                </div>
              )}

              {results.quests.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#9FE870] uppercase tracking-wider text-[11px]">
                    Arena Quests
                  </div>
                  {results.quests.map((qItem) => {
                    const k = KINGDOMS.find((item) => item.id === qItem.kingdomId);
                    return (
                      <button
                        key={qItem.id}
                        type="button"
                        onClick={() => {
                          onSelectQuest(qItem.id);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between rounded-lg border border-[#242F26] bg-[#141B16] px-3.5 py-2.5 text-left hover:border-[#E5A93C] cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2.5 text-[#EAE4D3] font-medium">
                          <Swords className="h-3.5 w-3.5 text-[#E5A93C]" />
                          {qItem.title} ({LANGUAGE_ADAPTERS[qItem.language].name} · {k?.name})
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#8E9B8C]" />
                      </button>
                    );
                  })}
                </div>
              )}

              {results.monsters.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#D47B3E] uppercase tracking-wider text-[11px]">
                    Bug Bestiary
                  </div>
                  {results.monsters.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onOpenBestiary();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-lg border border-[#242F26] bg-[#141B16] px-3.5 py-2.5 text-left hover:border-[#D47B3E] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5 text-[#EAE4D3] font-medium">
                        <Bug className="h-3.5 w-3.5 text-[#D47B3E]" />
                        {m.name} — {m.errorCategory}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E9B8C]" />
                    </button>
                  ))}
                </div>
              )}

              {results.notes.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[#E5A93C] uppercase tracking-wider text-[11px]">
                    Journal Notes
                  </div>
                  {results.notes.map((n, i) => (
                    <button
                      key={n.id || i}
                      type="button"
                      onClick={() => {
                        onOpenJournal();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-lg border border-[#242F26] bg-[#141B16] px-3.5 py-2.5 text-left hover:border-[#E5A93C] cursor-pointer"
                    >
                      <span className="text-[#EAE4D3] truncate">
                        {n.monsterName} — {n.personalNote || n.topic}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8E9B8C]" />
                    </button>
                  ))}
                </div>
              )}

              {results.lessons.length === 0 &&
                results.quests.length === 0 &&
                results.monsters.length === 0 &&
                results.notes.length === 0 && (
                  <p className="text-center text-[#7E8C7D] py-6">
                    No matching lessons, quests, monsters, or notes found.
                  </p>
                )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
