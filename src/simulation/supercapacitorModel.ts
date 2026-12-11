import { SystemAssumptions } from '../data/assumptions';
import { StorageUnitSpec, chargeStorageUnit, dischargeStorageUnit, computeSocPct } from './batteryModel';

export function getMainBatterySpec(assumptions: SystemAssumptions): StorageUnitSpec {
  return {
    capacityKwh: assumptions.mainBatteryCapacityKwh,
    minSocPct: assumptions.mainBatteryMinSocPct,
    maxSocPct: assumptions.mainBatteryMaxSocPct,
    chargeEff: assumptions.mainBatteryChargeEff,
    dischargeEff: assumptions.mainBatteryDischargeEff,
    maxChargeKw: assumptions.mainBatteryMaxChargeKw,
    maxDischargeKw: assumptions.mainBatteryMaxDischargeKw
  };
}

export function getSupercapSpec(assumptions: SystemAssumptions): StorageUnitSpec {
  return {
    capacityKwh: assumptions.supercapCapacityKwh,
    minSocPct: assumptions.supercapMinSocPct,
    maxSocPct: assumptions.supercapMaxSocPct,
    chargeEff: assumptions.supercapChargeEff,
    dischargeEff: assumptions.supercapDischargeEff,
    maxChargeKw: assumptions.supercapMaxChargeKw,
    maxDischargeKw: assumptions.supercapMaxDischargeKw
  };
}

export { chargeStorageUnit, dischargeStorageUnit, computeSocPct };
