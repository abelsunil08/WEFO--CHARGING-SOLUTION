import { SystemAssumptions } from '../data/assumptions';
import {
  chargeStorageUnit,
  dischargeStorageUnit,
  getMainBatterySpec,
  getSupercapSpec
} from './supercapacitorModel';
import { clamp } from './validation';

export interface AllocationPolicy {
  wirelessToSupercapRatio: number;
  regenToSupercapFirst: boolean;
  supercapPeakAssistPct: number;
  allowSupercapTopUpBattery: boolean;
}

export const DEFAULT_ALLOCATION_POLICY: AllocationPolicy = {
  wirelessToSupercapRatio: 0.65,
  regenToSupercapFirst: true,
  supercapPeakAssistPct: 22,
  allowSupercapTopUpBattery: true
};

export interface HybridStorageState {
  batteryKwh: number;
  supercapKwh: number;
}

export interface AllocationStepResult {
  nextState: HybridStorageState;
  batteryAddedKwh: number;
  supercapAddedKwh: number;
  batteryUsedKwh: number;
  supercapUsedKwh: number;
  storageLossKwh: number;
  unabsorbedKwh: number;
  unmetDemandKwh: number;
  controllerNote: string;
}

export function allocateWirelessEnergy(
  state: HybridStorageState,
  receivedWirelessKwh: number,
  dtHours: number,
  policy: AllocationPolicy,
  assumptions: SystemAssumptions
): AllocationStepResult {
  const scSpec = getSupercapSpec(assumptions);
  const batSpec = getMainBatterySpec(assumptions);

  const scShare = clamp(policy.wirelessToSupercapRatio, 0, 1);
  const targetScInput = receivedWirelessKwh * scShare;
  const targetBatInput = receivedWirelessKwh * (1 - scShare);

  const scRes = chargeStorageUnit(state.supercapKwh, targetScInput, dtHours, scSpec);
  const leftoverFromSc = Math.max(0, targetScInput - scRes.externalFlowKwh);

  const batRes = chargeStorageUnit(
    state.batteryKwh,
    targetBatInput + leftoverFromSc,
    dtHours,
    batSpec
  );

  const totalUsed = scRes.externalFlowKwh + batRes.externalFlowKwh;
  const unabsorbedKwh = Math.max(0, receivedWirelessKwh - totalUsed);

  return {
    nextState: {
      batteryKwh: batRes.nextStoredKwh,
      supercapKwh: scRes.nextStoredKwh
    },
    batteryAddedKwh: batRes.storedDeltaKwh,
    supercapAddedKwh: scRes.storedDeltaKwh,
    batteryUsedKwh: 0,
    supercapUsedKwh: 0,
    storageLossKwh: scRes.lossKwh + batRes.lossKwh,
    unabsorbedKwh,
    unmetDemandKwh: 0,
    controllerNote:
      leftoverFromSc > 0.01
        ? 'Supercapacitor reached high SOC limit; controller routed surplus wireless energy to main battery.'
        : 'Wireless energy split between supercapacitor (peak buffer) and main battery per configured policy.'
  };
}

export function allocateRegenEnergy(
  state: HybridStorageState,
  regenElectricalKwh: number,
  dtHours: number,
  policy: AllocationPolicy,
  assumptions: SystemAssumptions
): AllocationStepResult {
  const scSpec = getSupercapSpec(assumptions);
  const batSpec = getMainBatterySpec(assumptions);

  let scKwh = state.supercapKwh;
  let batKwh = state.batteryKwh;
  let scAdded = 0;
  let batAdded = 0;
  let losses = 0;
  let remaining = Math.max(0, regenElectricalKwh);

  if (policy.regenToSupercapFirst) {
    const scRes = chargeStorageUnit(scKwh, remaining, dtHours, scSpec);
    scKwh = scRes.nextStoredKwh;
    scAdded += scRes.storedDeltaKwh;
    losses += scRes.lossKwh;
    remaining = Math.max(0, remaining - scRes.externalFlowKwh);

    if (remaining > 0.001) {
      const batRes = chargeStorageUnit(batKwh, remaining, dtHours, batSpec);
      batKwh = batRes.nextStoredKwh;
      batAdded += batRes.storedDeltaKwh;
      losses += batRes.lossKwh;
      remaining = Math.max(0, remaining - batRes.externalFlowKwh);
    }
  } else {
    const batRes = chargeStorageUnit(batKwh, remaining * 0.5, dtHours, batSpec);
    const scRes = chargeStorageUnit(scKwh, remaining * 0.5, dtHours, scSpec);
    batKwh = batRes.nextStoredKwh;
    scKwh = scRes.nextStoredKwh;
    batAdded = batRes.storedDeltaKwh;
    scAdded = scRes.storedDeltaKwh;
    losses = batRes.lossKwh + scRes.lossKwh;
    remaining = Math.max(0, remaining - batRes.externalFlowKwh - scRes.externalFlowKwh);
  }

  return {
    nextState: { batteryKwh: batKwh, supercapKwh: scKwh },
    batteryAddedKwh: batAdded,
    supercapAddedKwh: scAdded,
    batteryUsedKwh: 0,
    supercapUsedKwh: 0,
    storageLossKwh: losses,
    unabsorbedKwh: remaining,
    unmetDemandKwh: 0,
    controllerNote:
      remaining > 0.01
        ? 'Storage limits reached; excess regenerative energy dissipated via mechanical friction brakes.'
        : 'Supercapacitor absorbed high-power regenerative pulse; overflow routed to main battery when within limits.'
  };
}

export function allocatePropulsionLoad(
  state: HybridStorageState,
  demandKwh: number,
  isHighPowerDemand: boolean,
  dtHours: number,
  policy: AllocationPolicy,
  assumptions: SystemAssumptions
): AllocationStepResult {
  const scSpec = getSupercapSpec(assumptions);
  const batSpec = getMainBatterySpec(assumptions);

  const scSocPct = (state.supercapKwh / scSpec.capacityKwh) * 100;
  let remainingDemand = Math.max(0, demandKwh);
  let scKwh = state.supercapKwh;
  let batKwh = state.batteryKwh;
  let scUsed = 0;
  let batUsed = 0;
  let losses = 0;

  if (scSocPct > policy.supercapPeakAssistPct) {
    const scTargetShare = isHighPowerDemand ? 0.42 : 0.2;
    const scRes = dischargeStorageUnit(scKwh, remainingDemand * scTargetShare, dtHours, scSpec);
    scKwh = scRes.nextStoredKwh;
    scUsed = scRes.externalFlowKwh;
    losses += scRes.lossKwh;
    remainingDemand = Math.max(0, remainingDemand - scRes.externalFlowKwh);
  }

  if (remainingDemand > 0.001) {
    const batRes = dischargeStorageUnit(batKwh, remainingDemand, dtHours, batSpec);
    batKwh = batRes.nextStoredKwh;
    batUsed = batRes.externalFlowKwh;
    losses += batRes.lossKwh;
    remainingDemand = Math.max(0, remainingDemand - batRes.externalFlowKwh);
  }

  return {
    nextState: { batteryKwh: batKwh, supercapKwh: scKwh },
    batteryAddedKwh: 0,
    supercapAddedKwh: 0,
    batteryUsedKwh: batUsed,
    supercapUsedKwh: scUsed,
    storageLossKwh: losses,
    unabsorbedKwh: 0,
    unmetDemandKwh: remainingDemand,
    controllerNote: isHighPowerDemand
      ? 'High-power uphill/acceleration event: supercapacitor shaved peak current from main battery.'
      : 'Sustained cruising propulsion drawn primarily from main battery.'
  };
}
