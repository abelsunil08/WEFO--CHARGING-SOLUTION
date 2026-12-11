import { SystemAssumptions, WeatherMode } from '../data/assumptions';
import { BusStopData } from '../data/sampleStops';
import { computeSegmentEnergyDemand } from './energyModel';
import { computeWirelessTransfer } from './wirelessChargingModel';
import { clamp, safeDivide } from './validation';

export interface PlannerWeights {
  waitingTime: number;
  passengerCrowd: number;
  uphillGradient: number;
  nextSegmentDemand: number;
  solarAvailability: number;
  downhillRegenOpp: number;
}

export const DEFAULT_PLANNER_WEIGHTS: PlannerWeights = {
  waitingTime: 0.2,
  passengerCrowd: 0.15,
  uphillGradient: 0.2,
  nextSegmentDemand: 0.25,
  solarAvailability: 0.1,
  downhillRegenOpp: 0.1
};

export type PriorityBand =
  | 'HIGH PRIORITY'
  | 'MEDIUM PRIORITY'
  | 'LOW PRIORITY'
  | 'NOT RECOMMENDED';

export interface PlannerGlobalInputs {
  weather: WeatherMode;
  chargerPowerKw: number;
  wirelessEfficiency: number;
  batterySocPct: number;
  supercapSocPct: number;
}

export interface EvaluatedStop {
  stop: BusStopData;
  normalized: { W: number; P: number; G: number; D: number; S: number; R: number };
  contributions: { W: number; P: number; G: number; D: number; S: number; R: number };
  nextSegmentDemandKwh: number;
  priorityScore: number;
  priorityBand: PriorityBand;
  recommendedCharger: boolean;
  recommendedChargingTimeSec: number;
  estimatedEnergyDeliveredKwh: number;
  estimatedSolarContributionKwh: number;
  estimatedDownhillRecoveryKwh: number;
  reason: string;
  criticalDemandFlag: boolean;
}

export interface PlannerSummary {
  evaluatedStops: EvaluatedStop[];
  recommendedStopCount: number;
  totalEstimatedChargingKwh: number;
  estimatedChargerUtilizationPct: number;
  estimatedRenewableContributionPct: number;
  estimatedDownhillRecoveryKwh: number;
  totalRouteDemandKwh: number;
  energyDemandCoveragePct: number;
}

