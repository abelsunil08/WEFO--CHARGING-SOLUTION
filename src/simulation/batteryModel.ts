import { clamp, safeDivide } from './validation';

export interface StorageUnitSpec {
  capacityKwh: number;
  minSocPct: number;
  maxSocPct: number;
  chargeEff: number;
  dischargeEff: number;
  maxChargeKw: number;
  maxDischargeKw: number;
}

export interface StorageTransferResult {
  requestedKwh: number;
  storedDeltaKwh: number;
  externalFlowKwh: number;
  lossKwh: number;
  nextStoredKwh: number;
  nextSocPct: number;
  limitedByCapacity: boolean;
  limitedByPower: boolean;
}

export function computeSocPct(storedKwh: number, capacityKwh: number): number {
  return clamp(safeDivide(storedKwh, capacityKwh, 0) * 100, 0, 100);
}

export function chargeStorageUnit(
  currentStoredKwh: number,
  incomingInputKwh: number,
  dtHours: number,
  spec: StorageUnitSpec
): StorageTransferResult {
  const safeInput = Math.max(0, incomingInputKwh);
  const maxByPowerInputKwh = Math.max(0, spec.maxChargeKw * Math.max(dtHours, 1 / 3600));
  const cappedInputKwh = Math.min(safeInput, maxByPowerInputKwh);
  const limitedByPower = safeInput > maxByPowerInputKwh + 1e-6;

  const maxAllowedStoredKwh = (spec.maxSocPct / 100) * spec.capacityKwh;
  const availableHeadroomKwh = Math.max(0, maxAllowedStoredKwh - currentStoredKwh);

  const potentialStoredGainKwh = cappedInputKwh * spec.chargeEff;
  const actualStoredGainKwh = Math.min(potentialStoredGainKwh, availableHeadroomKwh);
  const limitedByCapacity = potentialStoredGainKwh > availableHeadroomKwh + 1e-6;

  const actualInputUsedKwh = safeDivide(actualStoredGainKwh, spec.chargeEff, 0);
  const lossKwh = Math.max(0, actualInputUsedKwh - actualStoredGainKwh);
  const nextStoredKwh = clamp(currentStoredKwh + actualStoredGainKwh, 0, spec.capacityKwh);

  return {
    requestedKwh: safeInput,
    storedDeltaKwh: actualStoredGainKwh,
    externalFlowKwh: actualInputUsedKwh,
    lossKwh,
    nextStoredKwh,
    nextSocPct: computeSocPct(nextStoredKwh, spec.capacityKwh),
    limitedByCapacity,
    limitedByPower
  };
}

export function dischargeStorageUnit(
  currentStoredKwh: number,
  requiredOutputKwh: number,
  dtHours: number,
  spec: StorageUnitSpec
): StorageTransferResult {
  const safeOutput = Math.max(0, requiredOutputKwh);
  const maxByPowerOutputKwh = Math.max(0, spec.maxDischargeKw * Math.max(dtHours, 1 / 3600));
  const cappedOutputKwh = Math.min(safeOutput, maxByPowerOutputKwh);
  const limitedByPower = safeOutput > maxByPowerOutputKwh + 1e-6;

  const minAllowedStoredKwh = (spec.minSocPct / 100) * spec.capacityKwh;
  const availableStoredKwh = Math.max(0, currentStoredKwh - minAllowedStoredKwh);

  const maxDeliverableOutputKwh = availableStoredKwh * spec.dischargeEff;
  const actualDeliveredOutputKwh = Math.min(cappedOutputKwh, maxDeliverableOutputKwh);
  const limitedByCapacity = cappedOutputKwh > maxDeliverableOutputKwh + 1e-6;

  const storedRemovedKwh = safeDivide(actualDeliveredOutputKwh, spec.dischargeEff, 0);
  const lossKwh = Math.max(0, storedRemovedKwh - actualDeliveredOutputKwh);
  const nextStoredKwh = clamp(currentStoredKwh - storedRemovedKwh, 0, spec.capacityKwh);

  return {
    requestedKwh: safeOutput,
    storedDeltaKwh: -storedRemovedKwh,
    externalFlowKwh: actualDeliveredOutputKwh,
    lossKwh,
    nextStoredKwh,
    nextSocPct: computeSocPct(nextStoredKwh, spec.capacityKwh),
    limitedByCapacity,
    limitedByPower
  };
}
