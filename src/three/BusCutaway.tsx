import React, { useState } from 'react';
import { motion } from 'framer-motion';

export interface BusComponentSpec {
  id: string;
  name: string;
  shortTag: string;
  role: string;
  bullets: string[];
  accent: 'aurora' | 'crimson' | 'neutral';
  x: number;
  y: number;
  w: number;
  h: number;
}

const BUS_COMPONENTS: BusComponentSpec[] = [
  {
    id: 'receiving-coil',
    name: 'Receiving Coil',
    shortTag: 'WPT RX',
    role: 'Mounted beneath the bus chassis to couple magnetically with ground coils at selected stops.',
    bullets: [
      'Receives energy through resonant inductive coupling across an illustrative air gap (15–25 cm design assumption).',
      'Transfers electrical energy through onboard rectifier and power electronics.'
    ],
    accent: 'aurora',
    x: 245,
    y: 232,
    w: 150,
    h: 22
  },
  {
    id: 'power-electronics',
    name: 'Power Electronics',
    shortTag: 'DC-DC / INV',
    role: 'High-efficiency conversion stage conditioning AC/DC bus power.',
    bullets: [
      'Regulates and conditions electrical energy from wireless receiver and traction inverter.',
      'Manages voltage matching between the supercapacitor, battery, and motor.'
    ],
    accent: 'neutral',
    x: 265,
    y: 170,
    w: 110,
    h: 46
  },
  {
    id: 'supercapacitor',
    name: 'Supercapacitor',
    shortTag: 'HIGH POWER',
    role: 'Rapid-response energy buffer that shields the main battery from steep power spikes.',
    bullets: [
      'Handles rapid energy absorption during short passenger-boarding wireless charges.',
      'Supports short-duration high-power acceleration and steep uphill climbs.',
      'Captures high-power regenerative braking pulses without stressing battery chemistry.'
    ],
    accent: 'aurora',
    x: 130,
    y: 170,
    w: 115,
    h: 46
  },
  {
    id: 'main-battery',
    name: 'Main Battery',
    shortTag: 'ENERGY PACK',
    role: 'High-energy lithium-ion pack providing sustained route endurance.',
    bullets: [
      'Stores energy for longer distances across hilly and flat corridor segments.',
      'Provides sustained propulsion energy rather than absorbing abrupt braking spikes.'
    ],
    accent: 'aurora',
    x: 395,
    y: 162,
    w: 175,
    h: 54
  },
  {
    id: 'bms',
    name: 'Battery Management System',
    shortTag: 'BMS SAFETY',
    role: 'Continuous pack diagnostics, cell balancing, and thermal protection.',
    bullets: [
      'Monitors cell voltage, pack temperature, current, and state-of-charge safety limits.',
      'Enforces charge/discharge boundaries to preserve battery longevity.'
    ],
    accent: 'crimson',
    x: 430,
    y: 116,
    w: 105,
    h: 34
  },
  {
    id: 'emc',
    name: 'Energy Management Controller',
    shortTag: 'ALLOCATION CPU',
    role: 'Intelligent coordinator routing power dynamically between storage units and traction.',
    bullets: [
      'Allocates wireless and regenerative energy between supercapacitor and main battery.',
      'Adapts power split based on road gradient, SOC limits, and upcoming stop schedule.'
    ],
    accent: 'aurora',
    x: 270,
    y: 116,
    w: 135,
    h: 34
  },
  {
    id: 'electric-motor',
    name: 'Electric Motor / Generator',
    shortTag: 'TRACTION / REGEN',
    role: 'Reversible electric machine driving the rear axle or recovering braking energy.',
    bullets: [
      'Converts electrical energy into high-torque uphill propulsion.',
      'Operates as a generator during downhill braking to recover kinetic/potential energy.'
    ],
    accent: 'crimson',
    x: 590,
    y: 176,
    w: 90,
    h: 52
  }
];