export function evaluateChargingStops(
  stops: BusStopData[],
  weights: PlannerWeights,
  globalInputs: PlannerGlobalInputs,
  assumptions: SystemAssumptions
): PlannerSummary {
  const weatherFactor = assumptions.weatherSolarFactors[globalInputs.weather];
  const weightSum =
    weights.waitingTime +
    weights.passengerCrowd +
    weights.uphillGradient +
    weights.nextSegmentDemand +
    weights.solarAvailability +
    weights.downhillRegenOpp;

  const normWeight = (w: number) => safeDivide(w, weightSum > 0 ? weightSum : 1, 0);

  const segmentDemands = stops.map((s) => {
    if (s.distanceToNextKm <= 0) return 0;
    const seg = computeSegmentEnergyDemand(
      {
        distanceKm: s.distanceToNextKm,
        gradientPct: s.gradientToNextPct,
        speedKmh: 34,
        passengerCount: s.passengerCount,
        weather: globalInputs.weather
      },
      assumptions
    );
    return seg.totalPropulsionDemandKwh;
  });

  const maxDemand = Math.max(10, ...segmentDemands);

  const evaluatedStops: EvaluatedStop[] = stops.map((stop, idx) => {
    const nextDemand = segmentDemands[idx];

    const W = clamp(stop.waitingTimeSec / 140, 0, 1);
    const P = clamp(stop.passengerCount / 45, 0, 1);
    const G = clamp(Math.max(0, stop.gradientToNextPct) / 8.5, 0, 1);
    const D = clamp(nextDemand / maxDemand, 0, 1);
    const S = clamp(stop.solarAvailabilityFactor * weatherFactor, 0, 1);
    const R =
      stop.gradientToNextPct < -2
        ? clamp(0.15 * (1 - stop.downhillRegenAfterNext), 0, 1)
        : clamp(1 - stop.downhillRegenAfterNext * 0.5, 0, 1);

    const contributions = {
      W: 100 * normWeight(weights.waitingTime) * W,
      P: 100 * normWeight(weights.passengerCrowd) * P,
      G: 100 * normWeight(weights.uphillGradient) * G,
      D: 100 * normWeight(weights.nextSegmentDemand) * D,
      S: 100 * normWeight(weights.solarAvailability) * S,
      R: 100 * normWeight(weights.downhillRegenOpp) * R
    };

    const lowSocUrgency = globalInputs.batterySocPct < 35 ? 6 : 0;
    const rawScore =
      contributions.W +
      contributions.P +
      contributions.G +
      contributions.D +
      contributions.S +
      contributions.R +
      (nextDemand > 0 ? lowSocUrgency : 0);

    const priorityScore = clamp(rawScore, 0, 100);

    let priorityBand: PriorityBand = 'NOT RECOMMENDED';
    if (stop.distanceToNextKm === 0) {
      priorityBand = priorityScore >= 52 ? 'MEDIUM PRIORITY' : 'LOW PRIORITY';
    } else if (stop.gradientToNextPct < -3.5) {
      priorityBand = 'NOT RECOMMENDED';
    } else if (priorityScore >= 60) {
      priorityBand = 'HIGH PRIORITY';
    } else if (priorityScore >= 44) {
      priorityBand = 'MEDIUM PRIORITY';
    } else if (priorityScore >= 30) {
      priorityBand = 'LOW PRIORITY';
    } else {
      priorityBand = 'NOT RECOMMENDED';
    }

    const recommendedCharger =
      priorityBand === 'HIGH PRIORITY' || priorityBand === 'MEDIUM PRIORITY';

    const effectiveStationaryAvailableKwh = stop.stationaryBatteryKwh * (0.5 + 0.5 * weatherFactor);

    const wirelessResult = computeWirelessTransfer(
      {
        chargerPowerKw: globalInputs.chargerPowerKw,
        wirelessEfficiency: globalInputs.wirelessEfficiency,
        powerElectronicsEff: assumptions.powerElectronicsEff,
        availableDwellTimeSec: stop.boardingDurationSec,
        requestedChargingTimeSec: recommendedCharger ? stop.boardingDurationSec : 0,
        coilAirGapCm: 20,
        isAligned: true,
        isStopEnabled: recommendedCharger,
        stationaryAvailableKwh: effectiveStationaryAvailableKwh
      },
      assumptions
    );

    const estimatedSolarContributionKwh =
      assumptions.solarArrayPowerKw *
      assumptions.solarPerformanceRatio *
      weatherFactor *
      stop.solarAvailabilityFactor *
      0.35;

    const estimatedDownhillRecoveryKwh =
      stop.gradientToNextPct < 0
        ? ((assumptions.emptyBusMassKg + stop.passengerCount * assumptions.avgPassengerMassKg) *
            9.81 *
            Math.abs(stop.distanceToNextKm * 1000 * (stop.gradientToNextPct / 100)) *
            assumptions.regenRecoveryEff) /
          3_600_000
        : 0;

    const reason = buildRecommendationReason(stop, priorityBand, nextDemand, weatherFactor);

    return {
      stop,
      normalized: { W, P, G, D, S, R },
      contributions,
      nextSegmentDemandKwh: nextDemand,
      priorityScore,
      priorityBand,
      recommendedCharger,
      recommendedChargingTimeSec: wirelessResult.effectiveChargingTimeSec,
      estimatedEnergyDeliveredKwh: wirelessResult.receivedEnergyKwh,
      estimatedSolarContributionKwh,
      estimatedDownhillRecoveryKwh,
      reason,
      criticalDemandFlag: nextDemand > maxDemand * 0.72 || stop.gradientToNextPct >= 6.5
    };
  });

  const recommendedStops = evaluatedStops.filter((e) => e.recommendedCharger);
  const totalEstimatedChargingKwh = recommendedStops.reduce(
    (sum, s) => sum + s.estimatedEnergyDeliveredKwh,
    0
  );
  const totalRouteDemandKwh = evaluatedStops.reduce((sum, s) => sum + s.nextSegmentDemandKwh, 0);
  const estimatedDownhillRecoveryKwh = evaluatedStops.reduce(
    (sum, s) => sum + s.estimatedDownhillRecoveryKwh,
    0
  );
  const totalSolarAmongChargers = recommendedStops.reduce(
    (sum, s) => sum + s.estimatedSolarContributionKwh,
    0
  );

  return {
    evaluatedStops,
    recommendedStopCount: recommendedStops.length,
    totalEstimatedChargingKwh,
    estimatedChargerUtilizationPct: clamp(
      (recommendedStops.length / Math.max(1, stops.length)) * 100,
      0,
      100
    ),
    estimatedRenewableContributionPct: clamp(
      safeDivide(totalSolarAmongChargers, Math.max(0.1, totalEstimatedChargingKwh), 0) * 100,
      0,
      100
    ),
    estimatedDownhillRecoveryKwh,
    totalRouteDemandKwh,
    energyDemandCoveragePct: clamp(
      safeDivide(
        totalEstimatedChargingKwh + estimatedDownhillRecoveryKwh,
        Math.max(0.1, totalRouteDemandKwh),
        0
      ) * 100,
      0,
      150
    )
  };
}

function buildRecommendationReason(
  stop: BusStopData,
  band: PriorityBand,
  nextDemandKwh: number,
  weatherFactor: number
): string {
  if (stop.gradientToNextPct < -3.5) {
    return `${stop.name} is not recommended because the next segment is a steep downhill descent (${stop.gradientToNextPct.toFixed(1)}%) where regenerative braking is expected to recover energy without stationary charger investment.`;
  }
  if (band === 'HIGH PRIORITY') {
    return `${stop.name} is recommended because the next segment requires ${nextDemandKwh.toFixed(1)} kWh (${stop.gradientToNextPct.toFixed(1)}% grade), passenger dwell time (${stop.boardingDurationSec}s) provides a practical charging window, and local stationary supply is available (${Math.round(weatherFactor * 100)}% solar factor).`;
  }
  if (band === 'MEDIUM PRIORITY') {
    return `${stop.name} provides a useful secondary buffer opportunity (${stop.boardingDurationSec}s dwell, ${stop.passengerCount} passengers) ahead of ${nextDemandKwh.toFixed(1)} kWh segment demand.`;
  }
  if (band === 'LOW PRIORITY') {
    return `${stop.name} has limited dwell duration (${stop.boardingDurationSec}s) or moderate outgoing demand (${nextDemandKwh.toFixed(1)} kWh); selective deployment prioritizes higher-impact stops.`;
  }
  return `${stop.name} does not justify dedicated wireless infrastructure given low dwell time and lower outgoing energy priority.`;
}
