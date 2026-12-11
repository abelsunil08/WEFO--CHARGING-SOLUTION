import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Camera,
  CloudSun,
  ChevronDown,
  ChevronUp,
  Gauge,
} from 'lucide-react';
import { WeatherCondition } from '../../simulation/wefo/assumptions';
import { JourneyCameraMode } from './CameraController';
import { JourneyRunState, JourneyTelemetry } from './AutomaticJourney';

interface JourneyControllerProps {
  telemetry: JourneyTelemetry;
  runState: JourneyRunState;
  speedMultiplier: number;
  weather: WeatherCondition;
  cameraMode: JourneyCameraMode;
  cutawayMode?: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onSpeedChange: (speed: number) => void;
  onWeatherChange: (w: WeatherCondition) => void;
  onCameraChange: (c: JourneyCameraMode) => void;
  onToggleCutaway?: () => void;
}

const CAMERA_OPTIONS: { id: JourneyCameraMode; label: string }[] = [
  { id: 'cinematic', label: 'Cinematic Follow' },
  { id: 'side', label: 'Side View' },
  { id: 'front', label: 'Front View' },
  { id: 'rear', label: 'Rear View' },
  { id: 'overhead', label: 'Overhead Route' },
  { id: 'wide', label: 'Wide Environment' },
];

const WEATHER_OPTIONS: { id: WeatherCondition; label: string }[] = [
  { id: 'sunny', label: 'Sunny' },
  { id: 'cloudy', label: 'Cloudy' },
  { id: 'monsoon', label: 'Heavy Monsoon' },
];

