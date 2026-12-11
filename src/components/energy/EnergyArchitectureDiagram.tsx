import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

export const EnergyArchitectureDiagram: React.FC = () => {
  const mainChain = [
    { label: 'SOLAR ROOF', sub: 'Bus Stop Canopy PV' },
    { label: 'POWER CONDITIONING', sub: 'MPPT & DC Bus' },
    { label: 'SECOND-LIFE BATTERY STORAGE', sub: 'Assessed Stationary Buffer' },
    { label: 'WIRELESS CHARGING POWER ELECTRONICS', sub: 'High-Frequency Inverter' },
    { label: 'GROUND TRANSMISSION COIL', sub: 'Localized Road Pad' },
    { label: 'BUS RECEIVING COIL', sub: 'Illustrative 15–25 cm Air Gap' },
    { label: 'SUPERCAPACITOR + BATTERY ENERGY MANAGEMENT', sub: 'Configurable Controller' }
  ];

  const regenChain = [
    { label: 'DOWNHILL / BRAKING', sub: 'Potential & Kinetic Energy' },
    { label: 'ELECTRIC MOTOR GENERATOR', sub: 'Reversible Traction Machine' },
    { label: 'REGENERATIVE ENERGY', sub: 'Short-Duration High Power' },
    { label: 'SUPERCAPACITOR', sub: 'Rapid Absorption Buffer' },
    { label: 'BATTERY WHEN APPROPRIATE', sub: 'Within SOC & C-Rate Limits' }
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 rounded-md border border-[#39C95A]/35 bg-[#1d1f1e] p-5 space-y-3">
        <div className="font-mono text-xs uppercase tracking-widest text-[#39C95A]">
          Primary Wireless &amp; Stationary Solar Pathway
        </div>
        <div className="space-y-2">
          {mainChain.map((node, idx) => (
            <React.Fragment key={node.label}>
              <div className="flex items-center justify-between rounded border border-white/10 bg-[#171717] px-3.5 py-2.5">
                <span className="font-mono text-xs font-semibold text-[#F5F5F5]">{node.label}</span>
                <span className="text-[11px] text-[#A0A0A0]">{node.sub}</span>
              </div>
              {idx < mainChain.length - 1 && (
                <div className="flex justify-center">
                  <ArrowDown className="h-4 w-4 text-[#39C95A]" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-md border border-white/15 bg-[#1d1f1e] p-5 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="font-mono text-xs uppercase tracking-widest text-[#39C95A]">
            Secondary Regenerative Braking Pathway
          </div>
          <div className="space-y-2">
            {regenChain.map((node, idx) => (
              <React.Fragment key={node.label}>
                <div className="flex items-center justify-between rounded border border-white/10 bg-[#171717] px-3.5 py-2.5">
                  <span className="font-mono text-xs font-semibold text-[#F5F5F5]">
                    {node.label}
                  </span>
                  <span className="text-[11px] text-[#A0A0A0]">{node.sub}</span>
                </div>
                {idx < regenChain.length - 1 && (
                  <div className="flex justify-center">
                    <ArrowDown className="h-4 w-4 text-[#39C95A]" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="rounded border border-white/10 bg-[#171717] p-3.5 text-xs text-[#A0A0A0] space-y-1.5">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#F5F5F5]">
            <ArrowRight className="h-3.5 w-3.5 text-[#39C95A]" />
            <span>KEY ARCHITECTURAL RULE</span>
          </div>
          <p className="leading-relaxed">
            The supercapacitor handles high-power, short-duration events and does NOT replace the
            main battery. The energy-management controller allocates wireless and regenerative power
            according to storage limits and propulsion requirements.
          </p>
        </div>
      </div>
    </div>
  );
};
