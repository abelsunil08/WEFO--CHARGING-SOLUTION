import { SystemAssumptions, WeatherMode } from '../data/assumptions';
import { clamp } from './validation';

const GRAVITY = 9.81;
const AIR_DENSITY = 1.18;

export interface SegmentEnergyInput {
  distanceKm: number;
  gradientPct: number;
  speedKmh: number;
  passengerCount: number;
  weather: WeatherMode;
}

export interface SegmentEnergyBreakdown {
  totalMassKg: number;
  elevationChangeM: number;
  uphillPotentialEnergyKwh: number;
  rollingResistanceKwh: number;
  aeroDragKwh: number;
  auxiliaryLoadKwh: number;
  drivetrainLossKwh: number;
  totalPropulsionDemandKwh: number;
  travelTimeHours: number;
}

export function computeTotalBusMassKg(
  passengerCount: number,
  assumptions: SystemAssumptions
): number {
  const pax = clamp(passengerCount, 0, assumptions.maxPassengers);
  return assumptions.emptyBusMassKg + pax * assumptions.avgPassengerMassKg;
}

export function computeSegmentEnergyDemand(
  input: SegmentEnergyInput,
  assumptions: SystemAssumptions
): SegmentEnergyBreakdown {
  const totalMassKg = computeTotalBusMassKg(input.passengerCount, assumptions);
  const distanceM = Math.max(0.001, input.distanceKm * 1000);
  const speedMs = clamp(input.speedKmh / 3.6, 2, 25);
  const travelTimeHours = input.distanceKm / Math.max(input.speedKmh, 5);

  const slopeRatio = input.gradientPct / 100;
  const elevationChangeM = distanceM * slopeRatio;
  const cosTheta = 1 / Math.sqrt(1 + slopeRatio * slopeRatio);

  const rollingForceN = totalMassKg * GRAVITY * assumptions.rollingResistanceCoeff * cosTheta;
  const aeroForceN =
    0.5 * AIR_DENSITY * assumptions.dragCoefficient * assumptions.frontalAreaM2 * speedMs * speedMs;

  const rollingResistanceKwh = (rollingForceN * distanceM) / 3_600_000;
  const aeroDragKwh = (aeroForceN * distanceM) / 3_600_000;

  const weatherAuxMultiplier =
    input.weather === 'heavy_monsoon'
      ? 1.25
      : input.weather === 'light_rain'
      ? 1.15
      : input.weather === 'cloudy'
      ? 1.05
      : 1.0;

  const auxiliaryLoadKwh = assumptions.auxiliaryLoadKw * weatherAuxMultiplier * travelTimeHours;

  const climbPotentialWheelKwh =
    elevationChangeM > 0 ? (totalMassKg * GRAVITY * elevationChangeM) / 3_600_000 : 0;

  const uphillPotentialEnergyKwh = climbPotentialWheelKwh / assumptions.drivetrainEff;

  const downhillAssistKwh =
    elevationChangeM < 0 ? (totalMassKg * GRAVITY * Math.abs(elevationChangeM)) / 3_600_000 : 0;

  const netWheelTractionKwh = Math.max(
    0,
    climbPotentialWheelKwh + rollingResistanceKwh + aeroDragKwh - downhillAssistKwh
  );

  const electricalTractionKwh = netWheelTractionKwh / assumptions.drivetrainEff;
  const drivetrainLossKwh = Math.max(0, electricalTractionKwh - netWheelTractionKwh);
  const totalPropulsionDemandKwh = electricalTractionKwh + auxiliaryLoadKwh;

  return {
    totalMassKg,
    elevationChangeM,
    uphillPotentialEnergyKwh,
    rollingResistanceKwh,
    aeroDragKwh,
    auxiliaryLoadKwh,
    drivetrainLossKwh,
    totalPropulsionDemandKwh,
    travelTimeHours
  };
}
