import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mountain, Zap, Cpu, Compass, Recycle } from 'lucide-react';
import { BusCutaway } from '../../three/BusCutaway';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    num: 'CHAPTER 01',
    title: 'THE CHALLENGE',
    icon: Mountain,
    accent: 'crimson',
    summary:
      'Operating electric buses across Kerala’s steep Western Ghats foothills and monsoon corridors presents coupled operational hurdles.',
    points: [
      'High uphill energy demand increases traction current and pack depletion.',
      'Deploying high-power chargers at every rural or hill bus stop is costly and impractical.',
      'Monsoon cloud cover creates solar variability without eliminating diffuse irradiance.',
      'Steep descents create major regenerative braking opportunities that standard batteries absorb inefficiently.',
      'Battery lifecycle degradation demands responsible second-life screening and circular material recovery.'
    ]
  },
  {
    num: 'CHAPTER 02',
    title: 'THE BOARDCHARGE IDEA',
    icon: Zap,
    accent: 'aurora',
    summary:
      'Instead of oversizing onboard batteries or electrifying every stop, the bus charges selectively while passengers board.',
    points: [
      'Ground transmission coil embeds flush beneath selected high-priority stop bays.',
      'Bus alignment sensors verify safe positioning over the ground pad during passenger boarding.',
      'Localized resonant inductive transfer delivers rapid bursts without manual plug-in cables.',
      'Supercapacitor absorbs rapid boarding energy bursts without stressing the main lithium battery.'
    ]
  },
  {
    num: 'CHAPTER 03',
    title: 'THE HYBRID ENERGY SYSTEM',
    icon: Cpu,
    accent: 'aurora',
    summary:
      'A coordinated onboard powertrain pairs high-power supercapacitors with a sustained-energy main battery.',
    points: [
      'Receiving coil + power electronics condition wireless energy onto the DC bus.',
      'Supercapacitor manages rapid charging pulses, acceleration peaks, and downhill regen.',
      'Main battery delivers steady range across multi-kilometer corridor segments.',
      'Reversible electric motor transitions seamlessly between uphill propulsion and downhill generation.'
    ]
  },
  {
    num: 'CHAPTER 04',
    title: 'THE INTELLIGENT PLANNER',
    icon: Compass,
    accent: 'aurora',
    summary:
      'Our core engineering contribution: deciding WHICH stops need wireless chargers and WHEN charging makes energetic sense.',
    points: [
      'Evaluates passenger waiting time, crowd density, road gradient, and next-segment energy demand.',
      'Factors in solar roof availability and upcoming downhill regeneration opportunities.',
      'Avoids installing chargers right before steep descents where gravity will recharge the bus.',
      'Adapts recommendations dynamically when monsoon weather reduces solar supply or alters dwell times.'
    ]
  },
  {
    num: 'CHAPTER 05',
    title: 'CIRCULAR ENERGY',
    icon: Recycle,
    accent: 'aurora',
    summary:
      'Retired EV batteries—once screened and certified—form stationary buffers under solar-roofed bus stops.',
    points: [
      'Used EV Battery → Professional Health Assessment → Second-Life Stationary Storage.',
      'Solar Roofs charge stationary packs between bus arrivals, buffering grid demand.',
      'Continuous diagnostics determine Further Assessment vs. Certified Material Recycling.',
      'Digital Battery Passport tracks chemistry, State of Health (SoH), thermal history, and end-of-life routing.'
    ]
  }
];

