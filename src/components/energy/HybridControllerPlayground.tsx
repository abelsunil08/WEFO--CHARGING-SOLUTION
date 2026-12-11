import React from 'react';
import { DEFAULT_ASSUMPTIONS } from '../../data/assumptions';
import { useBattery } from '../../hooks/useBattery';
import { HybridStorageMeters } from '../battery/HybridStorageMeters';
import { SimulatedBadge } from '../common/SimulatedBadge';
import { Zap, TrendingUp, ArrowDownLeft, RotateCcw } from 'lucide-react';

export const HybridControllerPlayground: React.FC = () => {
  const {
    storage,
    batterySocPct,
    supercapSocPct,
    policy,
    setPolicy,
    lastControllerNote,
    applyWireless,
    applyRegen,
    applyPropulsion,
    resetStorage
  } = useBattery(72, 48);

  return (
    <div className="space-y-5 rounded-md border border-white/15 bg-[#1d1f1e] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#39C95A]">
            Illustrative Energy Allocation Controller (Not Hardware-Validated)
          </span>
          <h3 className="font-display text-xl font-bold text-[#F5F5F5]">
            Hybrid Battery &amp; Supercapacitor Management
          </h3>
        </div>
        <SimulatedBadge compact />
      </div>

      <HybridStorageMeters
        batterySocPct={batterySocPct}
        batteryStoredKwh={storage.batteryKwh}
        batteryCapacityKwh={DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh}
        supercapSocPct={supercapSocPct}
        supercapStoredKwh={storage.supercapKwh}
        supercapCapacityKwh={DEFAULT_ASSUMPTIONS.supercapCapacityKwh}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded bg-[#171717] border border-white/10 p-4 space-y-3 text-xs">
          <div className="font-mono text-[11px] uppercase text-[#A0A0A0]">
            Adjustable Allocation Policy
          </div>
          <div>
            <div className="flex justify-between font-mono">
              <span className="text-[#A0A0A0]">Wireless Power to Supercapacitor Share</span>
              <span className="text-[#39C95A]">
                {Math.round(policy.wirelessToSupercapRatio * 100)}% SC /{' '}
                {Math.round((1 - policy.wirelessToSupercapRatio) * 100)}% Battery
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={policy.wirelessToSupercapRatio}
              onChange={(e) =>
                setPolicy((p) => ({ ...p, wirelessToSupercapRatio: Number(e.target.value) }))
              }
              className="w-full mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between font-mono">
              <span className="text-[#A0A0A0]">Supercap Peak Assist Reserve Floor</span>
              <span className="text-[#F5F5F5]">{policy.supercapPeakAssistPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={2}
              value={policy.supercapPeakAssistPct}
              onChange={(e) =>
                setPolicy((p) => ({ ...p, supercapPeakAssistPct: Number(e.target.value) }))
              }
              className="w-full mt-1"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={policy.regenToSupercapFirst}
              onChange={(e) =>
                setPolicy((p) => ({ ...p, regenToSupercapFirst: e.target.checked }))
              }
              className="accent-[#39C95A]"
            />
            <span className="text-[#F5F5F5]">
              Route regenerative braking pulse to Supercapacitor first
            </span>
          </label>
        </div>

        <div className="rounded bg-[#171717] border border-white/10 p-4 space-y-3">
          <div className="font-mono text-[11px] uppercase text-[#A0A0A0]">
            Trigger Simulated Power Events
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => applyWireless(2.4, 60 / 3600)}
              className="flex items-center justify-center gap-1.5 rounded border border-[#39C95A]/50 bg-[#39C95A]/15 px-3 py-2 font-mono text-xs text-[#39C95A] hover:bg-[#39C95A]/25"
            >
              <Zap className="h-3.5 w-3.5" />
              +2.4 kWh Wireless Stop
            </button>
            <button
              type="button"
              onClick={() => applyRegen(1.8, 30 / 3600)}
              className="flex items-center justify-center gap-1.5 rounded border border-[#39C95A]/50 bg-[#39C95A]/15 px-3 py-2 font-mono text-xs text-[#39C95A] hover:bg-[#39C95A]/25"
            >
              <ArrowDownLeft className="h-3.5 w-3.5" />
              +1.8 kWh Regen Pulse
            </button>
            <button
              type="button"
              onClick={() => applyPropulsion(3.2, true, 60 / 3600)}
              className="flex items-center justify-center gap-1.5 rounded border border-[#A31C1B]/60 bg-[#A31C1B]/20 px-3 py-2 font-mono text-xs text-[#F5F5F5] hover:bg-[#A31C1B]/30"
            >
              <TrendingUp className="h-3.5 w-3.5 text-[#A31C1B]" />
              -3.2 kWh Uphill Burst
            </button>
            <button
              type="button"
              onClick={() => resetStorage(72, 48)}
              className="flex items-center justify-center gap-1.5 rounded border border-white/15 bg-[#242424] px-3 py-2 font-mono text-xs text-[#A0A0A0] hover:text-[#F5F5F5]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Storage
            </button>
          </div>
          <div className="rounded border border-white/10 bg-[#242424] p-2.5 font-mono text-[11px] text-[#39C95A]">
            Controller Log: {lastControllerNote}
          </div>
        </div>
      </div>
    </div>
  );
};
