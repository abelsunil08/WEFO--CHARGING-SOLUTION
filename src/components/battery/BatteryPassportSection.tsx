import React, { useState } from 'react';
import { SAMPLE_BATTERY_PASSPORTS } from '../../data/sampleBatteries';
import { ShieldAlert, CheckCircle2, AlertTriangle, Recycle, ArrowRight } from 'lucide-react';
import { SimulatedBadge } from '../common/SimulatedBadge';

const LIFECYCLE_STAGES = [
  'EV VEHICLE',
  'HEALTH ASSESSMENT',
  'SECOND-LIFE STORAGE',
  'FURTHER ASSESSMENT',
  'MATERIAL RECOVERY / RECYCLING'
];

export const BatteryPassportSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState(SAMPLE_BATTERY_PASSPORTS[0].batteryId);
  const selected =
    SAMPLE_BATTERY_PASSPORTS.find((b) => b.batteryId === selectedId) ??
    SAMPLE_BATTERY_PASSPORTS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-white/15 bg-[#1d1f1e] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#39C95A]">
              Circular Infrastructure Pathway
            </span>
            <h3 className="font-display text-xl font-bold text-[#F5F5F5]">
              Solar Bus Stop &amp; Second-Life Stationary Buffer
            </h3>
          </div>
          <SimulatedBadge label="SIMULATED DEMONSTRATION DATA" compact />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center font-mono text-xs">
          {[
            'Solar Roof Canopy',
            'Power Conditioning',
            'Stationary 2nd-Life Storage',
            'Wireless Charging Electronics',
            'Electric Bus Receiver'
          ].map((step, i, arr) => (
            <React.Fragment key={step}>
              <div className="rounded border border-[#39C95A]/30 bg-[#171717] p-3 text-center">
                <div className="text-[10px] text-[#39C95A]">STAGE 0{i + 1}</div>
                <div className="text-[#F5F5F5] font-semibold mt-0.5">{step}</div>
              </div>
              {i < arr.length - 1 && (
                <div className="hidden sm:flex justify-center">
                  <ArrowRight className="h-4 w-4 text-[#39C95A]" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="rounded border border-[#A31C1B]/40 bg-[#171717] p-3.5 text-xs text-[#A0A0A0] flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 text-[#A31C1B] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#F5F5F5]">Safety &amp; Qualification Boundary:</strong> Not every
            retired EV battery is safe or suitable for second-life reuse. Second-life deployment
            requires professional State-of-Health (SoH) diagnostics, cell-imbalance testing, thermal
            inspection, active BMS protection, and safety certification. Degraded packs must route
            directly to material recovery and recycling.
          </span>
        </div>
      </div>

      <div className="rounded-md border border-white/15 bg-[#1d1f1e] p-5 space-y-4">
        <div className="font-mono text-[11px] uppercase tracking-widest text-[#A0A0A0]">
          Circular Battery Lifecycle Tracker ({selected.batteryId})
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {LIFECYCLE_STAGES.map((stage, idx) => {
            const reached = idx <= selected.lifecycleStageIndex;
            const current = idx === selected.lifecycleStageIndex;
            return (
              <div
                key={stage}
                className={`rounded border p-2.5 text-center font-mono text-[11px] ${
                  current
                    ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A] font-semibold'
                    : reached
                    ? 'border-white/20 bg-[#171717] text-[#F5F5F5]'
                    : 'border-white/10 bg-[#171717]/60 text-[#A0A0A0]'
                }`}
              >
                <div className="text-[9px] opacity-75">0{idx + 1}</div>
                <div>{stage}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-[#A0A0A0]">
            Select Demonstration Record
          </div>
          {SAMPLE_BATTERY_PASSPORTS.map((rec) => {
            const active = rec.batteryId === selected.batteryId;
            return (
              <button
                key={rec.batteryId}
                type="button"
                onClick={() => setSelectedId(rec.batteryId)}
                className={`w-full text-left rounded border p-3.5 transition-colors ${
                  active
                    ? 'border-[#39C95A] bg-[#39C95A]/10'
                    : 'border-white/10 bg-[#1d1f1e] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#F5F5F5]">{rec.batteryId}</span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      rec.stateOfHealthPct >= 75
                        ? 'text-[#39C95A]'
                        : rec.stateOfHealthPct >= 68
                        ? 'text-[#F5F5F5]'
                        : 'text-[#A31C1B]'
                    }`}
                  >
                    SoH {rec.stateOfHealthPct}%
                  </span>
                </div>
                <div className="text-xs text-[#A0A0A0] mt-1">{rec.chemistry}</div>
                <div className="text-[11px] font-mono text-[#39C95A] mt-1">{rec.labelBadge}</div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-md border border-white/15 bg-[#1d1f1e] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <div className="font-mono text-[10px] tracking-widest text-[#39C95A]">
                DIGITAL BATTERY PASSPORT · {selected.labelBadge}
              </div>
              <h4 className="font-display text-2xl font-bold text-[#F5F5F5]">
                {selected.batteryId} — {selected.chemistry}
              </h4>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs border ${
                selected.inspectionStatus.includes('Approved')
                  ? 'border-[#39C95A]/50 bg-[#39C95A]/15 text-[#39C95A]'
                  : selected.inspectionStatus.includes('Conditional')
                  ? 'border-white/30 bg-[#171717] text-[#F5F5F5]'
                  : 'border-[#A31C1B]/60 bg-[#A31C1B]/20 text-[#A31C1B]'
              }`}
            >
              {selected.inspectionStatus.includes('Approved') ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : selected.inspectionStatus.includes('Conditional') ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <Recycle className="h-3.5 w-3.5" />
              )}
              {selected.inspectionStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <PassportField label="Original Application" value={selected.originalApplication} />
            <PassportField label="Manufacturing Date" value={selected.manufacturingDate} />
            <PassportField label="Original Capacity" value={`${selected.originalCapacityKwh} kWh`} />
            <PassportField
              label="Current Estimated Capacity"
              value={`${selected.currentEstimatedCapacityKwh} kWh`}
            />
            <PassportField label="State of Health (SoH)" value={`${selected.stateOfHealthPct}%`} />
            <PassportField label="Charge Cycles" value={`${selected.chargeCycles} cycles`} />
            <PassportField label="Cell Imbalance" value={`${selected.cellImbalanceMv} mV`} />
            <PassportField label="Peak Temp Recorded" value={`${selected.peakTempRecordedC}°C`} />
            <PassportField label="Current Application" value={selected.currentApplication} />
          </div>

          <div className="space-y-2 rounded bg-[#171717] border border-white/10 p-3.5 text-xs">
            <div>
              <span className="font-mono text-[10px] text-[#A0A0A0] uppercase">
                Temperature History:
              </span>{' '}
              <span className="text-[#F5F5F5]">{selected.temperatureHistorySummary}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] text-[#A0A0A0] uppercase">
                Next Recommended Application:
              </span>{' '}
              <span className="text-[#39C95A]">{selected.nextRecommendedApplication}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] text-[#A0A0A0] uppercase">
                Recycling Status:
              </span>{' '}
              <span className="text-[#F5F5F5]">{selected.recyclingStatus}</span>
            </div>
            <div className="text-[#A0A0A0] pt-1 border-t border-white/10">{selected.notes}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PassportField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded bg-[#171717] border border-white/10 p-2.5">
    <div className="font-mono text-[10px] uppercase text-[#A0A0A0]">{label}</div>
    <div className="mt-1 font-medium text-[#F5F5F5]">{value}</div>
  </div>
);
