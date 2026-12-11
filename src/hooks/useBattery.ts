import { useState, useCallback } from 'react';
import { DEFAULT_ASSUMPTIONS, SystemAssumptions } from '../data/assumptions';
import {
  DEFAULT_ALLOCATION_POLICY,
  AllocationPolicy,
  HybridStorageState,
  allocateWirelessEnergy,
  allocateRegenEnergy,
  allocatePropulsionLoad
} from '../simulation/energyController';
import { computeSocPct } from '../simulation/batteryModel';

export function useBattery(
  initialBatteryPct = 76,
  initialSupercapPct = 62,
  assumptions: SystemAssumptions = DEFAULT_ASSUMPTIONS
) {
  const [storage, setStorage] = useState<HybridStorageState>({
    batteryKwh: (initialBatteryPct / 100) * assumptions.mainBatteryCapacityKwh,
    supercapKwh: (initialSupercapPct / 100) * assumptions.supercapCapacityKwh
  });
  const [policy, setPolicy] = useState<AllocationPolicy>(DEFAULT_ALLOCATION_POLICY);
  const [lastControllerNote, setLastControllerNote] = useState<string>(
    'Hybrid controller initialized: supercapacitor handles rapid transients; main battery handles sustained range.'
  );

  const applyWireless = useCallback(
    (receivedKwh: number, dtHours: number) => {
      const res = allocateWirelessEnergy(storage, receivedKwh, dtHours, policy, assumptions);
      setStorage(res.nextState);
      setLastControllerNote(res.controllerNote);
      return res;
    },
    [storage, policy, assumptions]
  );

  const applyRegen = useCallback(
    (regenKwh: number, dtHours: number) => {
      const res = allocateRegenEnergy(storage, regenKwh, dtHours, policy, assumptions);
      setStorage(res.nextState);
      setLastControllerNote(res.controllerNote);
      return res;
    },
    [storage, policy, assumptions]
  );

  const applyPropulsion = useCallback(
    (demandKwh: number, isHighPower: boolean, dtHours: number) => {
      const res = allocatePropulsionLoad(
        storage,
        demandKwh,
        isHighPower,
        dtHours,
        policy,
        assumptions
      );
      setStorage(res.nextState);
      setLastControllerNote(res.controllerNote);
      return res;
    },
    [storage, policy, assumptions]
  );

  const resetStorage = useCallback(
    (batPct = initialBatteryPct, scPct = initialSupercapPct) => {
      setStorage({
        batteryKwh: (batPct / 100) * assumptions.mainBatteryCapacityKwh,
        supercapKwh: (scPct / 100) * assumptions.supercapCapacityKwh
      });
      setLastControllerNote(
        `Hybrid controller reset: Battery ${batPct}% and Supercapacitor ${scPct}% restored.`
      );
    },
    [assumptions, initialBatteryPct, initialSupercapPct]
  );

  return {
    storage,
    setStorage,
    batterySocPct: computeSocPct(storage.batteryKwh, assumptions.mainBatteryCapacityKwh),
    supercapSocPct: computeSocPct(storage.supercapKwh, assumptions.supercapCapacityKwh),
    policy,
    setPolicy,
    lastControllerNote,
    applyWireless,
    applyRegen,
    applyPropulsion,
    resetStorage
  };
}
