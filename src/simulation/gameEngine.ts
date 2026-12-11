import { clamp, safeDivide } from './validation';
import { WeatherMode } from '../data/assumptions';

export interface GameMetricsInput {
  distanceCompletedKm: number;
  totalRouteKm: number;
  energyConsumedKwh: number;
  wirelessEnergyUsedKwh: number;
  renewableContributionKwh: number;
  regenRecoveredKwh: number;
  potentialRegenAvailableKwh: number;
  chargersActivatedCount: number;
  totalStopsCount: number;
  finalBatterySocPct: number;
  initialBatterySocPct: number;
  weatherMode: WeatherMode;
  completedRoute: boolean;
}

export interface GameScoreBreakdown {
  journeyEfficiency: number;
  renewableUtilization: number;
  regenerationUtilization: number;
  chargingStopEfficiency: number;
  batteryConservation: number;
  finalScore: number;
  achievements: string[];
}

export function computeGameScore(input: GameMetricsInput): GameScoreBreakdown {
  const progressRatio = clamp(safeDivide(input.distanceCompletedKm, input.totalRouteKm, 0), 0, 1);

  const kwhPerKm = safeDivide(input.energyConsumedKwh, Math.max(0.5, input.distanceCompletedKm), 2.5);
  const rawEfficiency = clamp(1 - (kwhPerKm - 0.9) / 2.2, 0.1, 1);
  const journeyEfficiency = rawEfficiency * progressRatio;

  const renewableUtilization = clamp(
    safeDivide(input.renewableContributionKwh, Math.max(1, input.wirelessEnergyUsedKwh), 0.5),
    0,
    1
  );

  const regenerationUtilization = clamp(
    safeDivide(input.regenRecoveredKwh, Math.max(0.5, input.potentialRegenAvailableKwh), 0),
    0,
    1
  );

  const stopRatio = safeDivide(input.chargersActivatedCount, Math.max(1, input.totalStopsCount), 0.5);
  const chargingStopEfficiency =
    input.chargersActivatedCount === 0
      ? 0.2
      : stopRatio <= 0.55
      ? 1.0
      : clamp(1 - (stopRatio - 0.55) * 1.4, 0.15, 1);

  const batteryConservation = clamp(
    (input.finalBatterySocPct - 15) / Math.max(10, input.initialBatterySocPct - 15),
    0,
    1
  );

  const rawScore =
    100 *
    (0.3 * journeyEfficiency +
      0.2 * renewableUtilization +
      0.2 * regenerationUtilization +
      0.15 * chargingStopEfficiency +
      0.15 * batteryConservation);

  const finalScore = Math.round(clamp(rawScore, 0, 100));

  const achievements: string[] = [];
  if (finalScore >= 75 && input.completedRoute) achievements.push('ENERGY MASTER');
  if (input.chargersActivatedCount > 0 && input.chargersActivatedCount <= 4 && input.completedRoute) {
    achievements.push('SMART STOP PLANNER');
  }
  if (
    (input.weatherMode === 'heavy_monsoon' || input.weatherMode === 'light_rain') &&
    input.completedRoute
  ) {
    achievements.push('MONSOON SURVIVOR');
  }
  if (regenerationUtilization >= 0.65 && input.regenRecoveredKwh >= 3) {
    achievements.push('REGENERATION EXPERT');
  }

  return {
    journeyEfficiency,
    renewableUtilization,
    regenerationUtilization,
    chargingStopEfficiency,
    batteryConservation,
    finalScore,
    achievements
  };
}
