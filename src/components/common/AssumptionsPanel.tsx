import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { ASSUMPTION_DISCLAIMERS, DEFAULT_ASSUMPTIONS } from '../../data/assumptions';

export const AssumptionsPanel: React.FC<{ title?: string }> = ({
  title = 'Model Assumptions & Simulation Boundaries'
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-md border border-white/15 bg-[#1d1f1e]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[#F5F5F5] hover:bg-white/5 transition-colors"
      >
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 text-[#39C95A]" />
          <span>{title}</span>
          <span className="hidden sm:inline-block rounded bg-[#171717] px-2 py-0.5 font-mono text-[10px] text-[#A0A0A0]">
            CONCEPTUAL SIMULATION
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-[#A0A0A0]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#A0A0A0]" />
        )}
      </button>

      {open && (
        <div className="border-t border-white/10 px-4 py-4 space-y-4 text-xs text-[#A0A0A0]">
          <ul className="space-y-1.5 list-disc pl-4">
            {ASSUMPTION_DISCLAIMERS.map((item) => (
              <li key={item} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 font-mono text-[11px]">
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Empty Bus Mass</div>
              <div className="text-[#F5F5F5]">{DEFAULT_ASSUMPTIONS.emptyBusMassKg} kg</div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Main Battery</div>
              <div className="text-[#F5F5F5]">{DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh} kWh</div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Supercapacitor</div>
              <div className="text-[#F5F5F5]">{DEFAULT_ASSUMPTIONS.supercapCapacityKwh} kWh</div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Drivetrain / Regen Eff</div>
              <div className="text-[#F5F5F5]">
                {Math.round(DEFAULT_ASSUMPTIONS.drivetrainEff * 100)}% /{' '}
                {Math.round(DEFAULT_ASSUMPTIONS.regenRecoveryEff * 100)}%
              </div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Air Gap (Illustrative)</div>
              <div className="text-[#F5F5F5]">
                {DEFAULT_ASSUMPTIONS.coilAirGapCmMin}–{DEFAULT_ASSUMPTIONS.coilAirGapCmMax} cm
              </div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Charger Power</div>
              <div className="text-[#F5F5F5]">{DEFAULT_ASSUMPTIONS.chargerNominalPowerKw} kW</div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">Solar Array / Stop</div>
              <div className="text-[#F5F5F5]">{DEFAULT_ASSUMPTIONS.solarArrayPowerKw} kWp</div>
            </div>
            <div className="rounded bg-[#171717] p-2">
              <div className="text-[#A0A0A0]">2nd-Life Station Pack</div>
              <div className="text-[#F5F5F5]">{DEFAULT_ASSUMPTIONS.stationaryBatteryKwh} kWh</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
