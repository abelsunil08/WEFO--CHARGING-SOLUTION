import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Play,
  Compass,
  BatteryCharging,
  Gamepad2,
  FileText,
  Zap,
  Mountain,
  Sun,
  Recycle,
  ArrowDownLeft
} from 'lucide-react';
import { BrandBadge } from '../components/common/BrandBadge';
import { BusCutaway } from '../three/BusCutaway';
import { AssumptionsPanel } from '../components/common/AssumptionsPanel';
import { SectionBackground } from '../components/background/SectionBackground';

gsap.registerPlugin(ScrollTrigger);

const KeralaEnvironment = lazy(() =>
  import('../three/KeralaEnvironment').then((m) => ({ default: m.KeralaEnvironment }))
);

export const Home: React.FC = () => {
  const sectionsRef = useRef<HTMLDivElement>(null);

  const scrollToExplore = () => {
    document.getElementById('transportation-challenge')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.home-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.25, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true
            }
          }
        );
      });
    }, sectionsRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionsRef} className="relative text-[#F5F5F5]">
      {/* HERO SECTION: Clean Split-Screen Automotive Showcase (ZERO headline/bus overlap) */}
      <SectionBackground mode="hero" className="pt-28 pb-16 lg:pt-32 lg:pb-24 border-b border-white/10">
        <div className="bc-container">
          <div className="grid gap-10 lg:gap-12 lg:grid-cols-12 items-center">
            {/* Left Side: Editorial Introduction, Headline, Supporting Copy & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="lg:col-span-5 space-y-6"
            >
              <BrandBadge />

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[62px] font-extrabold tracking-tight leading-[1.04] text-[#F5F5F5]">
                THE BUS CHARGES WHILE PASSENGERS{' '}
                <span className="text-[#39C95A]">BOARD.</span>
              </h1>

              <p className="bc-body text-[#C8C8C8] max-w-lg">
                A smarter energy management system for electric buses travelling through
                Kerala&apos;s challenging hill routes.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={scrollToExplore}
                  className="inline-flex items-center gap-2.5 rounded-md bg-[#39C95A] px-6 py-4 font-display text-sm font-bold uppercase tracking-wider text-[#171717] hover:bg-[#39C95A]/90 transition-all shadow-lg shadow-[#39C95A]/25 hover:shadow-[0_0_28px_rgba(57,201,90,0.45)]"
                >
                  EXPLORE BOARDCHARGE
                  <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  to="/live-journey"
                  className="inline-flex items-center gap-2.5 rounded-md border border-[#39C95A]/75 bg-[#171717]/80 px-6 py-4 font-display text-sm font-bold uppercase tracking-wider text-[#39C95A] hover:bg-[#39C95A]/15 hover:border-[#39C95A] hover:shadow-[0_0_20px_rgba(57,201,90,0.28)] transition-all"
                >
                  <Play className="h-4 w-4 text-[#39C95A]" />
                  EXPERIENCE THE SIMULATION
                </Link>
              </div>
            </motion.div>

            {/* Right Side: Clean, Dedicated 3D Automotive Stage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="lg:col-span-7"
            >
              <Suspense
                fallback={
                  <div className="h-[420px] sm:h-[520px] lg:h-[600px] rounded-xl border border-white/15 bg-[#1e201f] flex items-center justify-center font-mono text-xs text-[#39C95A]">
                    Loading 3D Kerala Electric Bus Showcase...
                  </div>
                }
              >
                <KeralaEnvironment
                  initialWeather="sunny"
                  initialTimeOfDay="day"
                  isCharging={true}
                  isMoving={false}
                  minimalHeroMode={true}
                  heightClass="h-[380px] sm:h-[500px] lg:h-[590px]"
                />
              </Suspense>
            </motion.div>
          </div>
        </div>
      </SectionBackground>

      {/* SECTION 1: THE TRANSPORTATION CHALLENGE (Bespoke Kerala Editorial Image + Analysis) */}
      <SectionBackground
        id="transportation-challenge"
        mode="challenge"
        className="bc-section border-b border-white/10"
      >
        <div className="bc-container home-reveal grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="bc-tech uppercase text-[#A31C1B]">
              01 · The Transportation Challenge
            </span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Steep climbs and monsoon skies punish conventional EV buses.
            </h2>
            <p className="bc-body">
              Fixed-route public buses traversing Kerala&apos;s Western Ghats foothills face steep
              elevation climbs, heavy passenger loads, and seasonal cloud cover. Oversized onboard
              batteries add curb weight and cost, while placing chargers at every stop wastes
              infrastructure.
            </p>
            <div className="space-y-4 pt-2 border-t border-white/10">
              <div className="flex items-start gap-3">
                <Mountain className="h-5 w-5 text-[#A31C1B] shrink-0 mt-0.5" />
                <p className="bc-support">
                  <strong className="text-[#F5F5F5]">Uphill Power Spikes:</strong> Climbing steep
                  grades increases traction current draw and thermal battery stress.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-[#A31C1B] shrink-0 mt-0.5" />
                <p className="bc-support">
                  <strong className="text-[#F5F5F5]">Selective Infrastructure Need:</strong> Stops
                  before long descents do not require costly grid-tied wireless pads.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#1e201f] shadow-xl">
              <img
                src="/images/kerala-hill-challenge.jpg"
                alt="Electric transit bus climbing a misty wet Kerala mountain highway"
                className="w-full h-auto object-cover aspect-video"
                loading="lazy"
              />
              <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="font-display font-semibold text-[#F5F5F5]">
                  Conceptual Kerala Hill Transit Operating Context
                </span>
                <span className="bc-tech text-[#A31C1B]">HIGH UPHILL DEMAND</span>
              </div>
            </div>
          </div>
        </div>
      </SectionBackground>

      {/* SECTION 2: OUR PROPOSED SOLUTION (Solar WPT Shelter Image + Architecture Thesis) */}
      <SectionBackground mode="solution" className="bc-section bg-[#171717]/35 backdrop-blur-[1px] border-b border-white/10">
        <div className="bc-container home-reveal grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#171717] shadow-xl">
              <img
                src="/images/solar-wpt-stop.jpg"
                alt="Solar-roofed Kerala bus shelter charging an electric bus wirelessly while commuters wait"
                className="w-full h-auto object-cover aspect-video"
                loading="lazy"
              />
              <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="font-display font-semibold text-[#F5F5F5]">
                  Selective Opportunity Charging While Boarding
                </span>
                <span className="bc-tech text-[#39C95A]">RESONANT INDUCTIVE WPT</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <span className="bc-tech uppercase text-[#39C95A]">02 · Our Proposed Solution</span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Route-aware coordination—not just wireless hardware.
            </h2>
            <p className="bc-body">
              Wireless charging, supercapacitors, solar canopies, and second-life packs already
              exist. BoardCharge&apos;s engineering contribution is coordinating them intelligently
              for one hilly, monsoon-affected Kerala corridor.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              {[
                { label: '01 · Selective WPT', desc: 'Chargers placed only at high-priority stops.' },
                { label: '02 · Hybrid Storage', desc: 'Supercap absorbs spikes; battery runs range.' },
                { label: '03 · Hill Regen', desc: 'Downhill braking feeds kinetic recovery.' },
                { label: '04 · Second-Life', desc: 'Screened EV packs buffer solar shelters.' }
              ].map((p) => (
                <div key={p.label} className="border-l-2 border-[#39C95A]/60 pl-3.5 space-y-1">
                  <div className="font-display text-sm font-bold text-[#F5F5F5]">{p.label}</div>
                  <p className="text-xs text-[#A0A0A0] leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionBackground>

      {/* SECTION 3: HOW THE BUS RECEIVES ENERGY (Interactive Cutaway) */}
      <SectionBackground mode="cutaway" className="bc-section border-b border-white/10">
        <div className="bc-container home-reveal space-y-10">
          <div className="max-w-3xl space-y-4">
            <span className="bc-tech uppercase text-[#39C95A]">
              03 · How The Bus Receives Energy
            </span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Underbody resonant receiver paired with hybrid onboard storage.
            </h2>
            <p className="bc-body">
              Across an illustrative 15–25 cm ground clearance, magnetic coupling delivers controlled
              charging bursts during boarding. Click any subsystem below to explore power flow
              across wireless boarding, uphill climbs, and downhill regeneration.
            </p>
          </div>
          <BusCutaway />
        </div>
      </SectionBackground>

      {/* SECTION 4: THE SMART CHARGING PLANNER */}
      <SectionBackground mode="planner-story" className="bc-section bg-[#171717]/35 backdrop-blur-[1px] border-b border-white/10">
        <div className="bc-container home-reveal grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="bc-tech uppercase text-[#39C95A]">
              04 · The Smart Charging Planner
            </span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Charge where it matters. Not everywhere.
            </h2>
            <p className="bc-body">
              Every stop is scored across waiting time, passenger crowd, uphill gradient, next-segment
              energy demand, solar availability, and upcoming regeneration—skipping chargers right
              before steep descents.
            </p>
            <Link
              to="/smart-planner"
              className="inline-flex items-center gap-2 rounded-md bg-[#39C95A] px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wider text-[#171717] hover:bg-[#39C95A]/90 transition-colors"
            >
              OPEN SMART PLANNER
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between bc-tech text-[#A0A0A0]">
              <span>ILLUSTRATIVE CORRIDOR PRIORITY PREVIEW</span>
              <span className="text-[#39C95A]">5 SELECTED · 3 BYPASSED</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'Stop 01', grade: '+3.2%', tag: 'HIGH PRIORITY', active: true },
                { id: 'Stop 02', grade: '+5.8%', tag: 'LOW DWELL', active: false },
                { id: 'Stop 03', grade: '+7.4%', tag: 'HIGH PRIORITY', active: true },
                { id: 'Stop 04', grade: '+6.9%', tag: 'CRITICAL PEAK', active: true },
                { id: 'Stop 05', grade: '-4.8%', tag: 'REGEN AHEAD', active: false },
                { id: 'Stop 06', grade: '-7.1%', tag: 'REGEN AHEAD', active: false },
                { id: 'Stop 07', grade: '+2.1%', tag: 'MEDIUM', active: true },
                { id: 'Stop 08', grade: '0.0%', tag: 'CORRIDOR HUB', active: true }
              ].map((st) => (
                <div
                  key={st.id}
                  className={`rounded-md border p-4 space-y-1.5 ${
                    st.active
                      ? 'border-[#39C95A]/60 bg-[#39C95A]/10'
                      : 'border-white/10 bg-[#171717]'
                  }`}
                >
                  <div className="flex items-center justify-between bc-tech">
                    <span className="text-[#F5F5F5]">{st.id}</span>
                    <span className={st.grade.startsWith('-') ? 'text-[#39C95A]' : 'text-[#A31C1B]'}>
                      {st.grade}
                    </span>
                  </div>
                  <div
                    className={`font-display text-xs font-bold ${
                      st.active ? 'text-[#39C95A]' : 'text-[#A0A0A0]'
                    }`}
                  >
                    {st.tag}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionBackground>

      {/* SECTION 5 & 6: REGENERATIVE BRAKING + SOLAR INFRASTRUCTURE */}
      <SectionBackground mode="neutral" className="bc-section border-b border-white/10">
        <div className="bc-container home-reveal grid gap-12 lg:grid-cols-2">
          <div className="space-y-6 pr-0 lg:pr-8 border-b lg:border-b-0 lg:border-r border-white/10 pb-10 lg:pb-0">
            <div className="flex items-center gap-2 bc-tech text-[#39C95A]">
              <ArrowDownLeft className="h-4 w-4" />
              <span>05 · Downhill Regenerative Braking</span>
            </div>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Turn mountain descents into rapid supercapacitor reserves.
            </h2>
            <p className="bc-body">
              During Western Ghats descents, the traction motor generates electrical energy into the
              supercapacitor first—honestly accounting for rolling drag, aerodynamics, drivetrain
              losses, and storage headroom.
            </p>
            <div className="rounded-md border border-white/10 bg-[#1c1e1d] p-4 font-mono text-xs text-[#39C95A]">
              E_recovered = (m × g × h × η_recovery) / (3.6 × 10⁶)
            </div>
            <Link
              to="/how-it-works#downhill"
              className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#39C95A] hover:underline"
            >
              Try Downhill Physics Simulator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-6 pl-0 lg:pl-8">
            <div className="flex items-center gap-2 bc-tech text-[#39C95A]">
              <Sun className="h-4 w-4" />
              <span>06 · Solar Infrastructure &amp; Monsoon Reality</span>
            </div>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Monsoon skies lower solar yield—but never zero it out.
            </h2>
            <p className="bc-body">
              Shelter photovoltaic arrays buffer stationary storage between bus arrivals. Under
              configurable simulation assumptions (Sunny 100%, Cloudy 55%, Heavy Monsoon 25%),
              diffuse irradiance supports hybrid operations.
            </p>
            <div className="grid grid-cols-3 gap-3 font-mono text-xs">
              <div className="rounded border border-[#39C95A]/40 bg-[#1c1e1d] p-3">
                <div className="text-[#A0A0A0]">SUNNY</div>
                <div className="text-lg font-bold text-[#39C95A]">100%</div>
              </div>
              <div className="rounded border border-white/15 bg-[#1c1e1d] p-3">
                <div className="text-[#A0A0A0]">CLOUDY</div>
                <div className="text-lg font-bold text-[#F5F5F5]">55%</div>
              </div>
              <div className="rounded border border-[#A31C1B]/50 bg-[#1c1e1d] p-3">
                <div className="text-[#A0A0A0]">MONSOON</div>
                <div className="text-lg font-bold text-[#A31C1B]">25%</div>
              </div>
            </div>
            <Link
              to="/how-it-works#monsoon"
              className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#39C95A] hover:underline"
            >
              Compare Normal vs Monsoon Mode <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </SectionBackground>

      {/* SECTION 7: SECOND-LIFE BATTERIES (Bespoke Diagnostics Lab Visual + Lifecycle) */}
      <SectionBackground mode="circular" className="bc-section bg-[#171717]/35 backdrop-blur-[1px] border-b border-white/10">
        <div className="bc-container home-reveal grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 bc-tech text-[#39C95A]">
              <Recycle className="h-4 w-4" />
              <span>07 · Second-Life Batteries &amp; Circular Economy</span>
            </div>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Screened stationary second-life—with a Digital Battery Passport.
            </h2>
            <p className="bc-body">
              Not every used EV battery is safe for reuse. Retired packs undergo State-of-Health,
              cell-imbalance, and thermal inspection before powering bus stop buffers or routing to
              certified material recycling.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                'EV Pack',
                '→ Health Screening',
                '→ 2nd-Life Buffer',
                '→ Further Audit',
                '→ Material Recovery'
              ].map((st) => (
                <span
                  key={st}
                  className="rounded border border-white/15 bg-[#171717] px-3 py-1.5 font-mono text-xs text-[#E5E5E5]"
                >
                  {st}
                </span>
              ))}
            </div>
            <div>
              <Link
                to="/how-it-works#passport"
                className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#39C95A] hover:underline"
              >
                Inspect Simulated Battery Passports <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#171717] shadow-xl">
              <img
                src="/images/second-life-storage.jpg"
                alt="Second-life EV battery rack in stationary diagnostics laboratory"
                className="w-full h-auto object-cover aspect-video"
                loading="lazy"
              />
              <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="font-display font-semibold text-[#F5F5F5]">
                  Stationary Buffer Qualification &amp; Passport Tracking
                </span>
                <span className="bc-tech text-[#39C95A]">CIRCULAR STORAGE</span>
              </div>
            </div>
          </div>
        </div>
      </SectionBackground>

      {/* SECTION 8: EXPLORE THE INTERACTIVE EXPERIENCE */}
      <SectionBackground mode="neutral" className="bc-section">
        <div className="bc-container home-reveal space-y-12">
          <div className="max-w-3xl space-y-4">
            <span className="bc-tech uppercase text-[#39C95A]">
              08 · Explore The Interactive Experience
            </span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Test every simulation, drive the bus, or read the paper.
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <ExperienceLink
              to="/live-journey"
              icon={BatteryCharging}
              tag="3D EXPLORER"
              title="Live Journey"
              desc="Full 3D camera presets, X-Ray cutaway, corridor physics, and energy conservation checks."
            />
            <ExperienceLink
              to="/smart-planner"
              icon={Compass}
              tag="CORE TOOL"
              title="Smart Planner"
              desc="Tune stop priority weights and export stop deployment plans as JSON or CSV."
            />
            <ExperienceLink
              to="/game"
              icon={Gamepad2}
              tag="3D GAME"
              title="Save The Energy"
              desc="Drive the electric bus up Kerala’s hills, dock at solar stops, and earn achievements."
            />
            <ExperienceLink
              to="/research"
              icon={FileText}
              tag="PUBLICATION"
              title="Research Paper"
              desc="Read the 22-section engineering specification and download the formatted PDF."
            />
          </div>

          <AssumptionsPanel />
        </div>
      </SectionBackground>
    </div>
  );
};

const ExperienceLink: React.FC<{
  to: string;
  icon: React.FC<{ className?: string }>;
  tag: string;
  title: string;
  desc: string;
}> = ({ to, icon: Icon, tag, title, desc }) => (
  <Link
    to={to}
    className="group flex flex-col justify-between rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md p-7 hover:border-[#39C95A] hover:shadow-[0_0_24px_rgba(57,201,90,0.16)] hover:-translate-y-1 transition-all duration-300"
  >
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="bc-tech text-[#39C95A]">{tag}</span>
        <Icon className="h-5 w-5 text-[#39C95A]" />
      </div>
      <h3 className="bc-subhead text-[#F5F5F5] group-hover:text-[#39C95A] transition-colors">
        {title}
      </h3>
      <p className="bc-support">{desc}</p>
    </div>
    <div className="mt-6 flex items-center gap-2 font-display text-sm font-bold text-[#F5F5F5] group-hover:text-[#39C95A]">
      <span>Open Module</span>
      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
    </div>
  </Link>
);