export const StoryChapters: React.FC = () => {
  const [plannerDemoStep, setPlannerDemoStep] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.story-chapter-block').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.25, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              once: true
            }
          }
        );
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story-chapters"
      ref={containerRef}
      className="mx-auto max-w-7xl px-4 sm:px-6 py-20 space-y-16"
    >
      <div className="space-y-3 border-b border-white/10 pb-8">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#39C95A]">
          System Architecture Narrative · 5 Chapters
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F5F5F5]">
          From Corridor Challenge to Circular Mobility
        </h2>
      </div>

      <div className="space-y-16">
        {CHAPTERS.map((ch, idx) => {
          const Icon = ch.icon;
          const isCrimson = ch.accent === 'crimson';
          return (
            <div
              key={ch.num}
              className="story-chapter-block grid gap-8 lg:grid-cols-12 items-start border-b border-white/10 pb-14 last:border-none"
            >
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <Icon className={`h-4 w-4 ${isCrimson ? 'text-[#A31C1B]' : 'text-[#39C95A]'}`} />
                  <span className={isCrimson ? 'text-[#A31C1B]' : 'text-[#39C95A]'}>{ch.num}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F5F5]">
                  {ch.title}
                </h3>
                <p className="text-sm sm:text-base text-[#A0A0A0] leading-relaxed">{ch.summary}</p>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="divide-y divide-white/10 rounded-md border border-white/10 bg-[#1d1f1e]">
                  {ch.points.map((pt, pIdx) => (
                    <motion.div
                      key={pt}
                      initial={{ opacity: 0.85 }}
                      whileHover={{ x: 4 }}
                      className="flex items-start gap-3 px-4 py-3.5 text-sm text-[#F5F5F5]/90"
                    >
                      <span
                        className={`font-mono text-xs mt-0.5 ${
                          isCrimson ? 'text-[#A31C1B]' : 'text-[#39C95A]'
                        }`}
                      >
                        0{pIdx + 1}
                      </span>
                      <span className="leading-relaxed">{pt}</span>
                    </motion.div>
                  ))}
                </div>

                {idx === 3 && (
                  <div className="rounded-md border border-white/10 bg-[#1d1f1e] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[#39C95A]">
                        SELECTIVE CHARGER ALLOCATION PREVIEW
                      </span>
                      <span className="font-mono text-[11px] text-[#A0A0A0]">
                        5 SELECTED · 3 SKIPPED BEFORE DOWNHILL
                      </span>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {[
                        { id: 'S1', status: 'HIGH', grade: '+3.2%' },
                        { id: 'S2', status: 'SKIP', grade: '+5.8%' },
                        { id: 'S3', status: 'HIGH', grade: '+7.4%' },
                        { id: 'S4', status: 'HIGH', grade: '+6.9%' },
                        { id: 'S5', status: 'REGEN', grade: '-4.8%' },
                        { id: 'S6', status: 'REGEN', grade: '-7.1%' },
                        { id: 'S7', status: 'MED', grade: '+2.1%' },
                        { id: 'S8', status: 'HUB', grade: '0.0%' }
                      ].map((s, sIdx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setPlannerDemoStep(sIdx)}
                          className={`rounded border p-2 text-center font-mono text-[11px] transition-all ${
                            plannerDemoStep === sIdx ? 'ring-1 ring-[#F5F5F5]' : ''
                          } ${
                            s.status === 'HIGH'
                              ? 'border-[#39C95A] bg-[#39C95A]/15 text-[#39C95A]'
                              : s.status === 'REGEN'
                              ? 'border-[#A31C1B]/50 bg-[#A31C1B]/15 text-[#F5F5F5]'
                              : 'border-white/10 bg-[#171717] text-[#A0A0A0]'
                          }`}
                        >
                          <div className="font-bold">{s.id}</div>
                          <div className="text-[9px]">{s.status}</div>
                          <div className="text-[9px] opacity-80">{s.grade}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {idx === 4 && (
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 font-mono text-[10px]">
                    {[
                      'Used EV Battery',
                      'Health Assessment',
                      'Second-Life Storage',
                      'Solar Integration',
                      'Further Assessment',
                      'Material Recycling'
                    ].map((step, sIdx) => (
                      <div
                        key={step}
                        className="rounded border border-[#39C95A]/35 bg-[#1d1f1e] p-2.5 text-center text-[#F5F5F5]"
                      >
                        <div className="text-[#39C95A]">0{sIdx + 1}</div>
                        <div className="mt-0.5">{step}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {idx === 2 && (
                <div className="lg:col-span-12 pt-4">
                  <BusCutaway />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
