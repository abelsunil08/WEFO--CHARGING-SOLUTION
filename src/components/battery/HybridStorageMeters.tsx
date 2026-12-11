import React from 'react';
import { BatteryCharging, Zap } from 'lucide-react';
import { formatKwh, formatPct } from '../../utils/formatEnergy';

interface HybridStorageMetersProps {
  batterySocPct: number;
  batteryStoredKwh: number;
  batteryCapacityKwh: number;
  supercapSocPct: number;
  supercapStoredKwh: number;
  supercapCapacityKwh: number;
  energyConsumedKwh?: number;
  energyRecoveredKwh?: number;
  wirelessReceivedKwh?: number;
  isCharging?: boolean;
  isRegenerating?: boolean;
}

export const HybridStorageMeters: React.FC<HybridStorageMetersProps> = ({
  batterySocPct,
  batteryStoredKwh,
  batteryCapacityKwh,
  supercapSocPct,
  supercapStoredKwh,
  supercapCapacityKwh,
  energyConsumedKwh,
  energyRecoveredKwh,
  wirelessReceivedKwh,
  isCharging = false,
  isRegenerating = false
}) => {
  const batLow = batterySocPct < 25;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div
        className={`rounded-md border p-4 space-y-3 bg-[#1d1f1e] ${
          batLow ? 'border-[#A31C1B]/70' : 'border-white/15'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BatteryCharging className={`h-5 w-5 ${batLow ? 'text-[#A31C1B]' : 'text-[#39C95A]'}`} />
            <div>
              <div className="font-display text-sm font-bold text-[#F5F5F5]">
                Main Traction Battery
              </div>
              <div className="font-mono text-[10px] text-[#A0A0A0]">
                SUSTAINED DISTANCE STORAGE · {batteryCapacityKwh} kWh CAP
              </div>
            </div>
          </div>
          <span className={`font-mono text-2xl font-bold ${batLow ? 'text-[#A31C1B]' : 'text-[#39C95A]'}`}>
            {formatPct(batterySocPct)}
          </span>
        </div>

        <div className="relative h-8 w-full overflow-hidden rounded border border-white/20 bg-[#171717] p-1">
          <div
            className={`h-full rounded-sm transition-all duration-300 ${
              batLow ? 'bg-[#A31C1B]' : 'bg-[#39C95A]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, batterySocPct))}%` }}
          />
          {isCharging && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-pulse" />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded bg-[#171717] px-2.5 py-1.5">
            <span className="text-[#A0A0A0] block text-[10px]">STORED ENERGY</span>
            <span className="text-[#F5F5F5] font-semibold">{formatKwh(batteryStoredKwh)}</span>
          </div>
          <div className="rounded bg-[#171717] px-2.5 py-1.5">
            <span className="text-[#A0A0A0] block text-[10px]">CAPACITY</span>
            <span className="text-[#F5F5F5] font-semibold">{formatKwh(batteryCapacityKwh, 0)}</span>
          </div>
        </div>
      </div>

      <div className="rounded-md border border-[#39C95A]/35 bg-[#1d1f1e] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-[#39C95A]" />
            <div>
              <div className="font-display text-sm font-bold text-[#F5F5F5]">
                Supercapacitor Buffer
              </div>
              <div className="font-mono text-[10px] text-[#A0A0A0]">
                RAPID WIRELESS &amp; REGEN PULSE · {supercapCapacityKwh} kWh CAP
              </div>
            </div>
          </div>
          <span className="font-mono text-2xl font-bold text-[#39C95A]">
            {formatPct(supercapSocPct)}
          </span>
        </div>

        <div className="grid grid-cols-10 gap-1 h-8 rounded border border-white/20 bg-[#171717] p-1">
          {Array.from({ length: 10 }).map((_, idx) => {
            const threshold = (idx + 1) * 10;
            const active = supercapSocPct >= threshold - 4;
            return (
              <div
                key={idx}
                className={`rounded-sm transition-colors duration-150 ${
                  active
                    ? isRegenerating || isCharging
                      ? 'bg-[#39C95A]'
                      : 'bg-[#39C95A]/80'
                    : 'bg-[#2a2a2a]'
                }`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded bg-[#171717] px-2.5 py-1.5">
            <span className="text-[#A0A0A0] block text-[10px]">STORED ENERGY</span>
            <span className="text-[#F5F5F5] font-semibold">{formatKwh(supercapStoredKwh)}</span>
          </div>
          <div className="rounded bg-[#171717] px-2.5 py-1.5">
            <span className="text-[#A0A0A0] block text-[10px]">ROLE</span>
            <span className="text-[#39C95A] font-semibold">
              {isRegenerating ? 'REGEN CAPTURE' : isCharging ? 'FAST CHARGE' : 'PEAK SHAVING'}
            </span>
          </div>
        </div>
      </div>

      {(energyConsumedKwh !== undefined ||
        energyRecoveredKwh !== undefined ||
        wirelessReceivedKwh !== undefined) && (
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          {energyConsumedKwh !== undefined && (
            <div className="rounded border border-[#A31C1B]/45 bg-[#171717] px-3 py-2.5">
              <span className="text-[10px] text-[#A0A0A0] block">TOTAL ENERGY CONSUMED</span>
              <span className="text-base font-bold text-[#A31C1B]">
                {formatKwh(energyConsumedKwh)}
              </span>
            </div>
          )}
          {wirelessReceivedKwh !== undefined && (
            <div className="rounded border border-[#39C95A]/45 bg-[#171717] px-3 py-2.5">
              <span className="text-[10px] text-[#A0A0A0] block">WIRELESS ENERGY RECEIVED</span>
              <span className="text-base font-bold text-[#39C95A]">
                {formatKwh(wirelessReceivedKwh)}
              </span>
            </div>
          )}
          {energyRecoveredKwh !== undefined && (
            <div className="rounded border border-[#39C95A]/45 bg-[#171717] px-3 py-2.5">
              <span className="text-[10px] text-[#A0A0A0] block">REGENERATIVE RECOVERED</span>
              <span className="text-base font-bold text-[#39C95A]">
                {formatKwh(energyRecoveredKwh)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
