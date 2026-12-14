import { KingdomId } from './gameWorld';
import { LanguageId, TestCase } from '../engine/types';

export type BossId =
  | 'boss-syntax-forest'
  | 'boss-loop-labyrinth'
  | 'boss-array-arena'
  | 'boss-logic-dungeon'
  | 'boss-function-fortress'
  | 'boss-recursion-realm';

export type BossDifficultyLabel = 'Easy' | 'Medium' | 'Hard' | 'Final Stage';

export interface BossStage {
  id: string; // concise <= 24 chars, e.g. 'sf-java-1'
  bossId: BossId;
  kingdomId: KingdomId;
  language: LanguageId;
  stageNumber: 1 | 2 | 3 | 4;
  difficultyLabel: BossDifficultyLabel;
  title: string;
  conceptTag: string;
  prompt: string;
  starterCode: string;
  solutionCode: string;
  starterHtmlTemplate?: string;
  hints: string[];
  lessonSummary: string;
  testCases: TestCase[];
}

export interface KingdomBoss {
  id: BossId;
  kingdomId: KingdomId;
  order: number;
  name: string;
  epithet: string;
  level: number;
  difficultyRank: 'Guardian' | 'Warden' | 'Dread' | 'Titan' | 'Sovereign' | 'Apex';
  errorSignature: string;
  threatStory: string;
  weakness: string;
  xpReward: number;
  spReward: number;
  achievementId: string;
  accentColor: string;
  glowColor: string;
  reactions: {
    idle: string;
    attack: string;
    hit: string;
    defeated: string;
  };
}

