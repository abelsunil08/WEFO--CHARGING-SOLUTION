import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SAMPLE_STOPS } from '../data/sampleStops';
import { DEFAULT_ASSUMPTIONS, WeatherMode } from '../data/assumptions';
import { interpolateRoutePosition } from '../utils/calculations';
import { computeSegmentEnergyDemand } from '../simulation/energyModel';
import { computeDownhillRegeneration } from '../simulation/regenerativeBraking';
import { computeWirelessTransfer } from '../simulation/wirelessChargingModel';
import {
  allocatePropulsionLoad,
  allocateRegenEnergy,
  allocateWirelessEnergy,
  DEFAULT_ALLOCATION_POLICY,
  HybridStorageState
} from '../simulation/energyController';
import { computeSocPct } from '../simulation/batteryModel';
import { computeGameScore } from '../simulation/gameEngine';
import {
  DrivingGameScene,
  DrivingInputState,
  DrivingFrameSnapshot
} from '../three/DrivingGameScene';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { AuroraWaves } from '../components/background/AuroraWaves';
import { CrimsonLightEffects } from '../components/background/CrimsonLightEffects';
import { GreenEnergyTrails } from '../components/background/GreenEnergyTrails';
import { EnergyParticleField } from '../components/background/EnergyParticleField';
import {
  Trophy,
  Play,
  Pause,
  RotateCcw,
  Zap,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Gauge,
  AlertTriangle
} from 'lucide-react';

type Difficulty = 'easy' | 'normal' | 'challenge';
type ScreenState = 'start' | 'instructions' | 'playing' | 'paused' | 'completed' | 'gameover';

const DIFFICULTY_SETTINGS: Record<
  Difficulty,
  {
    label: string;
    initBatPct: number;
    initScPct: number;
    chargerKw: number;
    initialWeather: WeatherMode;
    passengers: number;
    desc: string;
  }
> = {
  easy: {
    label: 'EASY',
    initBatPct: 84,
    initScPct: 70,
    chargerKw: 180,
    initialWeather: 'sunny',
    passengers: 20,
    desc: '84% starting battery · Sunny start · 180 kW fast inductive bays'
  },
  normal: {
    label: 'NORMAL',
    initBatPct: 70,
    initScPct: 55,
    chargerKw: 150,
    initialWeather: 'light_rain',
    passengers: 32,
    desc: '70% starting battery · Monsoon rain transitions · 150 kW bays'
  },
  challenge: {
    label: 'CHALLENGE',
    initBatPct: 56,
    initScPct: 45,
    chargerKw: 125,
    initialWeather: 'heavy_monsoon',
    passengers: 44,
    desc: '56% starting battery · Heavy monsoon & full crowd · 125 kW bays'
  }
};

