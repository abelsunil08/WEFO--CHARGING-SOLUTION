import React from 'react';
import { SectionHeader } from '../components/common/SectionHeader';
import { EnergyArchitectureDiagram } from '../components/energy/EnergyArchitectureDiagram';
import { BusCutaway } from '../three/BusCutaway';
import { HybridControllerPlayground } from '../components/energy/HybridControllerPlayground';
import { MonsoonSimulation } from '../components/energy/MonsoonSimulation';
import { DownhillRegenSimulator } from '../components/energy/DownhillRegenSimulator';
import { BatteryPassportSection } from '../components/battery/BatteryPassportSection';
import { AssumptionsPanel } from '../components/common/AssumptionsPanel';

export const HowItWorks: React.FC = () => {
  return (
    <div className="relative min-h-screen pt-28 pb-24">
      <div className="bc-container space-y-20">
        <SectionHeader
          eyebrow="System Engineering & Subsystems"
          title="HOW BOARDCHARGE WORKS"
          subtitle="BoardCharge proposes a route-aware integration of localized resonant inductive wireless power transfer, supercapacitor-battery hybrid storage, downhill regenerative braking, solar-roofed stops, and screened second-life stationary packs."
          showSimulatedBadge
        />

        <section className="space-y-8 border-t border-white/10 pt-12">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="bc-tech uppercase text-[#39C95A]">
                Resonant Inductive Wireless Power Transfer
              </span>
              <h2 className="bc-subhead text-[#F5F5F5]">
                Localized charging across a controlled air gap—without overhead catenaries or plug cables.
              </h2>
            </div>
            <div className="lg:col-span-7 grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#F5F5F5]">
                  Illustrative Coil Separation (15–25 cm)
                </h3>
                <p className="bc-support">
                  Shown strictly as an initial illustrative design assumption, not a universal
                  industry specification. Real ground clearance depends on chassis geometry, power
                  level, coil topology, alignment tolerances, and shielding.
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#F5F5F5]">
                  Adjustable Efficiency Assumption (~90% Target)
                </h3>
                <p className="bc-support">
                  An approximately 90% efficiency scenario is included only as an illustrative upper
                  simulation target—never guaranteed field performance. Wireless charging itself
                  already exists; our contribution is corridor-wide integration.
                </p>
              </div>
            </div>
          </div>

          <EnergyArchitectureDiagram />
        </section>

        <section className="space-y-6 border-t border-white/10 pt-12">
          <div className="space-y-2">
            <span className="bc-tech uppercase text-[#39C95A]">Subsystem Architecture</span>
            <h2 className="bc-section-title text-[#F5F5F5]">Interactive Bus Powertrain Cutaway</h2>
          </div>
          <BusCutaway />
        </section>

        <section className="space-y-6 border-t border-white/10 pt-12">
          <div className="space-y-2">
            <span className="bc-tech uppercase text-[#39C95A]">Power-Split Allocation</span>
            <h2 className="bc-section-title text-[#F5F5F5]">Hybrid Energy Storage Controller</h2>
          </div>
          <HybridControllerPlayground />
        </section>

        <section id="monsoon" className="space-y-6 border-t border-white/10 pt-12">
          <MonsoonSimulation />
        </section>

        <section id="downhill" className="space-y-6 border-t border-white/10 pt-12">
          <DownhillRegenSimulator />
        </section>

        <section id="passport" className="space-y-6 border-t border-white/10 pt-12">
          <div className="space-y-2">
            <span className="bc-tech uppercase text-[#39C95A]">Circular Lifecycle</span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              Circular Economy &amp; Digital Battery Passport
            </h2>
          </div>
          <BatteryPassportSection />
        </section>

        <AssumptionsPanel />
      </div>
    </div>
  );
};
