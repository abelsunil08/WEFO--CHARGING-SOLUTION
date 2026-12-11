import React, { useCallback, useState } from 'react';
import { VEHICLE_ASSUMPTIONS, WeatherCondition } from '../simulation/wefo/assumptions';
import { ROUTE_STOPS, SIMULATED_CORRIDOR_KM } from '../simulation/wefo/routeConfig';
import { ROUTE_CONFIG } from '../data/routeConfig';
import { detectWebGLCapabilities } from '../utils/webglDetect';
import { WebGLCanvasShell } from '../three/journey/WebGLCanvasShell';
import {
  AutomaticJourneyScene,
  JourneyRunState,
  JourneyTelemetry,
} from '../three/journey/AutomaticJourney';
import { JourneyCameraMode } from '../three/journey/CameraController';
import { JourneyController } from '../three/journey/JourneyController';
import { EnergyDashboard } from '../components/energy/WefoEnergyDashboard';
import { AssumptionsPanel } from '../components/common/AssumptionsPanel';
import { SimulatedBadge } from '../components/common/SimulatedBadge';
import { SectionBackground } from '../components/background/SectionBackground';

const INITIAL_TELEMETRY: JourneyTelemetry = {
  runState: 'idle',
  speedKmh: 0,
  distanceKm: 0,
  remainingKm: SIMULATED_CORRIDOR_KM,
  progressPct: 0,
  currentStopName: ROUTE_STOPS[0].name,
  phaseLabel: 'Ready at Valley Depot',
  gradePct: 0,
  batteryPct: VEHICLE_ASSUMPTIONS.initialBatteryPct,
  supercapPct: VEHICLE_ASSUMPTIONS.initialSupercapPct,
  wirelessEnergyKwh: 0,
  regenEnergyKwh: 0,
  consumedEnergyKwh: 0,
  lossesKwh: 0,
  isCharging: false,
  chargingPowerKw: 0,
  dwellSecondsRemaining: 0,
  activeStopHasCharger: true,
  isRegenerating: false,
};

const HOTSPOT_DETAILS: Record<string, { title: string; summary: string }> = {
  'battery-enclosure': {
    title: 'Main Traction Battery (240 kWh LFP Assumed)',
    summary:
      'Underfloor modular LFP pack supplying sustained hill-climbing propulsion and longer-distance energy reserves between priority wireless stops.',
  },
  'wireless-receiver': {
    title: 'Underbody WPT Receiver Coil (~15–25 cm Air Gap Assumption)',
    summary:
      'Captures resonant inductive energy only when aligned over an active charging pad while passenger boarding doors open.',
  },
  supercapacitor: {
    title: 'Roof Supercapacitor Bank (4.5 kWh High-C Buffer)',
    summary:
      'Handles short-duration high-power bursts during departure, steep uphill starts, and rapid regenerative braking capture.',
  },
  'power-electronics': {
    title: 'Bidirectional DC-DC & Traction Inverter Array',
    summary:
      'Routes energy dynamically between main battery, supercapacitor, wireless receiver rectification, and electric traction motor.',
  },
  'electric-motor': {
    title: 'Reversible Electric Traction Motor & Axle Drive',
    summary:
      'Delivers propulsion uphill and operates as a regenerative generator downhill, subject to mechanical braking blend and efficiency bounds.',
  },
};

