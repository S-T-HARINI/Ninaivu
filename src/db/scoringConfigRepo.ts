import { db } from './schema';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from '../engine/defaultConfig';
import type { ScoringConfig } from '../types/scoring';

export async function getActiveScoringConfig(): Promise<ScoringConfig> {
  const all = await db.scoringConfigs.orderBy('updatedAt').reverse().toArray();
  const latest = all[0];
  if (latest && latest.scaleMax === 100 && Array.isArray(latest.processNorms)) {
    return latest;
  }
  await db.scoringConfigs.put(DEFAULT_PROTOTYPE_SCORING_CONFIG);
  return DEFAULT_PROTOTYPE_SCORING_CONFIG;
}

export async function saveScoringConfig(config: ScoringConfig): Promise<ScoringConfig> {
  const next: ScoringConfig = {
    ...config,
    isValidated: false,
    updatedAt: Date.now(),
  };
  await db.scoringConfigs.put(next);
  return next;
}

export async function resetScoringConfigToDefault(): Promise<ScoringConfig> {
  const fresh: ScoringConfig = {
    ...DEFAULT_PROTOTYPE_SCORING_CONFIG,
    updatedAt: Date.now(),
  };
  await db.scoringConfigs.put(fresh);
  return fresh;
}
