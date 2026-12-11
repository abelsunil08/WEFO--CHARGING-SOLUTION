import { SystemAssumptions } from '../data/assumptions';
import { clamp } from './validation';

export interface WirelessTransferParams {
  chargerPowerKw: number;
  wirelessEfficiency: number;
  powerElectronicsEff: number;
  availableDwellTimeSec: number;
  requestedChargingTimeSec: number;
  coilAirGapCm: number;
  isAligned: boolean;
  isStopEnabled: boolean;
  stationaryAvailableKwh: number;
}

export interface WirelessTransferResult {
  active: boolean;
  effectiveChargingTimeSec: number;
  transmittedPowerKw: number;
  receivedPowerKw: number;
  transmittedEnergyKwh: number;
  receivedEnergyKwh: number;
  wirelessLossKwh: number;
  powerElectronicsLossKwh: number;
  totalTransferLossKwh: number;
  effectiveEfficiency: number;
  reasonIfInactive?: string;
}

export function computeWirelessTransfer(
  params: WirelessTransferParams,
  assumptions: SystemAssumptions
): WirelessTransferResult {
  if (!params.isStopEnabled) {
    return emptyWirelessResult('Charging disabled at this stop.');
  }
  if (!params.isAligned) {
    return emptyWirelessResult('Bus receiver coil not aligned over ground transmission coil.');
  }
  if (params.stationaryAvailableKwh <= 0.1) {
    return emptyWirelessResult('Stationary second-life buffer depleted.');
  }

  const effectiveChargingTimeSec = clamp(
    Math.min(params.requestedChargingTimeSec, params.availableDwellTimeSec),
    0,
    params.availableDwellTimeSec
  );

  if (effectiveChargingTimeSec <= 0) {
    return emptyWirelessResult('Zero available dwell time.');
  }

  const gapMid = (assumptions.coilAirGapCmMin + assumptions.coilAirGapCmMax) / 2;
  const gapPenalty = Math.max(0, (params.coilAirGapCm - gapMid) * 0.004);
  const effectiveCouplingEff = clamp(params.wirelessEfficiency - gapPenalty, 0.55, 0.93);
  const combinedEff = effectiveCouplingEff * clamp(params.powerElectronicsEff, 0.85, 0.99);

  const maxEnergyFromStationaryKwh = params.stationaryAvailableKwh;
  const nominalTransmittedKwh = (params.chargerPowerKw * effectiveChargingTimeSec) / 3600;
  const transmittedEnergyKwh = Math.min(nominalTransmittedKwh, maxEnergyFromStationaryKwh);

  const receivedEnergyKwh = transmittedEnergyKwh * combinedEff;
  const afterCoilKwh = transmittedEnergyKwh * effectiveCouplingEff;
  const wirelessLossKwh = Math.max(0, transmittedEnergyKwh - afterCoilKwh);
  const powerElectronicsLossKwh = Math.max(0, afterCoilKwh - receivedEnergyKwh);

  const timeHours = effectiveChargingTimeSec / 3600;
  const transmittedPowerKw = timeHours > 0 ? transmittedEnergyKwh / timeHours : 0;
  const receivedPowerKw = timeHours > 0 ? receivedEnergyKwh / timeHours : 0;

  return {
    active: true,
    effectiveChargingTimeSec,
    transmittedPowerKw,
    receivedPowerKw,
    transmittedEnergyKwh,
    receivedEnergyKwh,
    wirelessLossKwh,
    powerElectronicsLossKwh,
    totalTransferLossKwh: wirelessLossKwh + powerElectronicsLossKwh,
    effectiveEfficiency: combinedEff
  };
}

function emptyWirelessResult(reason: string): WirelessTransferResult {
  return {
    active: false,
    effectiveChargingTimeSec: 0,
    transmittedPowerKw: 0,
    receivedPowerKw: 0,
    transmittedEnergyKwh: 0,
    receivedEnergyKwh: 0,
    wirelessLossKwh: 0,
    powerElectronicsLossKwh: 0,
    totalTransferLossKwh: 0,
    effectiveEfficiency: 0,
    reasonIfInactive: reason
  };
}