export const LiveSimulation: React.FC = () => {
  const [runState, setRunState] = useState<JourneyRunState>('idle');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [weather, setWeather] = useState<WeatherCondition>('sunny');
  const [cameraMode, setCameraMode] = useState<JourneyCameraMode>('cinematic');
  const [cutawayMode, setCutawayMode] = useState<boolean>(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>('wireless-receiver');
  const [resetToken, setResetToken] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<JourneyTelemetry>(INITIAL_TELEMETRY);
  const [caps] = useState(() => detectWebGLCapabilities());

  const handleComplete = useCallback(() => {
    setRunState('completed');
  }, []);

  const handleRestart = () => {
    setRunState('idle');
    setResetToken((n) => n + 1);
  };

  const activeHotspot = selectedHotspotId ? HOTSPOT_DETAILS[selectedHotspotId] : null;

  return (
    <div className="bg-[#171717] text-white pt-20">
      {/* Full-Viewport Automatic 3D Route Simulation (Zero Manual Driving Controls) */}
      <section className="relative w-full h-[calc(100vh-5rem)] min-h-[620px] overflow-hidden border-b border-white/10">
        <WebGLCanvasShell
          cameraPosition={[-205, 8, 125]}
          fov={42}
          className="w-full h-full"
          fallbackTitle="CODE GAVA Automatic Kerala Hill Route"
          fallbackSubtitle="Automatic route simulation with wireless stop alignment, passenger boarding, and regenerative recovery."
        >
          <AutomaticJourneyScene
            runState={runState}
            speedMultiplier={speedMultiplier}
            weather={weather}
            cameraMode={cameraMode}
            resetToken={resetToken}
            simplifiedVegetation={caps.isMobile || caps.isSoftwareGl}
            cutawayMode={cutawayMode}
            selectedHotspotId={selectedHotspotId}
            onSelectHotspot={setSelectedHotspotId}
            onTelemetry={setTelemetry}
            onJourneyComplete={handleComplete}
          />
        </WebGLCanvasShell>

        <JourneyController
          telemetry={telemetry}
          runState={runState}
          speedMultiplier={speedMultiplier}
          weather={weather}
          cameraMode={cameraMode}
          cutawayMode={cutawayMode}
          onStart={() => setRunState('running')}
          onPause={() => setRunState('paused')}
          onResume={() => setRunState('running')}
          onRestart={handleRestart}
          onSpeedChange={setSpeedMultiplier}
          onWeatherChange={setWeather}
          onCameraChange={setCameraMode}
          onToggleCutaway={() => setCutawayMode((v) => !v)}
        />

        {cutawayMode && activeHotspot && (
          <div className="pointer-events-auto hidden md:block absolute top-4 right-4 z-20 w-80 bg-[#171717]/95 border border-[#39C95A]/50 p-3.5 text-xs">
            <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#39C95A]">
              X-Ray Subsystem Selected
            </div>
            <div className="font-display font-bold text-white text-sm mt-1">
              {activeHotspot.title}
            </div>
            <p className="text-[#A0A0A0] mt-1.5 leading-relaxed">{activeHotspot.summary}</p>
            <div className="text-[10px] text-[#A0A0A0] mt-2">
              Click glowing components inside the 3D chassis to inspect.
            </div>
          </div>
        )}
      </section>

      {/* Below-Viewport Live Energy Balance, Configurable Route Template & Stop Schedule */}
      <SectionBackground mode="telemetry" className="bg-[#171717]/80 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <SimulatedBadge />
              <span className="font-mono-tabular text-xs uppercase tracking-wider text-[#A0A0A0]">
                ILLUSTRATIVE DEMONSTRATION ROUTE · FULLY AUTOMATIC CORRIDOR
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Autonomous Kerala Hill Corridor Telemetry
            </h1>
            <p className="text-xs text-[#A0A0A0] mt-1 font-mono-tabular">
              START: {ROUTE_CONFIG.startPointLabel} · END: {ROUTE_CONFIG.endPointLabel} ·
              DISTANCE: {ROUTE_CONFIG.distanceLabel} ({SIMULATED_CORRIDOR_KM.toFixed(1)} km demo spline) ·
              TOTAL STOPS: {ROUTE_CONFIG.totalStopsLabel} ({ROUTE_STOPS.length} stop sequence)
            </p>
          </div>
        </div>

        <EnergyDashboard
          batteryPct={telemetry.batteryPct}
          supercapPct={telemetry.supercapPct}
          wirelessKwh={telemetry.wirelessEnergyKwh}
          regenKwh={telemetry.regenEnergyKwh}
          consumedKwh={telemetry.consumedEnergyKwh}
          lossesKwh={telemetry.lossesKwh}
        />

        <div className="bg-[#171717]/80 backdrop-blur-md border border-white/15 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-bold text-white">
              Corridor Stop Infrastructure (Sample Route)
            </h2>
            <span className="text-xs text-[#A0A0A0]">
              Non-charging stops open doors for passenger boarding without wireless energy transfer
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {ROUTE_STOPS.map((stop, idx) => (
              <div
                key={stop.id}
                className={`border p-4 ${
                  stop.hasWirelessCharger
                    ? 'border-[#39C95A]/40 bg-[#171717]'
                    : 'border-white/10 bg-[#191919]'
                }`}
              >
                <div className="font-mono-tabular text-[11px] text-[#A0A0A0]">
                  Stop 0{idx + 1} · {stop.typicalCrowd} Crowd
                </div>
                <div className="font-display text-sm font-bold text-white mt-1">{stop.name}</div>
                <div
                  className={`text-xs font-semibold mt-2 ${
                    stop.hasWirelessCharger ? 'text-[#39C95A]' : 'text-[#A0A0A0]'
                  }`}
                >
                  {stop.hasWirelessCharger
                    ? `Wireless Pad (${stop.maxChargerPowerKw} kW)`
                    : 'Standard Shelter (No Pad)'}
                </div>
                <div className="text-[11px] text-[#A0A0A0] mt-1 font-mono-tabular">
                  {stop.hasSolarRoof ? `Solar Roof: ${stop.solarArrayKw} kW` : 'Grid Shelter'} ·
                  Grade {stop.upcomingGradePct >= 0 ? '+' : ''}
                  {stop.upcomingGradePct}%
                </div>
              </div>
            ))}
          </div>
        </div>

        <AssumptionsPanel />
        </div>
      </SectionBackground>
    </div>
  );
};