export const JourneyController: React.FC<JourneyControllerProps> = ({
  telemetry,
  runState,
  speedMultiplier,
  weather,
  cameraMode,
  cutawayMode = false,
  onStart,
  onPause,
  onResume,
  onRestart,
  onSpeedChange,
  onWeatherChange,
  onCameraChange,
  onToggleCutaway,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);

  return (
    <>
      {/* Top-Left Compact Telemetry Strip (never blocks center bus viewport) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-20 flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto bg-[#171717]/95 border border-white/15 px-4 py-3 max-w-xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A0A0A0] mb-1.5">
            <span className="font-semibold text-white">{telemetry.phaseLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Stop: {telemetry.currentStopName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              Grade {telemetry.gradePct >= 0 ? '+' : ''}
              {telemetry.gradePct.toFixed(1)}%
            </span>
          </div>

          {/* Progress Track */}
          <div className="w-full h-1.5 bg-white/10 overflow-hidden mb-2.5">
            <div
              className="h-full bg-[#39C95A] transition-all duration-150"
              style={{ width: `${telemetry.progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-x-4 gap-y-2 text-xs">
            <div>
              <div className="text-[11px] text-[#A0A0A0]">Speed</div>
              <div className="font-mono-tabular font-semibold text-white">
                {telemetry.speedKmh.toFixed(0)} km/h
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#A0A0A0]">Travelled</div>
              <div className="font-mono-tabular font-semibold text-white">
                {telemetry.distanceKm.toFixed(2)} km
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#A0A0A0]">Remaining</div>
              <div className="font-mono-tabular font-semibold text-white">
                {telemetry.remainingKm.toFixed(2)} km
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#A0A0A0]">Battery</div>
              <div className="font-mono-tabular font-semibold text-[#39C95A]">
                {telemetry.batteryPct.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#A0A0A0]">Supercap</div>
              <div className="font-mono-tabular font-semibold text-[#39C95A]">
                {telemetry.supercapPct.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#A0A0A0]">Consumed</div>
              <div className="font-mono-tabular font-semibold text-[#e05250]">
                {telemetry.consumedEnergyKwh.toFixed(2)} kWh
              </div>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#A0A0A0]">
            <span>
              Wireless:{' '}
              <strong className="font-mono-tabular text-[#39C95A]">
                +{telemetry.wirelessEnergyKwh.toFixed(2)} kWh
              </strong>
            </span>
            <span>
              Regen:{' '}
              <strong className="font-mono-tabular text-[#39C95A]">
                +{telemetry.regenEnergyKwh.toFixed(2)} kWh
              </strong>
            </span>
            <span>
              Losses:{' '}
              <strong className="font-mono-tabular text-[#e05250]">
                -{telemetry.lossesKwh.toFixed(2)} kWh
              </strong>
            </span>
            <span className="ml-auto text-[10px] tracking-wide text-[#A0A0A0]">
              SIMULATED ESTIMATES — NOT FIELD MEASUREMENTS
            </span>
          </div>
        </div>

        {/* Active Wireless Charging / Regen Indicator Banner */}
        {(telemetry.isCharging || telemetry.isRegenerating) && (
          <div className="pointer-events-auto bg-[#171717]/95 border border-[#39C95A]/60 px-3.5 py-2.5 text-xs">
            <div className="font-semibold text-[#39C95A]">
              {telemetry.isCharging
                ? 'Wireless Opportunity Charging Active'
                : 'Regenerative Braking Recovery Active'}
            </div>
            <div className="font-mono-tabular text-white mt-0.5">
              {telemetry.isCharging
                ? `${telemetry.chargingPowerKw.toFixed(0)} kW transfer · ${telemetry.dwellSecondsRemaining.toFixed(1)}s dwell left`
                : `Recovering downhill kinetic & potential energy`}
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(960px,95vw)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 flex items-center gap-1.5 bg-[#171717]/95 border border-white/15 px-3 py-1 text-xs font-medium text-[#A0A0A0] hover:text-white transition-colors cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show Journey Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full bg-[#171717]/95 border border-white/15 px-4 py-3 flex flex-col gap-3">
            {/* Primary Journey Transport Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {runState === 'idle' && (
                  <button
                    type="button"
                    onClick={onStart}
                    className="inline-flex items-center gap-2 bg-[#39C95A] text-[#171717] font-bold text-xs px-4 py-2 hover:bg-[#46db68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>START JOURNEY</span>
                  </button>
                )}

                {runState === 'running' && (
                  <button
                    type="button"
                    onClick={onPause}
                    className="inline-flex items-center gap-2 bg-white text-[#171717] font-bold text-xs px-4 py-2 hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>PAUSE</span>
                  </button>
                )}

                {runState === 'paused' && (
                  <button
                    type="button"
                    onClick={onResume}
                    className="inline-flex items-center gap-2 bg-[#39C95A] text-[#171717] font-bold text-xs px-4 py-2 hover:bg-[#46db68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>RESUME</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex items-center gap-1.5 border border-white/20 text-white text-xs font-semibold px-3.5 py-2 hover:border-white/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RESTART</span>
                </button>
              </div>

              {/* Simulation Speed */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-[#A0A0A0] whitespace-nowrap">
                  <Gauge className="w-3.5 h-3.5" />
                  <span>Speed</span>
                </span>
                <div className="flex items-center border border-white/15 bg-[#1e1e1e]">
                  {[1, 2, 4].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onSpeedChange(spd)}
                      className={`px-2.5 py-1 text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                        speedMultiplier === spd
                          ? 'bg-[#39C95A] text-[#171717]'
                          : 'text-[#A0A0A0] hover:text-white'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Weather / Monsoon Mode Selector */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-[#A0A0A0] whitespace-nowrap">
                  <CloudSun className="w-3.5 h-3.5" />
                  <span>Weather</span>
                </span>
                <div className="flex items-center border border-white/15 bg-[#1e1e1e]">
                  {WEATHER_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onWeatherChange(w.id)}
                      className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        weather === w.id
                          ? 'bg-white text-[#171717] font-semibold'
                          : 'text-[#A0A0A0] hover:text-white'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Camera Angle Selector Row */}
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] mr-1 whitespace-nowrap">
                <Camera className="w-3.5 h-3.5" />
                <span>Camera</span>
              </span>
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onCameraChange(cam.id)}
                  className={`px-2.5 py-1 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cameraMode === cam.id
                      ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A]'
                      : 'border-white/15 text-[#A0A0A0] hover:text-white hover:border-white/30'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
              {onToggleCutaway && (
                <button
                  type="button"
                  onClick={onToggleCutaway}
                  className={`ml-auto px-2.5 py-1 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cutawayMode
                      ? 'border-[#39C95A] bg-[#39C95A] text-[#171717]'
                      : 'border-white/20 text-[#F5F5F5] hover:border-[#39C95A]'
                  }`}
                >
                  {cutawayMode ? 'X-Ray Active' : 'X-Ray Cutaway'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