export const Game: React.FC = () => {
  const totalRouteKm = SAMPLE_STOPS[SAMPLE_STOPS.length - 1].kmMarker;
  const [screen, setScreen] = useState<ScreenState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [weather, setWeather] = useState<WeatherMode>('light_rain');
  const [enabledStops, setEnabledStops] = useState<Record<string, boolean>>({
    'stop-01': true,
    'stop-02': false,
    'stop-03': true,
    'stop-04': true,
    'stop-05': false,
    'stop-06': false,
    'stop-07': true,
    'stop-08': false
  });

  // Live HUD state
  const [hud, setHud] = useState({
    distanceKm: 0,
    speedKmh: 0,
    batterySocPct: 70,
    supercapSocPct: 55,
    energyConsumedKwh: 0,
    energyRecoveredKwh: 0,
    wirelessReceivedKwh: 0,
    renewableUsedKwh: 0,
    potentialRegenKwh: 0.5,
    gradientPct: 3.2,
    sectionName: SAMPLE_STOPS[0].name,
    isCharging: false,
    isRegenerating: false,
    isOffRoad: false,
    nearbyStopNum: 1 as number | null,
    inBay: false,
    alertText: 'Accelerate with W / Up Arrow. Steer right into glowing charging bays to dock.'
  });

  const inputRef = useRef<DrivingInputState>({
    accelerate: false,
    brake: false,
    left: false,
    right: false
  });

  const busStateRef = useRef({
    distanceKm: 0,
    speedKmh: 0,
    lateralOffset: 0,
    isCharging: false,
    isRegenerating: false
  });

  const storageRef = useRef<HybridStorageState>({
    batteryKwh: 0.7 * DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh,
    supercapKwh: 0.55 * DEFAULT_ASSUMPTIONS.supercapCapacityKwh
  });

  const metricsRef = useRef({
    prevKm: 0,
    consumedKwh: 0,
    recoveredKwh: 0,
    wirelessKwh: 0,
    renewableKwh: 0,
    potentialRegenKwh: 0.5,
    initBatPct: 70
  });

  const startGame = useCallback(
    (selectedDiff: Difficulty = difficulty) => {
      const cfg = DIFFICULTY_SETTINGS[selectedDiff];
      setDifficulty(selectedDiff);
      setWeather(cfg.initialWeather);
      busStateRef.current = {
        distanceKm: 0,
        speedKmh: 0,
        lateralOffset: 0,
        isCharging: false,
        isRegenerating: false
      };
      storageRef.current = {
        batteryKwh: (cfg.initBatPct / 100) * DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh,
        supercapKwh: (cfg.initScPct / 100) * DEFAULT_ASSUMPTIONS.supercapCapacityKwh
      };
      metricsRef.current = {
        prevKm: 0,
        consumedKwh: 0,
        recoveredKwh: 0,
        wirelessKwh: 0,
        renewableKwh: 0,
        potentialRegenKwh: 0.5,
        initBatPct: cfg.initBatPct
      };
      setHud({
        distanceKm: 0,
        speedKmh: 0,
        batterySocPct: cfg.initBatPct,
        supercapSocPct: cfg.initScPct,
        energyConsumedKwh: 0,
        energyRecoveredKwh: 0,
        wirelessReceivedKwh: 0,
        renewableUsedKwh: 0,
        potentialRegenKwh: 0.5,
        gradientPct: SAMPLE_STOPS[0].gradientToNextPct,
        sectionName: SAMPLE_STOPS[0].name,
        isCharging: false,
        isRegenerating: false,
        isOffRoad: false,
        nearbyStopNum: 1,
        inBay: false,
        alertText: 'Drive with WASD or Arrow keys. Pull into right-side charging bays and brake to charge!'
      });
      setScreen('playing');
    },
    [difficulty]
  );

  // Keyboard listener (WASD / Arrows / Space)
  useEffect(() => {
    const setKey = (e: KeyboardEvent, down: boolean) => {
      if (e.target instanceof HTMLInputElement) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        if (down) e.preventDefault();
        inputRef.current.accelerate = down;
      } else if (k === 's' || e.key === 'ArrowDown' || e.code === 'Space') {
        if (down) e.preventDefault();
        inputRef.current.brake = down;
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        if (down) e.preventDefault();
        inputRef.current.left = down;
      } else if (k === 'd' || e.key === 'ArrowRight') {
        if (down) e.preventDefault();
        inputRef.current.right = down;
      } else if (k === 'p' && down) {
        setScreen((prev) =>
          prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev
        );
      }
    };

    const onDown = (e: KeyboardEvent) => setKey(e, true);
    const onUp = (e: KeyboardEvent) => setKey(e, false);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const handlePhysicsTick = useCallback(
    (dtSec: number, snap: DrivingFrameSnapshot) => {
      const cfg = DIFFICULTY_SETTINGS[difficulty];
      const pos = interpolateRoutePosition(SAMPLE_STOPS, snap.distanceKm);
      const deltaKm = Math.max(0, snap.distanceKm - metricsRef.current.prevKm);
      metricsRef.current.prevKm = snap.distanceKm;

      // Dynamic monsoon progression in Normal mode
      if (difficulty === 'normal' && snap.distanceKm > 10 && weather === 'light_rain') {
        setWeather('heavy_monsoon');
      }

      let nextStorage = { ...storageRef.current };
      let chargingActive = false;
      let regenActive = false;
      let alert = `${pos.currentStop.name} → ${pos.nextStop.name}`;

      // 1. Traction demand if moving
      if (deltaKm > 0.0005) {
        const seg = computeSegmentEnergyDemand(
          {
            distanceKm: deltaKm,
            gradientPct: pos.gradientPct,
            speedKmh: Math.max(10, snap.speedKmh),
            passengerCount: cfg.passengers,
            weather
          },
          DEFAULT_ASSUMPTIONS
        );

        const offRoadDrag = snap.isOffRoad ? 1.35 : 1.0;
        const prop = allocatePropulsionLoad(
          nextStorage,
          seg.totalPropulsionDemandKwh * offRoadDrag,
          pos.gradientPct > 3.5 || inputRef.current.accelerate,
          Math.max(dtSec / 3600, seg.travelTimeHours),
          DEFAULT_ALLOCATION_POLICY,
          DEFAULT_ASSUMPTIONS
        );
        nextStorage = prop.nextState;
        metricsRef.current.consumedKwh += prop.batteryUsedKwh + prop.supercapUsedKwh;

        // 2. Downhill regenerative braking when descending or braking on descent
        if (pos.gradientPct < -1.0) {
          const dropM = Math.abs(deltaKm * 1000 * (pos.gradientPct / 100));
          const headroom =
            (DEFAULT_ASSUMPTIONS.supercapMaxSocPct / 100) * DEFAULT_ASSUMPTIONS.supercapCapacityKwh -
            nextStorage.supercapKwh +
            ((DEFAULT_ASSUMPTIONS.mainBatteryMaxSocPct / 100) *
              DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh -
              nextStorage.batteryKwh);

          const regenBoost = inputRef.current.brake ? 1.08 : 0.92;
          const regen = computeDownhillRegeneration(
            {
              totalMassKg: seg.totalMassKg,
              elevationDropM: dropM,
              distanceKm: deltaKm,
              speedKmh: Math.max(12, snap.speedKmh),
              regenRecoveryEff: Math.min(0.75, DEFAULT_ASSUMPTIONS.regenRecoveryEff * regenBoost),
              availableStorageHeadroomKwh: headroom
            },
            DEFAULT_ASSUMPTIONS
          );

          metricsRef.current.potentialRegenKwh += regen.electricalRecoveredBeforeStorageKwh;
          if (regen.storedRecoveredKwh > 0) {
            const rAlloc = allocateRegenEnergy(
              nextStorage,
              regen.storedRecoveredKwh,
              Math.max(dtSec / 3600, seg.travelTimeHours),
              DEFAULT_ALLOCATION_POLICY,
              DEFAULT_ASSUMPTIONS
            );
            nextStorage = rAlloc.nextState;
            metricsRef.current.recoveredKwh += rAlloc.batteryAddedKwh + rAlloc.supercapAddedKwh;
            regenActive = true;
            alert = `DOWNHILL REGEN (${pos.gradientPct.toFixed(1)}%): Recovering kinetic/potential energy!`;
          }
        }
      }

      // 3. Wireless Charging when bus is stopped & aligned in an enabled bay
      if (snap.nearbyStopNumber !== null) {
        const stopObj = SAMPLE_STOPS.find((s) => s.stopNumber === snap.nearbyStopNumber);
        if (stopObj) {
          const stopEnabled = !!enabledStops[stopObj.id];
          if (snap.inChargingBay && snap.speedKmh < 4.5 && stopEnabled) {
            const wFactor = DEFAULT_ASSUMPTIONS.weatherSolarFactors[weather];
            const simChargeSec = dtSec * 8; // scaled boarding dwell pace for playable gameplay
            const wRes = computeWirelessTransfer(
              {
                chargerPowerKw: cfg.chargerKw,
                wirelessEfficiency: DEFAULT_ASSUMPTIONS.wirelessEfficiencyTarget,
                powerElectronicsEff: DEFAULT_ASSUMPTIONS.powerElectronicsEff,
                availableDwellTimeSec: stopObj.boardingDurationSec,
                requestedChargingTimeSec: simChargeSec,
                coilAirGapCm: 20,
                isAligned: true,
                isStopEnabled: true,
                stationaryAvailableKwh: stopObj.stationaryBatteryKwh * (0.5 + 0.5 * wFactor)
              },
              DEFAULT_ASSUMPTIONS
            );
            if (wRes.active && wRes.receivedEnergyKwh > 0) {
              const alloc = allocateWirelessEnergy(
                nextStorage,
                wRes.receivedEnergyKwh,
                simChargeSec / 3600,
                DEFAULT_ALLOCATION_POLICY,
                DEFAULT_ASSUMPTIONS
              );
              nextStorage = alloc.nextState;
              const added = alloc.batteryAddedKwh + alloc.supercapAddedKwh;
              metricsRef.current.wirelessKwh += added;
              metricsRef.current.renewableKwh += added * wFactor * stopObj.solarAvailabilityFactor;
              chargingActive = true;
              alert = `CHARGING AT ${stopObj.name} · +${added.toFixed(2)} kWh wireless boost! Hold or press W to depart.`;
            }
          } else if (stopEnabled) {
            alert = `Approaching ${stopObj.name} — steer RIGHT into bay & brake (< 4 km/h) to charge!`;
          } else {
            alert = `${stopObj.name} charger disabled — continue cruising or enable below.`;
          }
        }
      } else if (snap.isOffRoad) {
        alert = 'OFF-ROAD SHOULDER! Steer back onto asphalt to cut rolling drag.';
      }

      storageRef.current = nextStorage;
      busStateRef.current.isCharging = chargingActive;
      busStateRef.current.isRegenerating = regenActive;

      const batSoc = computeSocPct(
        nextStorage.batteryKwh,
        DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh
      );
      const scSoc = computeSocPct(
        nextStorage.supercapKwh,
        DEFAULT_ASSUMPTIONS.supercapCapacityKwh
      );

      setHud({
        distanceKm: snap.distanceKm,
        speedKmh: snap.speedKmh,
        batterySocPct: batSoc,
        supercapSocPct: scSoc,
        energyConsumedKwh: metricsRef.current.consumedKwh,
        energyRecoveredKwh: metricsRef.current.recoveredKwh,
        wirelessReceivedKwh: metricsRef.current.wirelessKwh,
        renewableUsedKwh: metricsRef.current.renewableKwh,
        potentialRegenKwh: metricsRef.current.potentialRegenKwh,
        gradientPct: pos.gradientPct,
        sectionName: pos.currentStop.name,
        isCharging: chargingActive,
        isRegenerating: regenActive,
        isOffRoad: snap.isOffRoad,
        nearbyStopNum: snap.nearbyStopNumber,
        inBay: snap.inChargingBay,
        alertText: alert
      });

      if (batSoc <= DEFAULT_ASSUMPTIONS.mainBatteryMinSocPct + 0.15) {
        setScreen('gameover');
      } else if (snap.distanceKm >= totalRouteKm - 0.05) {
        setScreen('completed');
      }
    },
    [difficulty, weather, enabledStops, totalRouteKm]
  );

  const chargersCount = Object.values(enabledStops).filter(Boolean).length;
  const scoreData = computeGameScore({
    distanceCompletedKm: hud.distanceKm,
    totalRouteKm,
    energyConsumedKwh: hud.energyConsumedKwh,
    wirelessEnergyUsedKwh: hud.wirelessReceivedKwh,
    renewableContributionKwh: hud.renewableUsedKwh,
    regenRecoveredKwh: hud.energyRecoveredKwh,
    potentialRegenAvailableKwh: hud.potentialRegenKwh,
    chargersActivatedCount: chargersCount,
    totalStopsCount: SAMPLE_STOPS.length,
    finalBatterySocPct: hud.batterySocPct,
    initialBatterySocPct: metricsRef.current.initBatPct,
    weatherMode: weather,
    completedRoute: screen === 'completed'
  });

  const bindTouch = (key: keyof DrivingInputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      inputRef.current[key] = true;
    },
    onPointerUp: () => {
      inputRef.current[key] = false;
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
    }
  });

  return (
    <div className="relative min-h-screen pt-20 flex flex-col">
      {/* Full-Viewport 3D Game Arena */}
      <div className="relative w-full h-[calc(100vh-5rem)] min-h-[640px] overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ErrorBoundary
            fallback={
              <div className="h-full flex items-center justify-center bg-[#171717] text-sm text-[#A0A0A0]">
                WebGL is required for the 3D driving arena. Please enable hardware acceleration or use
                the Live Journey 2D simulation.
              </div>
            }
          >
            <DrivingGameScene
              isPlaying={screen === 'playing'}
              weather={weather}
              inputRef={inputRef}
              busStateRef={busStateRef}
              enabledStopMap={enabledStops}
              onPhysicsTick={handlePhysicsTick}
            />
          </ErrorBoundary>
        </div>

        {/* TOP TELEMETRY HUD */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-md border border-white/15 bg-[#171717]/85 backdrop-blur-md px-3 py-2 font-mono text-xs">
            <HudStat label="SPEED" value={`${Math.round(hud.speedKmh)} km/h`} accent="aurora" />
            <HudStat
              label="REMAINING"
              value={`${Math.max(0, totalRouteKm - hud.distanceKm).toFixed(1)} km`}
            />
            <HudStat
              label="BATTERY"
              value={`${hud.batterySocPct.toFixed(0)}%`}
              accent={hud.batterySocPct < 25 ? 'crimson' : 'aurora'}
            />
            <HudStat label="SUPERCAP" value={`${hud.supercapSocPct.toFixed(0)}%`} accent="aurora" />
            <HudStat
              label="GRADE"
              value={`${hud.gradientPct >= 0 ? '+' : ''}${hud.gradientPct.toFixed(1)}%`}
              accent={hud.gradientPct > 3 ? 'crimson' : 'aurora'}
            />
            <HudStat label="SCORE" value={`${scoreData.finalScore}`} accent="aurora" />
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 rounded-md border border-white/15 bg-[#171717]/85 backdrop-blur-md px-2.5 py-1.5 font-mono text-[11px]">
            <span className="text-[#A0A0A0] hidden sm:inline">
              {weather.toUpperCase().replace('_', ' ')}
            </span>
            <button
              type="button"
              onClick={() =>
                setWeather((w) =>
                  w === 'sunny'
                    ? 'cloudy'
                    : w === 'cloudy'
                    ? 'light_rain'
                    : w === 'light_rain'
                    ? 'heavy_monsoon'
                    : 'sunny'
                )
              }
              className="rounded border border-white/15 bg-[#242424] px-2 py-1 text-[#F5F5F5] hover:border-[#39C95A]"
            >
              Weather
            </button>
            {screen === 'playing' && (
              <button
                type="button"
                onClick={() => setScreen('paused')}
                className="inline-flex items-center gap-1 rounded bg-[#242424] border border-white/15 px-2.5 py-1 text-[#F5F5F5]"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause
              </button>
            )}
            {screen !== 'start' && (
              <button
                type="button"
                onClick={() => setScreen('instructions')}
                className="inline-flex items-center gap-1 rounded bg-[#242424] border border-white/15 px-2 py-1 text-[#A0A0A0] hover:text-[#F5F5F5]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* LIVE ROUTE ALERT & ENERGY METRICS BAR */}
        {screen === 'playing' && (
          <div className="pointer-events-none absolute top-20 left-3 right-3 z-20 flex flex-col items-center gap-2">
            <div
              className={`rounded-md border px-4 py-1.5 font-mono text-xs backdrop-blur-md ${
                hud.isCharging
                  ? 'border-[#39C95A] bg-[#39C95A]/20 text-[#39C95A]'
                  : hud.isOffRoad
                  ? 'border-[#A31C1B] bg-[#A31C1B]/30 text-[#F5F5F5]'
                  : 'border-white/15 bg-[#171717]/80 text-[#F5F5F5]'
              }`}
            >
              {hud.alertText}
            </div>
            <div className="flex flex-wrap gap-3 rounded bg-[#171717]/75 px-3 py-1 font-mono text-[10px] text-[#A0A0A0]">
              <span>Section: {hud.sectionName}</span>
              <span className="text-[#A31C1B]">Used: {hud.energyConsumedKwh.toFixed(1)} kWh</span>
              <span className="text-[#39C95A]">Regen: +{hud.energyRecoveredKwh.toFixed(1)} kWh</span>
              <span className="text-[#39C95A]">Wireless: +{hud.wirelessReceivedKwh.toFixed(1)} kWh</span>
            </div>
          </div>
        )}

        {/* MOBILE & MOUSE ON-SCREEN DRIVING CONTROLS */}
        {screen === 'playing' && (
          <div className="absolute bottom-4 left-4 right-4 z-20 flex items-end justify-between pointer-events-none">
            {/* Left: Steering + Stop Quick Toggle */}
            <div className="pointer-events-auto flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  {...bindTouch('left')}
                  aria-label="Steer Left"
                  className="flex h-14 w-14 items-center justify-center rounded-lg border border-white/25 bg-[#171717]/85 text-[#F5F5F5] active:bg-[#39C95A] active:text-[#171717] select-none touch-none"
                >
                  <ChevronLeft className="h-7 w-7" />
                </button>
                <button
                  type="button"
                  {...bindTouch('right')}
                  aria-label="Steer Right"
                  className="flex h-14 w-14 items-center justify-center rounded-lg border border-white/25 bg-[#171717]/85 text-[#F5F5F5] active:bg-[#39C95A] active:text-[#171717] select-none touch-none"
                >
                  <ChevronRight className="h-7 w-7" />
                </button>
              </div>
              <div className="hidden md:block font-mono text-[10px] text-[#F5F5F5]/70 bg-[#171717]/70 px-2 py-1 rounded">
                WASD / ARROWS: Drive &amp; Steer · SPACE: Brake / Dock
              </div>
            </div>

            {/* Center: Quick Stop Charger Toggles */}
            <div className="pointer-events-auto hidden lg:flex items-center gap-1 rounded-md border border-white/15 bg-[#171717]/85 px-2.5 py-1.5">
              <span className="font-mono text-[10px] text-[#A0A0A0] mr-1">CHARGERS:</span>
              {SAMPLE_STOPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    setEnabledStops((prev) => ({ ...prev, [s.id]: !prev[s.id] }))
                  }
                  className={`rounded px-1.5 py-1 font-mono text-[10px] border ${
                    enabledStops[s.id]
                      ? 'border-[#39C95A] bg-[#39C95A]/20 text-[#39C95A]'
                      : 'border-white/10 bg-[#242424] text-[#A0A0A0]'
                  }`}
                >
                  S{s.stopNumber}
                </button>
              ))}
            </div>

            {/* Right: Brake/Regen & Accelerate Pedals */}
            <div className="pointer-events-auto flex gap-2">
              <button
                type="button"
                {...bindTouch('brake')}
                className="flex h-14 px-4 items-center justify-center rounded-lg border border-[#A31C1B] bg-[#A31C1B]/30 font-mono text-xs font-bold text-[#F5F5F5] active:bg-[#A31C1B] select-none touch-none"
              >
                BRAKE / REGEN
              </button>
              <button
                type="button"
                {...bindTouch('accelerate')}
                className="flex h-14 px-5 items-center justify-center rounded-lg border border-[#39C95A] bg-[#39C95A]/25 font-mono text-xs font-bold text-[#39C95A] active:bg-[#39C95A] active:text-[#171717] select-none touch-none"
              >
                DRIVE
              </button>
            </div>
          </div>
        )}

        {/* START SCREEN MODAL */}
        {screen === 'start' && (
          <div className="absolute inset-0 z-30 overflow-y-auto flex items-start sm:items-center justify-center bg-[#171717]/90 backdrop-blur-md p-4 py-6">
            <AuroraWaves variant="game" />
            <CrimsonLightEffects variant="game" />
            <GreenEnergyTrails variant="game" />
            <EnergyParticleField variant="game" />
            <div className="relative z-10 max-w-2xl w-full rounded-lg border border-[#39C95A]/50 bg-[#171717]/90 backdrop-blur-xl p-5 sm:p-8 space-y-5 shadow-2xl my-auto">
              <div className="space-y-2">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#39C95A]">
                  Interactive 3D Electric Bus Driving Simulation
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                  BOARDCHARGE: SAVE THE ENERGY
                </h1>
                <p className="text-sm text-[#A0A0A0]">
                  Drive the electric bus across Kerala&apos;s winding 28 km mountain corridor. Steer
                  into selective wireless charging bays, harvest downhill regenerative braking, and
                  survive monsoon conditions without draining your battery.
                </p>
              </div>

              {/* Difficulty Selection */}
              <div className="space-y-2">
                <div className="font-mono text-xs uppercase text-[#A0A0A0]">Select Difficulty</div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {(['easy', 'normal', 'challenge'] as const).map((d) => {
                    const cfg = DIFFICULTY_SETTINGS[d];
                    const active = difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`rounded border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#39C95A] bg-[#39C95A]/15'
                            : 'border-white/15 bg-[#171717] hover:border-white/35'
                        }`}
                      >
                        <div className="font-mono text-xs font-bold text-[#39C95A]">
                          {cfg.label}
                        </div>
                        <p className="mt-1 text-[11px] text-[#A0A0A0] leading-relaxed">
                          {cfg.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pre-route Stop Charger Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[#A0A0A0]">
                    ACTIVE CORRIDOR CHARGING STOPS ({chargersCount}/8)
                  </span>
                  <span className="text-[#39C95A]">Select ≤ 4 for Smart Stop Bonus</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {SAMPLE_STOPS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setEnabledStops((prev) => ({ ...prev, [s.id]: !prev[s.id] }))
                      }
                      className={`rounded border py-2 font-mono text-[10px] text-center ${
                        enabledStops[s.id]
                          ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A]'
                          : 'border-white/10 bg-[#171717] text-[#A0A0A0]'
                      }`}
                    >
                      <Zap className="h-3 w-3 mx-auto mb-0.5" />
                      S0{s.stopNumber}
                      <span className="block text-[9px] opacity-75">
                        {s.gradientToNextPct >= 0 ? '+' : ''}
                        {s.gradientToNextPct.toFixed(1)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startGame(difficulty)}
                  className="inline-flex items-center gap-2 rounded bg-[#39C95A] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#171717] hover:bg-[#39C95A]/90"
                >
                  <Play className="h-4 w-4" />
                  START DRIVING
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('instructions')}
                  className="inline-flex items-center gap-2 rounded border border-white/25 bg-[#171717] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#F5F5F5] hover:border-[#39C95A]"
                >
                  <HelpCircle className="h-4 w-4 text-[#39C95A]" />
                  INSTRUCTIONS
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INSTRUCTIONS SCREEN */}
        {screen === 'instructions' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#171717]/85 backdrop-blur-md p-4">
            <div className="max-w-xl w-full rounded-lg border border-white/20 bg-[#1d1f1e] p-6 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">
                How to Play BOARDCHARGE
              </h2>
              <div className="space-y-3 text-xs text-[#A0A0A0] leading-relaxed">
                <p>
                  <strong className="text-[#F5F5F5]">1. Drive &amp; Steer:</strong> Use{' '}
                  <code className="text-[#39C95A]">W / ↑</code> to accelerate,{' '}
                  <code className="text-[#39C95A]">S / ↓ / Space</code> to brake, and{' '}
                  <code className="text-[#39C95A]">A / D</code> or{' '}
                  <code className="text-[#39C95A]">← / →</code> to steer (touch buttons on mobile).
                </p>
                <p>
                  <strong className="text-[#F5F5F5]">2. Dock at Charging Stops:</strong> Steer into
                  the right-side bus stop bay with the glowing green ground pad and slow below{' '}
                  <strong className="text-[#F5F5F5]">4 km/h</strong> to activate inductive wireless
                  charging while passengers board.
                </p>
                <p>
                  <strong className="text-[#F5F5F5]">3. Master Downhill Regen:</strong> When
                  descending hills (negative grade %), ease off throttle or tap Brake to capture
                  regenerative energy into your Supercapacitor &amp; Battery.
                </p>
                <p>
                  <strong className="text-[#F5F5F5]">4. Avoid Over-Building:</strong> Activating 4
                  or fewer strategic charging stops unlocks the{' '}
                  <span className="text-[#39C95A]">SMART STOP PLANNER</span> achievement.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => startGame(difficulty)}
                  className="rounded bg-[#39C95A] px-5 py-2.5 font-mono text-xs font-bold text-[#171717]"
                >
                  START DRIVING
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('start')}
                  className="rounded border border-white/20 bg-[#171717] px-5 py-2.5 font-mono text-xs text-[#F5F5F5]"
                >
                  BACK
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAUSE MODAL */}
        {screen === 'paused' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#171717]/80 backdrop-blur-md p-4">
            <div className="max-w-sm w-full rounded-lg border border-white/20 bg-[#1d1f1e] p-6 text-center space-y-5">
              <Gauge className="h-10 w-10 text-[#39C95A] mx-auto" />
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">GAME PAUSED</h2>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('playing')}
                  className="rounded bg-[#39C95A] py-2.5 font-mono text-xs font-bold text-[#171717]"
                >
                  RESUME DRIVING
                </button>
                <button
                  type="button"
                  onClick={() => startGame(difficulty)}
                  className="rounded border border-white/20 bg-[#171717] py-2.5 font-mono text-xs text-[#F5F5F5]"
                >
                  RESTART ROUTE
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('start')}
                  className="rounded border border-white/10 py-2 font-mono text-xs text-[#A0A0A0]"
                >
                  CHANGE DIFFICULTY
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LEVEL COMPLETE / GAME OVER SUMMARY MODAL */}
        {(screen === 'completed' || screen === 'gameover') && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#171717]/90 backdrop-blur-md p-4">
            <AuroraWaves variant="game" />
            <CrimsonLightEffects variant="game" />
            <EnergyParticleField variant="game" />
            <div
              className={`relative z-10 max-w-lg w-full rounded-lg border bg-[#171717]/90 backdrop-blur-xl p-6 sm:p-8 space-y-5 shadow-2xl ${
                screen === 'completed' ? 'border-[#39C95A]/60' : 'border-[#A31C1B]/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span
                    className={`font-mono text-xs uppercase tracking-widest ${
                      screen === 'completed' ? 'text-[#39C95A]' : 'text-[#A31C1B]'
                    }`}
                  >
                    {screen === 'completed' ? 'CORRIDOR COMPLETE' : 'BATTERY RESERVE DEPLETED'}
                  </span>
                  <h2 className="font-display text-3xl font-bold text-[#F5F5F5] mt-1">
                    {screen === 'completed' ? `SCORE: ${scoreData.finalScore} / 100` : 'GAME OVER'}
                  </h2>
                </div>
                {screen === 'completed' ? (
                  <Trophy className="h-10 w-10 text-[#39C95A]" />
                ) : (
                  <AlertTriangle className="h-10 w-10 text-[#A31C1B]" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                <div className="rounded bg-[#171717] p-3">
                  <span className="text-[10px] text-[#A0A0A0] block">DISTANCE</span>
                  <span className="text-[#F5F5F5] font-bold">
                    {hud.distanceKm.toFixed(1)} / {totalRouteKm.toFixed(1)} km
                  </span>
                </div>
                <div className="rounded bg-[#171717] p-3">
                  <span className="text-[10px] text-[#A0A0A0] block">FINAL BATTERY SOC</span>
                  <span className="text-[#39C95A] font-bold">{hud.batterySocPct.toFixed(1)}%</span>
                </div>
                <div className="rounded bg-[#171717] p-3">
                  <span className="text-[10px] text-[#A0A0A0] block">WIRELESS RECEIVED</span>
                  <span className="text-[#39C95A] font-bold">
                    +{hud.wirelessReceivedKwh.toFixed(2)} kWh
                  </span>
                </div>
                <div className="rounded bg-[#171717] p-3">
                  <span className="text-[10px] text-[#A0A0A0] block">REGEN RECOVERED</span>
                  <span className="text-[#39C95A] font-bold">
                    +{hud.energyRecoveredKwh.toFixed(2)} kWh
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase text-[#A0A0A0]">
                  UNLOCKED ACHIEVEMENTS (GAME SCORING ASSUMPTIONS)
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                  {[
                    'ENERGY MASTER',
                    'SMART STOP PLANNER',
                    'MONSOON SURVIVOR',
                    'REGENERATION EXPERT'
                  ].map((badge) => {
                    const unlocked = scoreData.achievements.includes(badge);
                    return (
                      <div
                        key={badge}
                        className={`rounded border px-2.5 py-2 text-center ${
                          unlocked
                            ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A] font-semibold'
                            : 'border-white/10 bg-[#171717] text-[#A0A0A0]/50'
                        }`}
                      >
                        {badge}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => startGame(difficulty)}
                  className="inline-flex items-center gap-2 rounded bg-[#39C95A] px-5 py-2.5 font-mono text-xs font-bold text-[#171717]"
                >
                  <RotateCcw className="h-4 w-4" />
                  PLAY AGAIN
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('start')}
                  className="rounded border border-white/20 bg-[#171717] px-5 py-2.5 font-mono text-xs text-[#F5F5F5]"
                >
                  MAIN MENU
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const HudStat: React.FC<{
  label: string;
  value: string;
  accent?: 'aurora' | 'crimson';
}> = ({ label, value, accent }) => (
  <div className="px-2 border-r border-white/10 last:border-none">
    <div className="text-[9px] text-[#A0A0A0]">{label}</div>
    <div
      className={`text-sm font-bold ${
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