export const KINGDOM_BOSSES: KingdomBoss[] = [
  {
    id: 'boss-syntax-forest',
    kingdomId: 'syntax-forest',
    order: 1,
    name: 'The Syntax Beast',
    epithet: 'Devourer of Punctuation & Structure',
    level: 5,
    difficultyRank: 'Guardian',
    errorSignature: 'Missing Tokens, Unclosed Blocks & Type Corruptions',
    threatStory:
      'Born from shattered brackets and severed semicolons beneath the emerald canopy, The Syntax Beast warps raw code before a single instruction can compile or render.',
    weakness:
      'Precision delimiters, balanced scopes, valid types, and clean structural markup.',
    xpReward: 260,
    spReward: 2,
    achievementId: 'slayer-syntax-beast',
    accentColor: '#9FE870',
    glowColor: 'rgba(159, 232, 112, 0.35)',
    reactions: {
      idle: 'The Syntax Beast stalks the monoliths, gnawing unclosed tokens from your scroll...',
      attack: 'RAWR! A malformed token fractured your strike—check syntax and delimiters!',
      hit: 'CRACK! Clean syntax slices through the Beast’s bark armor!',
      defeated: 'The Syntax Beast dissolves into emerald runes. Syntax Forest hums cleanly once more!',
    },
  },
  {
    id: 'boss-loop-labyrinth',
    kingdomId: 'loop-labyrinth',
    order: 2,
    name: 'The Infinite Loop Serpent',
    epithet: 'Coiled Sovereign of Endless Cycles',
    level: 8,
    difficultyRank: 'Warden',
    errorSignature: 'Infinite Iteration, Off-by-One Bounds & Unaligned Tracks',
    threatStory:
      'Coiled around the torchlit labyrinth core, this colossal serpent feeds on stalled loop counters, off-by-one gates, and drifting Flexbox corridors.',
    weakness:
      'Strict termination increments, exact boundary conditions, and disciplined track alignment.',
    xpReward: 300,
    spReward: 2,
    achievementId: 'slayer-loop-serpent',
    accentColor: '#E5A93C',
    glowColor: 'rgba(229, 169, 60, 0.35)',
    reactions: {
      idle: 'The Serpent encircles the labyrinth, waiting for a loop that never terminates...',
      attack: 'HISS! Your iteration drifted out of step—inspect loop updates and exit bounds!',
      hit: 'SHATTER! A golden ring breaks from the Serpent’s endless coil!',
      defeated: 'The Infinite Loop Serpent uncoils into serene torchlight. Every corridor leads home!',
    },
  },
  {
    id: 'boss-array-arena',
    kingdomId: 'array-arena',
    order: 3,
    name: 'The Index Reaper',
    epithet: 'Phantom of Out-of-Bounds Vaults',
    level: 11,
    difficultyRank: 'Dread',
    errorSignature: 'Index Out of Bounds, Null Vaults & Broken Box Geometry',
    threatStory:
      'Hovering above the suspended vaults of Array Arena, The Index Reaper waits with twin scythes at index length, ready to sever careless bounds.',
    weakness:
      'Strict 0..length-1 boundaries, empty/null guards, and border-box container discipline.',
    xpReward: 340,
    spReward: 2,
    achievementId: 'slayer-index-reaper',
    accentColor: '#D47B3E',
    glowColor: 'rgba(212, 123, 62, 0.35)',
    reactions: {
      idle: 'The Index Reaper watches index N with gleaming scythes...',
      attack: 'SLASH! You stepped beyond valid bounds or missed a defensive guard!',
      hit: 'CLANG! Your boundary ward deflects the Reaper’s scythe!',
      defeated: 'The Index Reaper fades into ordered brass vaults. Every element rests safely inside!',
    },
  },
  {
    id: 'boss-logic-dungeon',
    kingdomId: 'logic-dungeon',
    order: 4,
    name: 'The Logic Phantom',
    epithet: 'Illusionist of Truth Gates',
    level: 14,
    difficultyRank: 'Titan',
    errorSignature: 'Shadowed Branches, Operator Inversions & Semantic Traps',
    threatStory:
      'Shrouded in obsidian mist, The Logic Phantom lets broken code pass syntax checks silently—only to invert decisions at the critical gate.',
    weakness:
      'Exact boolean conjunctions, descending threshold ladders, and unambiguous form/responsive rules.',
    xpReward: 380,
    spReward: 2,
    achievementId: 'slayer-logic-phantom',
    accentColor: '#8FB369',
    glowColor: 'rgba(143, 179, 105, 0.35)',
    reactions: {
      idle: 'Twin obsidian gates shimmer—the Logic Phantom whispers false boolean runes...',
      attack: 'DECEIVED! Your logic ran without crashing, yet chose the wrong path!',
      hit: 'PIERCED! Clear boolean truth burns away the Phantom’s illusions!',
      defeated: 'The Logic Phantom shatters like obsidian glass. Truth illuminates every dungeon gate!',
    },
  },
  {
    id: 'boss-function-fortress',
    kingdomId: 'function-fortress',
    order: 5,
    name: 'The Parameter Titan',
    epithet: 'Colossus of Sealed Conduits',
    level: 17,
    difficultyRank: 'Sovereign',
    errorSignature: 'Missing Returns, Mutable State Leaks & Grid Fractures',
    threatStory:
      'Towering inside the clockwork citadel, The Parameter Titan jams brass conduits with missing returns, truncated math, and broken architectural grids.',
    weakness:
      'Clean parameter contracts, guaranteed return values, semantic landmarks, and grid mastery.',
    xpReward: 420,
    spReward: 2,
    achievementId: 'slayer-parameter-titan',
    accentColor: '#E5A93C',
    glowColor: 'rgba(229, 169, 60, 0.38)',
    reactions: {
      idle: 'Steam hisses from brass conduits as the Parameter Titan guards the Citadel core...',
      attack: 'THUD! A stalled conduit backfired—verify return types, arguments, or layout tracks!',
      hit: 'BOOM! The forge gears snap into alignment, staggering the Titan!',
      defeated: 'The Parameter Titan bows as the clockwork citadel sings in perfect harmony!',
    },
  },
  {
    id: 'boss-recursion-realm',
    kingdomId: 'recursion-realm',
    order: 6,
    name: 'The Stack Overlord',
    epithet: 'Final Sovereign of Infinite Frames',
    level: 20,
    difficultyRank: 'Apex',
    errorSignature: 'Unbounded Recursion, Stack Overflow & Fractured Motion',
    threatStory:
      'Perched atop the Mirror Spire at the edge of the Codeverse, The Stack Overlord multiplies endless self-similar frames until reality collapses.',
    weakness:
      'Unbreakable base cases, converging recursive steps, inclusive accessibility, and fluid @keyframes.',
    xpReward: 500,
    spReward: 2,
    achievementId: 'slayer-stack-overlord',
    accentColor: '#9FE870',
    glowColor: 'rgba(159, 232, 112, 0.42)',
    reactions: {
      idle: 'Mirrors shatter infinitely around the Stack Overlord—one missing base case seals your doom...',
      attack: 'OVERFLOW! Unbounded frames surged back against you—anchor your base case and shrink the step!',
      hit: 'UNWOUND! A mirror spire collapses as your call stack resolves cleanly!',
      defeated: 'The Stack Overlord dissolves into golden light. All six realms of the Codeverse stand restored!',
    },
  },
];
