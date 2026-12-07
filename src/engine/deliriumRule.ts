import type { FitnessCheckData } from '../types/assessment';

export function checkSuddenConfusionOverride(fitness?: FitnessCheckData): boolean {
  if (!fitness) return false;
  return fitness.alertUsualSelf === false;
}
