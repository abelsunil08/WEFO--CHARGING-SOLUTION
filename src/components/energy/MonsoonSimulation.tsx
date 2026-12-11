import React, { useState, useMemo } from 'react';
import { DEFAULT_ASSUMPTIONS, WeatherMode } from '../../data/assumptions';
import { SAMPLE_STOPS } from '../../data/sampleStops';
import { computeSolarGeneration } from '../../simulation/solarModel';
import { DEFAULT_PLANNER_WEIGHTS, evaluateChargingStops } from '../../simulation/stopPlanner';
import { SimulatedBadge } from '../common/SimulatedBadge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Sun, Cloud, CloudLightning } from 'lucide-react';

export const MonsoonSimulation: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'sunny' | 'cloudy' | 'heavy_monsoon'>(
    'heavy_monsoon'
  );
  const [sunnyFactor, setSunnyFactor] = useState(1.0);
  const [cloudyFactor, setCloudyFactor] = useState(0.55);
  const [monsoonFactor, setMonsoonFactor] = useState(0.25);
  const [monsoonDwellBonusSec, setMonsoonDwellBonusSec] = useState(18);

  const computeScenario = (mode: WeatherMode, factor: number, dwellBonus: number) => {
    const solar = computeSolarGeneration(
      DEFAULT_ASSUMPTIONS,
      mode,
      factor,
      mode === 'heavy_monsoon' ? 54 : mode === 'cloudy' ? 72 : 90
    );

    const adjustedStops = SAMPLE_STOPS.map((s) => ({
      ...s,
      waitingTimeSec: s.waitingTimeSec + (mode === 'heavy_monsoon' ? dwellBonus : 0),
      boardingDurationSec:
        s.boardingDurationSec + (mode === 'heavy_monsoon' ? Math.round(dwellBonus * 0.65) : 0)
    }));

    const customAssumptions = {
      ...DEFAULT_ASSUMPTIONS,
      weatherSolarFactors: {
        ...DEFAULT_ASSUMPTIONS.weatherSolarFactors,
        [mode]: factor
      }
    };

    const planner = evaluateChargingStops(
      adjustedStops,
      DEFAULT_PLANNER_WEIGHTS,
      {
        weather: mode,
        chargerPowerKw: DEFAULT_ASSUMPTIONS.chargerNominalPowerKw,
        wirelessEfficiency: DEFAULT_ASSUMPTIONS.wirelessEfficiencyTarget,
        batterySocPct: 68,
        supercapSocPct: 60
      },
      customAssumptions
    );

    const busDemandKwh = planner.totalRouteDemandKwh;
    const wirelessDeliveredKwh = planner.totalEstimatedChargingKwh;
    const regenRecoveredKwh = planner.estimatedDownhillRecoveryKwh;
    const netBatteryBalanceKwh = wirelessDeliveredKwh + regenRecoveredKwh - busDemandKwh;

    return {
      solarDailyKwh: solar.dailySolarKwh,
      stationaryAvailableKwh: solar.stationaryAvailableKwh,
      wirelessDeliveredKwh,
      busDemandKwh,
      regenRecoveredKwh,
      netBatteryBalanceKwh,
      recommendedStops: planner.recommendedStopCount
    };
  };

  const normalScenario = useMemo(() => computeScenario('sunny', sunnyFactor, 0), [sunnyFactor]);
  const selectedFactor =
    activeMode === 'sunny' ? sunnyFactor : activeMode === 'cloudy' ? cloudyFactor : monsoonFactor;

  const selectedScenario = useMemo(
    () =>
      computeScenario(
        activeMode,
        selectedFactor,
        activeMode === 'heavy_monsoon' ? monsoonDwellBonusSec : 0
      ),
    [activeMode, selectedFactor, monsoonDwellBonusSec]
  );

  const comparisonChartData = [
    {
      metric: 'Solar / Stop (kWh)',
      Normal: Number(normalScenario.solarDailyKwh.toFixed(1)),
      Selected: Number(selectedScenario.solarDailyKwh.toFixed(1))
    },
    {
      metric: 'Stationary Buffer',
      Normal: Number(normalScenario.stationaryAvailableKwh.toFixed(1)),
      Selected: Number(selectedScenario.stationaryAvailableKwh.toFixed(1))
    },
    {
      metric: 'Wireless Delivered',
      Normal: Number(normalScenario.wirelessDeliveredKwh.toFixed(1)),
      Selected: Number(selectedScenario.wirelessDeliveredKwh.toFixed(1))
    },
    {
      metric: 'Bus Demand (kWh)',
      Normal: Number(normalScenario.busDemandKwh.toFixed(1)),
      Selected: Number(selectedScenario.busDemandKwh.toFixed(1))
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#39C95A]">
            Weather Adaptation Simulation
          </span>
          <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
            MONSOON ENERGY MANAGEMENT
          </h3>
        </div>
        <SimulatedBadge
          label="CONFIGURABLE SIMULATION ASSUMPTIONS — NOT MEASURED KERALA DATA"
          compact
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-md border border-white/15 bg-[#1d1f1e] p-4 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'sunny', label: 'Normal (Sunny)', icon: Sun },
                { id: 'cloudy', label: 'Cloudy', icon: Cloud },
                { id: 'heavy_monsoon', label: 'Heavy Monsoon', icon: CloudLightning }
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMode(m.id)}
                  className={`flex flex-col items-center gap-1 rounded border p-2.5 text-center font-mono text-[11px] transition-colors ${
                    active
                      ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A] font-semibold'
                      : 'border-white/10 bg-[#171717] text-[#A0A0A0] hover:text-[#F5F5F5]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-mono">
                <span className="text-[#A0A0A0]">Sunny Reference Factor</span>
                <span className="text-[#39C95A]">{Math.round(sunnyFactor * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.0}
                step={0.05}
                value={sunnyFactor}
                onChange={(e) => setSunnyFactor(Number(e.target.value))}
                className="w-full mt-1"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono">
                <span className="text-[#A0A0A0]">Cloudy Solar Factor (Assumption)</span>
                <span className="text-[#F5F5F5]">{Math.round(cloudyFactor * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={0.8}
                step={0.05}
                value={cloudyFactor}
                onChange={(e) => setCloudyFactor(Number(e.target.value))}
                className="w-full mt-1"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono">
                <span className="text-[#A0A0A0]">Heavy Monsoon Solar Factor (Rain ≠ 0%)</span>
                <span className="text-[#A31C1B]">{Math.round(monsoonFactor * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.45}
                step={0.05}
                value={monsoonFactor}
                onChange={(e) => setMonsoonFactor(Number(e.target.value))}
                className="w-full mt-1"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono">
                <span className="text-[#A0A0A0]">Monsoon Boarding / Wait Extension</span>
                <span className="text-[#F5F5F5]">+{monsoonDwellBonusSec}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={2}
                value={monsoonDwellBonusSec}
                onChange={(e) => setMonsoonDwellBonusSec(Number(e.target.value))}
                className="w-full mt-1"
              />
            </div>
          </div>

          <p className="rounded bg-[#171717] border border-white/10 p-3 text-[11px] text-[#A0A0A0] leading-relaxed">
            <strong className="text-[#F5F5F5]">Engineering Note:</strong> Rain does NOT reduce
            solar generation to zero; diffuse irradiance persists. Slower rainy boarding alters
            passenger dwell times, prompting the Smart Planner to rebalance stationary buffer and
            grid support.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-md border border-[#39C95A]/40 bg-[#1d1f1e] p-4 space-y-2">
              <div className="font-mono text-[11px] text-[#39C95A] uppercase">
                NORMAL MODE (SUNNY {Math.round(sunnyFactor * 100)}%)
              </div>
              <MetricRow label="Solar Energy / Stop" value={`${normalScenario.solarDailyKwh.toFixed(1)} kWh/day`} />
              <MetricRow label="Stationary Buffer" value={`${normalScenario.stationaryAvailableKwh.toFixed(1)} kWh`} />
              <MetricRow label="Wireless Delivered" value={`${normalScenario.wirelessDeliveredKwh.toFixed(1)} kWh`} />
              <MetricRow label="Bus Route Demand" value={`${normalScenario.busDemandKwh.toFixed(1)} kWh`} />
              <MetricRow
                label="Net Energy Balance"
                value={`${normalScenario.netBatteryBalanceKwh >= 0 ? '+' : ''}${normalScenario.netBatteryBalanceKwh.toFixed(1)} kWh`}
                accent={normalScenario.netBatteryBalanceKwh >= 0 ? 'aurora' : 'crimson'}
              />
              <MetricRow label="Recommended Chargers" value={`${normalScenario.recommendedStops} stops`} />
            </div>

            <div className="rounded-md border border-[#A31C1B]/50 bg-[#1d1f1e] p-4 space-y-2">
              <div className="font-mono text-[11px] text-[#F5F5F5] uppercase">
                {activeMode === 'heavy_monsoon'
                  ? 'MONSOON MODE'
                  : activeMode === 'cloudy'
                  ? 'CLOUDY MODE'
                  : 'SUNNY MODE'}{' '}
                ({Math.round(selectedFactor * 100)}%)
              </div>
              <MetricRow label="Solar Energy / Stop" value={`${selectedScenario.solarDailyKwh.toFixed(1)} kWh/day`} />
              <MetricRow label="Stationary Buffer" value={`${selectedScenario.stationaryAvailableKwh.toFixed(1)} kWh`} />
              <MetricRow label="Wireless Delivered" value={`${selectedScenario.wirelessDeliveredKwh.toFixed(1)} kWh`} />
              <MetricRow label="Bus Route Demand" value={`${selectedScenario.busDemandKwh.toFixed(1)} kWh`} />
              <MetricRow
                label="Net Energy Balance"
                value={`${selectedScenario.netBatteryBalanceKwh >= 0 ? '+' : ''}${selectedScenario.netBatteryBalanceKwh.toFixed(1)} kWh`}
                accent={selectedScenario.netBatteryBalanceKwh >= 0 ? 'aurora' : 'crimson'}
              />
              <MetricRow label="Recommended Chargers" value={`${selectedScenario.recommendedStops} stops`} />
            </div>
          </div>

          <div className="rounded-md border border-white/15 bg-[#1d1f1e] p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChartData}>
                <XAxis dataKey="metric" stroke="#A0A0A0" fontSize={11} />
                <YAxis stroke="#A0A0A0" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#333',
                    color: '#F5F5F5',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Normal" fill="#39C95A" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Selected" fill="#A31C1B" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricRow: React.FC<{
  label: string;
  value: string;
  accent?: 'aurora' | 'crimson';
}> = ({ label, value, accent }) => (
  <div className="flex items-center justify-between text-xs border-b border-white/5 pb-1">
    <span className="text-[#A0A0A0]">{label}</span>
    <span
      className={`font-mono font-semibold ${
        accent === 'aurora'
          ? 'text-[#39C95A]'
          : accent === 'crimson'
          ? 'text-[#A31C1B]'
          : 'text-[#F5F5F5]'
      }`}
    >
      {value}
    </span>
  </div>
);
