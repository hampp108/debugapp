import { KingdomId } from './gameWorld';
import { BossId, BossStage, KINGDOM_BOSSES, KingdomBoss } from './bossTypes';
import { PROGRAMMING_BOSS_STAGES } from './bossStagesProgramming';
import { WEB_BOSS_STAGES } from './bossStagesWeb';
import { LanguageId } from '../engine/types';

export * from './bossTypes';

export const ALL_BOSS_STAGES: BossStage[] = [
  ...PROGRAMMING_BOSS_STAGES,
  ...WEB_BOSS_STAGES,
];

export function getBossById(bossId: BossId): KingdomBoss {
  return KINGDOM_BOSSES.find((b) => b.id === bossId) || KINGDOM_BOSSES[0];
}

export function getBossByKingdom(kingdomId: KingdomId): KingdomBoss {
  return (
    KINGDOM_BOSSES.find((b) => b.kingdomId === kingdomId) || KINGDOM_BOSSES[0]
  );
}

export function getBossStages(
  bossId: BossId,
  language: LanguageId,
): BossStage[] {
  return ALL_BOSS_STAGES.filter(
    (s) => s.bossId === bossId && s.language === language,
  ).sort((a, b) => a.stageNumber - b.stageNumber);
}

export function getBossStageById(stageId: string): BossStage | undefined {
  return ALL_BOSS_STAGES.find((s) => s.id === stageId);
}

export function getBossDefeatedKey(bossId: BossId, language: LanguageId): string {
  return `${bossId}:${language}`;
}

export function isBossDefeatedForLanguage(
  defeatedBosses: string[],
  bossId: BossId,
  language: LanguageId,
): boolean {
  return defeatedBosses.includes(getBossDefeatedKey(bossId, language));
}

export function isBossDefeatedAnyLanguage(
  defeatedBosses: string[],
  bossId: BossId,
): boolean {
  return defeatedBosses.some((k) => k.startsWith(`${bossId}:`) || k === bossId);
}

export function getBossLanguageProgress(
  bossId: BossId,
  language: LanguageId,
  completedBossStages: string[],
): {
  stages: BossStage[];
  clearedCount: number;
  totalCount: number;
  bossHp: number;
  defeated: boolean;
  nextStage: BossStage;
} {
  const stages = getBossStages(bossId, language);
  const clearedCount = stages.filter((s) =>
    completedBossStages.includes(s.id),
  ).length;
  const totalCount = stages.length || 4;
  const bossHp = Math.max(0, 100 - Math.round((clearedCount / totalCount) * 100));
  const defeated = clearedCount >= totalCount;
  const nextStage =
    stages.find((s) => !completedBossStages.includes(s.id)) ||
    stages[stages.length - 1];
  return {
    stages,
    clearedCount,
    totalCount,
    bossHp,
    defeated,
    nextStage,
  };
}
