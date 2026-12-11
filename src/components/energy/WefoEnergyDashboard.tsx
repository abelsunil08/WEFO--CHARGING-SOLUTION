import React from 'react';
import { VEHICLE_ASSUMPTIONS } from '../../simulation/wefo/assumptions';

interface EnergyDashboardProps {
  batteryPct: number;
  supercapPct: number;
  wirelessKwh: number;
  regenKwh: number;
  consumedKwh: number;
  lossesKwh: number;
}

export const EnergyDashboard: React.FC<EnergyDashboardProps> = ({
  batteryPct,
  supercapPct,
  wirelessKwh,
  regenKwh,
  consumedKwh,
  lossesKwh,
}) => {
  const positiveTotal = wirelessKwh + regenKwh;
  const negativeTotal = consumedKwh + lossesKwh;
  const netDelta = positiveTotal - negativeTotal;

  return (
    <div className="bg-[#1e1e1e] border border-white/15 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-white">Live Energy Balance</h3>
          <p className="text-xs text-[#A0A0A0] mt-0.5">
            E_final = E_initial + E_wireless + E_recovered − E_consumed − E_losses
          </p>
        </div>
        <span className="text-[11px] font-mono-tabular text-[#A0A0A0]">
          {VEHICLE_ASSUMPTIONS.simulationDisclaimer}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-[#A0A0A0]">Main LFP Battery ({VEHICLE_ASSUMPTIONS.batteryCapacityKwh} kWh)</span>
            <span className="font-mono-tabular font-semibold text-[#39C95A]">
              {batteryPct.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2 bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#39C95A] transition-all duration-200"
              style={{ width: `${batteryPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-[#A0A0A0]">Roof Supercapacitor ({VEHICLE_ASSUMPTIONS.supercapCapacityKwh} kWh)</span>
            <span className="font-mono-tabular font-semibold text-[#39C95A]">
              {supercapPct.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2 bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#39C95A] transition-all duration-200"
              style={{ width: `${supercapPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-white/10 text-xs">
        <div>
          <div className="text-[#A0A0A0]">Wireless Received</div>
          <div className="font-mono-tabular font-bold text-[#39C95A] mt-0.5">
            +{wirelessKwh.toFixed(2)} kWh
          </div>
        </div>
        <div>
          <div className="text-[#A0A0A0]">Regen Recovered</div>
          <div className="font-mono-tabular font-bold text-[#39C95A] mt-0.5">
            +{regenKwh.toFixed(2)} kWh
          </div>
        </div>
        <div>
          <div className="text-[#A0A0A0]">Traction Consumed</div>
          <div className="font-mono-tabular font-bold text-[#e05250] mt-0.5">
            -{consumedKwh.toFixed(2)} kWh
          </div>
        </div>
        <div>
          <div className="text-[#A0A0A0]">Conversion Losses</div>
          <div className="font-mono-tabular font-bold text-[#e05250] mt-0.5">
            -{lossesKwh.toFixed(2)} kWh
          </div>
        </div>
        <div>
          <div className="text-[#A0A0A0]">Net Route Delta</div>
          <div
            className={`font-mono-tabular font-bold mt-0.5 ${
              netDelta >= 0 ? 'text-[#39C95A]' : 'text-white'
            }`}
          >
            {netDelta >= 0 ? '+' : ''}
            {netDelta.toFixed(2)} kWh
          </div>
        </div>
      </div>
    </div>
  );
};
