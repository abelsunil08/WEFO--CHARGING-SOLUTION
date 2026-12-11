export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value) || !Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function safeDivide(numerator: number, denominator: number, fallback = 0): number {
  if (denominator === 0 || Number.isNaN(denominator) || !Number.isFinite(denominator)) {
    return fallback;
  }
  return numerator / denominator;
}

export interface EnergyConservationCheck {
  eInitialKwh: number;
  eWirelessKwh: number;
  eRecoveredKwh: number;
  eConsumedKwh: number;
  eLossesKwh: number;
  eExpectedFinalKwh: number;
  eActualFinalKwh: number;
  residualKwh: number;
  isConserved: boolean;
}

export function verifyEnergyConservation(
  eInitialKwh: number,
  eWirelessKwh: number,
  eRecoveredKwh: number,
  eConsumedKwh: number,
  eLossesKwh: number,
  eActualFinalKwh: number,
  toleranceKwh = 0.05
): EnergyConservationCheck {
  const eExpectedFinalKwh =
    eInitialKwh + eWirelessKwh + eRecoveredKwh - eConsumedKwh - eLossesKwh;
  const residualKwh = Math.abs(eActualFinalKwh - eExpectedFinalKwh);

  return {
    eInitialKwh,
    eWirelessKwh,
    eRecoveredKwh,
    eConsumedKwh,
    eLossesKwh,
    eExpectedFinalKwh,
    eActualFinalKwh,
    residualKwh,
    isConserved: residualKwh <= toleranceKwh
  };
}