export const BusCutaway: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('receiving-coil');
  const [flowMode, setFlowMode] = useState<'wireless' | 'uphill' | 'regen'>('wireless');

  const selected = BUS_COMPONENTS.find((c) => c.id === selectedId) ?? BUS_COMPONENTS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-8 rounded-md border border-white/15 bg-[#1d1f1e] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-xs uppercase tracking-wider text-[#A0A0A0]">
            Interactive Bus Engineering Cutaway · Click any subsystem
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'wireless', label: 'Wireless Boarding' },
                { id: 'uphill', label: 'Uphill Climb' },
                { id: 'regen', label: 'Downhill Regen' }
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFlowMode(m.id)}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  flowMode === m.id
                    ? 'bg-[#39C95A] text-[#171717] font-semibold'
                    : 'bg-[#171717] text-[#A0A0A0] hover:text-[#F5F5F5]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <svg
          viewBox="0 0 760 310"
          className="w-full h-auto rounded bg-[#171717] border border-white/10"
          role="img"
          aria-label="Interactive electric bus technical cutaway"
        >
          <rect x="0" y="275" width="760" height="35" fill="#1e1e1e" />
          <line x1="0" y1="275" x2="760" y2="275" stroke="#3a3a3a" strokeWidth="2" />
          <rect
            x="240"
            y="272"
            width="160"
            height="8"
            rx="2"
            fill={flowMode === 'wireless' ? '#39C95A' : '#555555'}
          />
          <text x="320" y="297" textAnchor="middle" fill="#A0A0A0" fontSize="10" fontFamily="monospace">
            GROUND TRANSMISSION COIL (ILLUSTRATIVE 15–25 CM AIR GAP)
          </text>

          {/* White-and-Black Low-Floor CODE GAVA Curved-Profile Electric Bus Cutaway Silhouette */}
          <path
            d="M 55 244 L 55 110 Q 56 64 114 58 Q 390 48 672 58 Q 716 60 722 104 L 725 244 Z"
            fill="#121415"
            stroke="#5e6562"
            strokeWidth="2"
          />
          {/* Contoured White Outer Roof Crown + Sleeper HVAC Pod */}
          <path
            d="M 65 76 Q 72 58 114 58 Q 390 48 672 58 Q 712 60 718 82 L 65 80 Z"
            fill="#eef0ef"
          />
          {/* White Wheel Surrounds + Lower Rocker Sill (Piano Black Center Waist Matching Video) */}
          <path
            d="M 55 204 L 110 204 Q 163 186 218 204 L 222 222 L 560 222 L 568 204 Q 620 186 676 204 L 724 204 L 725 244 L 655 244 A 34 34 0 0 0 585 244 L 198 244 A 34 34 0 0 0 128 244 L 55 244 Z"
            fill="#f1f2f1"
          />
          {/* Black Glass Window Band + Dipped Curb Sightline Edge */}
          <rect x="70" y="84" width="110" height="88" rx="4" fill="#18272e" stroke="#2f3538" />
          <rect x="190" y="84" width="128" height="88" rx="3" fill="#18272e" stroke="#2f3538" />
          <rect x="330" y="84" width="132" height="88" rx="3" fill="#18272e" stroke="#2f3538" />
          <rect x="474" y="84" width="132" height="88" rx="3" fill="#18272e" stroke="#2f3538" />
          <rect x="616" y="84" width="90" height="96" rx="4" fill="#18272e" stroke="#2f3538" />
          {/* 3 Double-Leaf Door Vertical Frame Seams */}
          <line x1="125" y1="84" x2="125" y2="236" stroke="#3c4347" strokeWidth="1.5" />
          <line x1="396" y1="84" x2="396" y2="236" stroke="#3c4347" strokeWidth="1.5" />
          <line x1="658" y1="84" x2="658" y2="236" stroke="#3c4347" strokeWidth="1.5" />
          {/* CODE GAVA Branding Decal on White Lower Body */}
          <text x="448" y="232" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="14" fill="#171717">
            CODE <tspan fill="#39C95A">GAVA</tspan>
          </text>
          <rect x="448" y="218" width="94" height="2.5" fill="#39C95A" />

          {/* Commercial 295/80R22.5 Matte Rubber Tires & 10-Lug Alloy Rims */}
          <circle cx="163" cy="248" r="28" fill="#141615" stroke="#2b2e2f" strokeWidth="5" />
          <circle cx="163" cy="248" r="14" fill="#cfd5d8" stroke="#858c8f" strokeWidth="2" />
          <circle cx="163" cy="248" r="5" fill="#232628" />
          <circle cx="620" cy="248" r="28" fill="#141615" stroke="#2b2e2f" strokeWidth="5" />
          <circle cx="620" cy="248" r="14" fill="#cfd5d8" stroke="#858c8f" strokeWidth="2" />
          <circle cx="620" cy="248" r="5" fill="#232628" />

          {flowMode === 'wireless' && (
            <>
              <line x1="320" y1="270" x2="320" y2="254" stroke="#39C95A" strokeWidth="3" className="animate-dash-flow" />
              <path
                d="M 320 232 L 320 193 L 245 193 M 375 193 L 395 193"
                fill="none"
                stroke="#39C95A"
                strokeWidth="2.5"
                className="animate-dash-flow"
              />
            </>
          )}

          {flowMode === 'uphill' && (
            <path
              d="M 188 193 L 265 193 M 482 193 L 375 193 M 375 193 L 590 198"
              fill="none"
              stroke="#A31C1B"
              strokeWidth="2.8"
              className="animate-dash-flow"
            />
          )}

          {flowMode === 'regen' && (
            <path
              d="M 590 202 L 375 202 L 245 202 M 375 190 L 395 190"
              fill="none"
              stroke="#39C95A"
              strokeWidth="2.8"
              className="animate-dash-flow"
            />
          )}

          {BUS_COMPONENTS.map((comp) => {
            const isSelected = comp.id === selectedId;
            const strokeColor = isSelected
              ? '#39C95A'
              : comp.accent === 'crimson'
              ? '#A31C1B'
              : comp.accent === 'aurora'
              ? '#2e8b48'
              : '#707874';

            return (
              <g
                key={comp.id}
                onClick={() => setSelectedId(comp.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedId(comp.id);
                }}
                aria-label={`Inspect ${comp.name}`}
              >
                <rect
                  x={comp.x}
                  y={comp.y}
                  width={comp.w}
                  height={comp.h}
                  rx="4"
                  fill={isSelected ? 'rgba(57, 201, 90, 0.24)' : '#1a1d1b'}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
                <text
                  x={comp.x + comp.w / 2}
                  y={comp.y + comp.h / 2 + 4}
                  textAnchor="middle"
                  fill="#F5F5F5"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                >
                  {comp.shortTag}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap gap-2">
          {BUS_COMPONENTS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`rounded px-2.5 py-1 text-xs font-mono border transition-colors ${
                c.id === selectedId
                  ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A]'
                  : 'border-white/10 bg-[#171717] text-[#A0A0A0] hover:text-[#F5F5F5]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={selected.id}
        initial={{ opacity: 0.7, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="lg:col-span-4 rounded-md border border-[#39C95A]/35 bg-[#1d1f1e] p-5 space-y-4"
      >
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#39C95A]">
            {selected.shortTag}
          </span>
          <h3 className="font-display text-xl font-bold text-[#F5F5F5] mt-1">{selected.name}</h3>
        </div>
        <p className="text-sm text-[#F5F5F5]/90 leading-relaxed">{selected.role}</p>
        <ul className="space-y-2 border-t border-white/10 pt-3">
          {selected.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-[#A0A0A0] leading-relaxed">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#39C95A]" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="rounded bg-[#171717] border border-white/10 p-3 text-[11px] font-mono text-[#A0A0A0]">
          Active Mode:{' '}
          <span className="text-[#39C95A]">
            {flowMode === 'wireless'
              ? 'Wireless Boarding Charge (Ground Coil → Supercap/Battery)'
              : flowMode === 'uphill'
              ? 'High-Load Uphill Climb (Battery + Supercap → Motor)'
              : 'Downhill Regeneration (Motor Generator → Supercap/Battery)'}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
