import React, { useState, useMemo } from 'react';
import { SAMPLE_STOPS, BusStopData } from '../data/sampleStops';
import { DEFAULT_ASSUMPTIONS, WeatherMode } from '../data/assumptions';
import {
  DEFAULT_PLANNER_WEIGHTS,
  PlannerWeights,
  evaluateChargingStops
} from '../simulation/stopPlanner';
import { downloadJson, downloadPlannerCsv } from '../utils/exportData';
import { SectionHeader } from '../components/common/SectionHeader';
import { AssumptionsPanel } from '../components/common/AssumptionsPanel';
import { Download, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const SmartPlanner: React.FC = () => {
  const [stops, setStops] = useState<BusStopData[]>(SAMPLE_STOPS);
  const [selectedStopId, setSelectedStopId] = useState<string>(SAMPLE_STOPS[3].id);
  const [weights, setWeights] = useState<PlannerWeights>(DEFAULT_PLANNER_WEIGHTS);
  const [weather, setWeather] = useState<WeatherMode>('cloudy');
  const [batterySocPct, setBatterySocPct] = useState(64);
  const [supercapSocPct, setSupercapSocPct] = useState(55);
  const [chargerPowerKw, setChargerPowerKw] = useState(DEFAULT_ASSUMPTIONS.chargerNominalPowerKw);
  const [wirelessEfficiencyPct, setWirelessEfficiencyPct] = useState(
    Math.round(DEFAULT_ASSUMPTIONS.wirelessEfficiencyTarget * 100)
  );

  const summary = useMemo(
    () =>
      evaluateChargingStops(
        stops,
        weights,
        {
          weather,
          chargerPowerKw,
          wirelessEfficiency: wirelessEfficiencyPct / 100,
          batterySocPct,
          supercapSocPct
        },
        DEFAULT_ASSUMPTIONS
      ),
    [stops, weights, weather, chargerPowerKw, wirelessEfficiencyPct, batterySocPct, supercapSocPct]
  );

  const selectedEval =
    summary.evaluatedStops.find((e) => e.stop.id === selectedStopId) ?? summary.evaluatedStops[0];

  const updateSelectedStop = (patch: Partial<BusStopData>) => {
    setStops((prev) =>
      prev.map((s) => (s.id === selectedEval.stop.id ? { ...s, ...patch } : s))
    );
  };

  const resetAll = () => {
    setStops(SAMPLE_STOPS);
    setWeights(DEFAULT_PLANNER_WEIGHTS);
    setWeather('cloudy');
    setBatterySocPct(64);
    setSupercapSocPct(55);
    setChargerPowerKw(DEFAULT_ASSUMPTIONS.chargerNominalPowerKw);
    setWirelessEfficiencyPct(Math.round(DEFAULT_ASSUMPTIONS.wirelessEfficiencyTarget * 100));
  };

  const contributionData = [
    { factor: 'W (Wait)', score: Number(selectedEval.contributions.W.toFixed(1)) },
    { factor: 'P (Crowd)', score: Number(selectedEval.contributions.P.toFixed(1)) },
    { factor: 'G (Slope)', score: Number(selectedEval.contributions.G.toFixed(1)) },
    { factor: 'D (Demand)', score: Number(selectedEval.contributions.D.toFixed(1)) },
    { factor: 'S (Solar)', score: Number(selectedEval.contributions.S.toFixed(1)) },
    { factor: 'R (Regen)', score: Number(selectedEval.contributions.R.toFixed(1)) }
  ];

  return (
    <div className="relative min-h-screen pt-28 pb-24">
      <div className="bc-container space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow="BOARDCHARGE INTELLIGENT STOP PLANNER"
            title="CHARGE WHERE IT MATTERS. NOT EVERYWHERE."
            subtitle="Route-specific heuristic prioritization evaluating passenger dwell opportunity, crowd size, uphill slope, next-segment demand, solar supply, and downhill regeneration potential."
            showSimulatedBadge
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadJson('boardcharge-stop-plan.json', summary)}
              className="inline-flex items-center gap-2 rounded-md border border-[#39C95A]/50 bg-[#39C95A]/15 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#39C95A] hover:bg-[#39C95A]/25"
            >
              <Download className="h-4 w-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => downloadPlannerCsv('boardcharge-stop-plan.csv', summary)}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#1e201f] px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#F5F5F5] hover:border-[#39C95A]"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#171717] px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-[#A0A0A0] hover:text-[#F5F5F5]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 font-mono text-xs">
          <OutputCard
            label="RECOMMENDED CHARGERS"
            value={`${summary.recommendedStopCount} / ${stops.length} stops`}
            accent="aurora"
          />
          <OutputCard
            label="TOTAL WIRELESS ENERGY"
            value={`${summary.totalEstimatedChargingKwh.toFixed(1)} kWh`}
            accent="aurora"
          />
          <OutputCard
            label="INFRASTRUCTURE RATIO"
            value={`${summary.estimatedChargerUtilizationPct.toFixed(0)}% stops`}
          />
          <OutputCard
            label="SOLAR CONTRIBUTION"
            value={`${summary.estimatedRenewableContributionPct.toFixed(0)}%`}
            accent="aurora"
          />
          <OutputCard
            label="DOWNHILL RECOVERY"
            value={`${summary.estimatedDownhillRecoveryKwh.toFixed(1)} kWh`}
            accent="aurora"
          />
          <OutputCard
            label="DEMAND COVERAGE"
            value={`${summary.energyDemandCoveragePct.toFixed(0)}%`}
            accent={summary.energyDemandCoveragePct >= 65 ? 'aurora' : 'crimson'}
          />
        </div>

        <div className="rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <svg width="78" height="24" viewBox="0 0 156 48" aria-label="CODE GAVA City Bus" className="shrink-0">
                <path d="M 8 38 L 8 14 Q 8 6 18 6 L 142 6 Q 150 6 151 15 L 152 38 Z" fill="#121415" stroke="#525755" strokeWidth="1.5" />
                <path d="M 10 10 Q 10 6 18 6 L 142 6 Q 149 6 150 11 L 10 11 Z" fill="#f2f3f2" />
                <path d="M 8 30 L 152 30 L 152 38 L 132 38 A 7 7 0 0 0 118 38 L 42 38 A 7 7 0 0 0 28 38 L 8 38 Z" fill="#f2f3f2" />
                <circle cx="35" cy="39" r="5.5" fill="#1a1c1b" stroke="#cfd5d8" strokeWidth="2" />
                <circle cx="125" cy="39" r="5.5" fill="#1a1c1b" stroke="#cfd5d8" strokeWidth="2" />
              </svg>
              <span className="font-display text-base font-bold text-[#F5F5F5]">
                Interactive Corridor Stop Map (CODE GAVA Fleet) — Select a stop to inspect or tune
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 bc-tech">
              <span className="flex items-center gap-1.5 text-[#39C95A]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#39C95A]" /> High Priority
              </span>
              <span className="flex items-center gap-1.5 text-[#F59E0B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Medium Priority
              </span>
              <span className="flex items-center gap-1.5 text-[#A0A0A0]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#525252]" /> Low / Not Recommended
              </span>
              <span className="flex items-center gap-1.5 text-[#A31C1B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#A31C1B]" /> Critical Demand
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {summary.evaluatedStops.map((ev) => {
              const isSelected = ev.stop.id === selectedEval.stop.id;
              const badgeColor =
                ev.priorityBand === 'HIGH PRIORITY'
                  ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A]'
                  : ev.priorityBand === 'MEDIUM PRIORITY'
                  ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                  : 'border-white/15 bg-[#171717] text-[#A0A0A0]';

              return (
                <button
                  key={ev.stop.id}
                  type="button"
                  onClick={() => setSelectedStopId(ev.stop.id)}
                  className={`relative rounded-md border p-4 text-left transition-all ${badgeColor} ${
                    isSelected ? 'ring-2 ring-[#F5F5F5]' : 'hover:border-white/40'
                  }`}
                >
                  {ev.criticalDemandFlag && (
                    <span
                      title="Critical outgoing energy demand"
                      className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#A31C1B]"
                    />
                  )}
                  <div className="bc-tech opacity-85">STOP 0{ev.stop.stopNumber}</div>
                  <div className="font-display text-2xl font-extrabold mt-1">
                    {ev.priorityScore.toFixed(0)}
                  </div>
                  <div className="bc-tech uppercase mt-1 truncate">{ev.priorityBand}</div>
                  <div className="font-mono text-[11px] text-[#A0A0A0] mt-1.5">
                    {ev.stop.gradientToNextPct >= 0 ? '+' : ''}
                    {ev.stop.gradientToNextPct.toFixed(1)}% · {ev.stop.boardingDurationSec}s
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-lg border border-white/15 bg-[#1e201f] p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="bc-tech text-[#39C95A]">
                  STOP 0{selectedEval.stop.stopNumber} ANALYSIS · {selectedEval.stop.kmMarker} KM
                </div>
                <h2 className="bc-subhead text-[#F5F5F5] mt-1">{selectedEval.stop.name}</h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs border ${
                  selectedEval.recommendedCharger
                    ? 'border-[#39C95A]/60 bg-[#39C95A]/15 text-[#39C95A]'
                    : 'border-white/15 bg-[#171717] text-[#A0A0A0]'
                }`}
              >
                {selectedEval.recommendedCharger ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {selectedEval.priorityBand} ({selectedEval.priorityScore.toFixed(1)}/100)
              </span>
            </div>

            <p className="rounded-md bg-[#171717] border border-white/10 p-4 bc-support text-[#F5F5F5]/90">
              {selectedEval.reason}
            </p>

            <div className="grid sm:grid-cols-2 gap-5 text-xs">
              <InputSlider
                label="Passenger Waiting Time"
                value={selectedEval.stop.waitingTimeSec}
                min={10}
                max={180}
                step={5}
                unit="sec"
                onChange={(v) => updateSelectedStop({ waitingTimeSec: v })}
              />
              <InputSlider
                label="Passenger Count (Crowd)"
                value={selectedEval.stop.passengerCount}
                min={2}
                max={55}
                step={1}
                unit="pax"
                onChange={(v) => updateSelectedStop({ passengerCount: v })}
              />
              <InputSlider
                label="Average Boarding Duration (Dwell)"
                value={selectedEval.stop.boardingDurationSec}
                min={10}
                max={120}
                step={2}
                unit="sec"
                onChange={(v) => updateSelectedStop({ boardingDurationSec: v })}
              />
              <InputSlider
                label="Road Gradient to Next Stop"
                value={selectedEval.stop.gradientToNextPct}
                min={-9}
                max={9}
                step={0.2}
                unit="%"
                onChange={(v) => updateSelectedStop({ gradientToNextPct: v })}
              />
              <InputSlider
                label="Distance to Next Stop"
                value={selectedEval.stop.distanceToNextKm}
                min={0}
                max={8}
                step={0.2}
                unit="km"
                onChange={(v) => updateSelectedStop({ distanceToNextKm: v })}
              />
              <InputSlider
                label="Local Solar Canopy Availability"
                value={Math.round(selectedEval.stop.solarAvailabilityFactor * 100)}
                min={15}
                max={100}
                step={5}
                unit="%"
                onChange={(v) => updateSelectedStop({ solarAvailabilityFactor: v / 100 })}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs pt-3 border-t border-white/10">
              <div className="rounded-md bg-[#171717] p-3">
                <span className="text-[11px] text-[#A0A0A0] block">NEXT DEMAND</span>
                <span className="text-[#A31C1B] font-bold text-sm">
                  {selectedEval.nextSegmentDemandKwh.toFixed(2)} kWh
                </span>
              </div>
              <div className="rounded-md bg-[#171717] p-3">
                <span className="text-[11px] text-[#A0A0A0] block">CHARGE TIME (≤ DWELL)</span>
                <span className="text-[#F5F5F5] font-bold text-sm">
                  {selectedEval.recommendedChargingTimeSec.toFixed(0)} s
                </span>
              </div>
              <div className="rounded-md bg-[#171717] p-3">
                <span className="text-[11px] text-[#A0A0A0] block">EST. DELIVERED</span>
                <span className="text-[#39C95A] font-bold text-sm">
                  {selectedEval.estimatedEnergyDeliveredKwh.toFixed(2)} kWh
                </span>
              </div>
              <div className="rounded-md bg-[#171717] p-3">
                <span className="text-[11px] text-[#A0A0A0] block">DOWNHILL REGEN</span>
                <span className="text-[#39C95A] font-bold text-sm">
                  {selectedEval.estimatedDownhillRecoveryKwh.toFixed(2)} kWh
                </span>
              </div>
            </div>

            <div className="h-48 rounded-md bg-[#171717] border border-white/10 p-4">
              <div className="bc-tech text-[#A0A0A0] mb-1.5">
                PRIORITY SCORE FACTOR CONTRIBUTIONS (POINTS OUT OF 100)
              </div>
              <ResponsiveContainer width="100%" height="88%">
                <BarChart data={contributionData}>
                  <XAxis dataKey="factor" stroke="#A0A0A0" fontSize={11} />
                  <YAxis stroke="#A0A0A0" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      borderColor: '#333',
                      color: '#F5F5F5',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="score" fill="#39C95A" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-lg border border-white/15 bg-[#1e201f] p-6 space-y-4 text-xs">
              <div className="font-display text-base font-bold text-[#F5F5F5]">
                Global Corridor &amp; Hardware Assumptions
              </div>

              <div>
                <label className="bc-tech text-[#A0A0A0] block mb-1.5">Weather Mode</label>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value as WeatherMode)}
                  className="w-full rounded-md border border-white/15 bg-[#171717] px-3 py-2.5 font-mono text-xs text-[#F5F5F5]"
                >
                  <option value="sunny">Sunny (100% Solar Ref)</option>
                  <option value="cloudy">Cloudy (55% Solar Ref)</option>
                  <option value="light_rain">Light Rain (40% Solar Ref)</option>
                  <option value="heavy_monsoon">Heavy Monsoon (25% Solar Ref)</option>
                </select>
              </div>

              <InputSlider
                label="Charger Power Rating"
                value={chargerPowerKw}
                min={60}
                max={250}
                step={10}
                unit="kW"
                onChange={setChargerPowerKw}
              />
              <InputSlider
                label="Assumed Wireless Efficiency (Not Guaranteed)"
                value={wirelessEfficiencyPct}
                min={70}
                max={92}
                step={1}
                unit="%"
                onChange={setWirelessEfficiencyPct}
              />
              <InputSlider
                label="Arriving Battery SOC"
                value={batterySocPct}
                min={18}
                max={92}
                step={2}
                unit="%"
                onChange={setBatterySocPct}
              />
              <InputSlider
                label="Arriving Supercapacitor SOC"
                value={supercapSocPct}
                min={15}
                max={95}
                step={5}
                unit="%"
                onChange={setSupercapSocPct}
              />
            </div>

            <div className="rounded-lg border border-white/15 bg-[#1e201f] p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold text-[#39C95A]">
                  Priority Scoring Weights
                </span>
                <span className="bc-tech text-[#A0A0A0]">HEURISTIC ASSUMPTIONS</span>
              </div>
              <p className="bc-support">
                Priority Score = 100 × (0.20W + 0.15P + 0.20G + 0.25D + 0.10S + 0.10R). Adjust
                weights to test sensitivity; weights normalize automatically.
              </p>

              <InputSlider
                label="W: Waiting Time"
                value={Number(weights.waitingTime.toFixed(2))}
                min={0}
                max={0.5}
                step={0.05}
                unit=""
                onChange={(v) => setWeights((w) => ({ ...w, waitingTime: v }))}
              />
              <InputSlider
                label="P: Passenger Crowd"
                value={Number(weights.passengerCrowd.toFixed(2))}
                min={0}
                max={0.5}
                step={0.05}
                unit=""
                onChange={(v) => setWeights((w) => ({ ...w, passengerCrowd: v }))}
              />
              <InputSlider
                label="G: Uphill Gradient"
                value={Number(weights.uphillGradient.toFixed(2))}
                min={0}
                max={0.5}
                step={0.05}
                unit=""
                onChange={(v) => setWeights((w) => ({ ...w, uphillGradient: v }))}
              />
              <InputSlider
                label="D: Next-Segment Demand"
                value={Number(weights.nextSegmentDemand.toFixed(2))}
                min={0}
                max={0.5}
                step={0.05}
                unit=""
                onChange={(v) => setWeights((w) => ({ ...w, nextSegmentDemand: v }))}
              />
              <InputSlider
                label="S: Solar Availability"
                value={Number(weights.solarAvailability.toFixed(2))}
                min={0}
                max={0.5}
                step={0.05}
                unit=""
                onChange={(v) => setWeights((w) => ({ ...w, solarAvailability: v }))}
              />
              <InputSlider
                label="R: Regen Opportunity"
                value={Number(weights.downhillRegenOpp.toFixed(2))}
                min={0}
                max={0.5}
                step={0.05}
                unit=""
                onChange={(v) => setWeights((w) => ({ ...w, downhillRegenOpp: v }))}
              />
            </div>
          </div>
        </div>

        <AssumptionsPanel />
      </div>
    </div>
  );
};

const OutputCard: React.FC<{
  label: string;
  value: string;
  accent?: 'aurora' | 'crimson';
}> = ({ label, value, accent }) => (
  <div className="rounded-md border border-white/10 bg-[#1e201f] p-4">
    <div className="text-[11px] text-[#A0A0A0] leading-snug">{label}</div>
    <div
      className={`mt-1.5 text-lg font-bold ${
        accent === 'aurora'
          ? 'text-[#39C95A]'
          : accent === 'crimson'
          ? 'text-[#A31C1B]'
          : 'text-[#F5F5F5]'
      }`}
    >
      {value}
    </div>
  </div>
);

const InputSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, unit, onChange }) => (
  <div>
    <div className="flex justify-between font-mono text-[12px]">
      <span className="text-[#A0A0A0]">{label}</span>
      <span className="text-[#F5F5F5]">
        {value} {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full mt-1.5"
    />
  </div>
);
