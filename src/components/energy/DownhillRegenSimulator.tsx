import React, { useState, useMemo } from 'react';
import { DEFAULT_ASSUMPTIONS } from '../../data/assumptions';
import { computeTotalBusMassKg, computeSegmentEnergyDemand } from '../../simulation/energyModel';
import { computeDownhillRegeneration } from '../../simulation/regenerativeBraking';
import { SimulatedBadge } from '../common/SimulatedBadge';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const DownhillRegenSimulator: React.FC = () => {
  const [terrainMode, setTerrainMode] = useState<'uphill' | 'flat' | 'downhill'>('downhill');
  const [passengerCount, setPassengerCount] = useState(32);
  const [elevationDeltaM, setElevationDeltaM] = useState(260);
  const [distanceKm, setDistanceKm] = useState(4.2);
  const [regenEffPct, setRegenEffPct] = useState(62);
  const [speedKmh, setSpeedKmh] = useState(36);

  const totalMassKg = computeTotalBusMassKg(passengerCount, DEFAULT_ASSUMPTIONS);

  const effectiveGradePct =
    terrainMode === 'flat'
      ? 0
      : ((terrainMode === 'uphill' ? 1 : -1) * elevationDeltaM) / (distanceKm * 10);

  const uphillSeg = useMemo(
    () =>
      computeSegmentEnergyDemand(
        {
          distanceKm,
          gradientPct: Math.max(0, Math.abs(effectiveGradePct)),
          speedKmh,
          passengerCount,
          weather: 'cloudy'
        },
        DEFAULT_ASSUMPTIONS
      ),
    [distanceKm, effectiveGradePct, speedKmh, passengerCount]
  );

  const downhillRes = useMemo(
    () =>
      computeDownhillRegeneration(
        {
          totalMassKg,
          elevationDropM: terrainMode === 'downhill' ? elevationDeltaM : 0,
          distanceKm,
          speedKmh,
          regenRecoveryEff: regenEffPct / 100,
          availableStorageHeadroomKwh: 18
        },
        DEFAULT_ASSUMPTIONS
      ),
    [totalMassKg, terrainMode, elevationDeltaM, distanceKm, speedKmh, regenEffPct]
  );

  const flatSeg = useMemo(
    () =>
      computeSegmentEnergyDemand(
        {
          distanceKm,
          gradientPct: 0,
          speedKmh,
          passengerCount,
          weather: 'cloudy'
        },
        DEFAULT_ASSUMPTIONS
      ),
    [distanceKm, speedKmh, passengerCount]
  );

  const elevationProfile = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const ratio = i / 10;
      const elev =
        terrainMode === 'uphill'
          ? 120 + ratio * elevationDeltaM
          : terrainMode === 'downhill'
          ? 120 + (1 - ratio) * elevationDeltaM
          : 120;
      pts.push({
        km: Number((ratio * distanceKm).toFixed(2)),
        elevationM: Math.round(elev)
      });
    }
    return pts;
  }, [terrainMode, elevationDeltaM, distanceKm]);

  const baseBatterySoc = 66;
  const baseSupercapSoc = 54;
  const batterySocAfter =
    terrainMode === 'uphill'
      ? Math.max(
          15,
          baseBatterySoc -
            (uphillSeg.totalPropulsionDemandKwh / DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh) * 100
        )
      : terrainMode === 'flat'
      ? Math.max(
          15,
          baseBatterySoc -
            (flatSeg.totalPropulsionDemandKwh / DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh) * 100
        )
      : Math.min(
          95,
          baseBatterySoc +
            (Math.max(0, downhillRes.storedRecoveredKwh - 1.5) /
              DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh) *
              100
        );

  const supercapSocAfter =
    terrainMode === 'downhill'
      ? Math.min(
          98,
          baseSupercapSoc +
            (Math.min(1.8, downhillRes.storedRecoveredKwh) /
              DEFAULT_ASSUMPTIONS.supercapCapacityKwh) *
              100
        )
      : terrainMode === 'uphill'
      ? Math.max(15, baseSupercapSoc - 24)
      : Math.max(20, baseSupercapSoc - 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#39C95A]">
            Hilly Terrain Physics Engine
          </span>
          <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
            DOWNHILL REGENERATIVE BRAKING SIMULATOR
          </h3>
        </div>
        <SimulatedBadge compact />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-md border border-white/15 bg-[#1d1f1e] p-4 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(['uphill', 'flat', 'downhill'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTerrainMode(m)}
                className={`rounded border py-2 font-mono text-xs uppercase transition-colors ${
                  terrainMode === m
                    ? m === 'downhill'
                      ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A] font-semibold'
                      : m === 'uphill'
                      ? 'border-[#A31C1B] bg-[#A31C1B]/20 text-[#F5F5F5] font-semibold'
                      : 'border-white/40 bg-[#171717] text-[#F5F5F5]'
                    : 'border-white/10 bg-[#171717] text-[#A0A0A0]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="space-y-3 text-xs">
            <SliderControl
              label={`Passengers (${totalMassKg} kg total mass)`}
              value={passengerCount}
              min={0}
              max={60}
              step={2}
              unit="pax"
              onChange={setPassengerCount}
            />
            <SliderControl
              label="Elevation Change (h)"
              value={elevationDeltaM}
              min={40}
              max={450}
              step={10}
              unit="m"
              onChange={setElevationDeltaM}
            />
            <SliderControl
              label="Segment Distance"
              value={distanceKm}
              min={1.5}
              max={8}
              step={0.1}
              unit="km"
              onChange={setDistanceKm}
            />
            <SliderControl
              label="Assumed Recovery Efficiency (η)"
              value={regenEffPct}
              min={35}
              max={75}
              step={1}
              unit="%"
              onChange={setRegenEffPct}
            />
            <SliderControl
              label="Bus Speed"
              value={speedKmh}
              min={20}
              max={55}
              step={2}
              unit="km/h"
              onChange={setSpeedKmh}
            />
          </div>

          <div className="rounded bg-[#171717] border border-white/10 p-3 font-mono text-[11px] text-[#A0A0A0] space-y-1">
            <div className="text-[#F5F5F5]">E_recovered = m × g × h × η_recovery / (3.6 × 10⁶)</div>
            <div>
              Note: Rolling resistance ({downhillRes.rollingResistanceLossKwh.toFixed(2)} kWh), aero
              drag ({downhillRes.aeroDragLossKwh.toFixed(2)} kWh), drivetrain losses, and storage
              limits prevent 100% recovery of gravitational potential energy.
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="rounded border border-white/10 bg-[#1d1f1e] p-3">
              <span className="text-[10px] text-[#A0A0A0] block">POTENTIAL ENERGY</span>
              <span className="text-lg font-bold text-[#F5F5F5]">
                {terrainMode === 'flat' ? '0.00' : downhillRes.potentialEnergyKwh.toFixed(2)} kWh
              </span>
            </div>
            <div className="rounded border border-[#A31C1B]/50 bg-[#1d1f1e] p-3">
              <span className="text-[10px] text-[#A0A0A0] block">UPHILL DEMAND</span>
              <span className="text-lg font-bold text-[#A31C1B]">
                {terrainMode === 'uphill'
                  ? uphillSeg.totalPropulsionDemandKwh.toFixed(2)
                  : terrainMode === 'flat'
                  ? flatSeg.totalPropulsionDemandKwh.toFixed(2)
                  : '0.45'}{' '}
                kWh
              </span>
            </div>
            <div className="rounded border border-[#39C95A]/50 bg-[#1d1f1e] p-3">
              <span className="text-[10px] text-[#A0A0A0] block">DOWNHILL RECOVERED</span>
              <span className="text-lg font-bold text-[#39C95A]">
                {downhillRes.storedRecoveredKwh.toFixed(2)} kWh
              </span>
            </div>
            <div className="rounded border border-white/10 bg-[#1d1f1e] p-3">
              <span className="text-[10px] text-[#A0A0A0] block">SUPERCAP / BAT SOC</span>
              <span className="text-sm font-bold text-[#39C95A]">
                {supercapSocAfter.toFixed(0)}% / {batterySocAfter.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="rounded-md border border-white/15 bg-[#1d1f1e] p-4 h-60">
            <div className="font-mono text-[11px] text-[#A0A0A0] mb-2">
              SEGMENT ELEVATION PROFILE ({terrainMode.toUpperCase()} · GRADE{' '}
              {effectiveGradePct.toFixed(1)}%)
            </div>
            <ResponsiveContainer width="100%" height="88%">
              <AreaChart data={elevationProfile}>
                <XAxis dataKey="km" stroke="#A0A0A0" fontSize={11} unit=" km" />
                <YAxis stroke="#A0A0A0" fontSize={11} unit=" m" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#333',
                    color: '#F5F5F5',
                    fontSize: '12px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="elevationM"
                  stroke={terrainMode === 'uphill' ? '#A31C1B' : '#39C95A'}
                  fill={
                    terrainMode === 'uphill'
                      ? 'rgba(163,28,27,0.25)'
                      : 'rgba(57,201,90,0.25)'
                  }
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, unit, onChange }) => (
  <div>
    <div className="flex justify-between font-mono">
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
      className="w-full mt-1"
    />
  </div>
);
