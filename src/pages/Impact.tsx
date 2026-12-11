import React from 'react';
import { SectionHeader } from '../components/common/SectionHeader';
import { ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';

const COMPARISON_ROWS = [
  {
    category: 'Primary Energy Source',
    boardcharge: 'Grid electricity supplemented by solar-roofed bus stop canopies and stationary storage.',
    diesel: 'Imported petroleum diesel fuel refined from crude oil.',
    hydrogen: 'Hydrogen produced via electrolysis (solar/grid electricity) or fossil reforming pathways.'
  },
  {
    category: 'Energy Storage',
    boardcharge: 'Hybrid onboard lithium battery + supercapacitor; stationary second-life EV batteries at stops.',
    diesel: 'Liquid diesel fuel tank.',
    hydrogen: 'Compressed gaseous or cryogenic hydrogen storage tanks plus traction buffer battery.'
  },
  {
    category: 'Refuelling / Charging',
    boardcharge: 'Selective resonant inductive wireless charging during passenger boarding + depot top-up.',
    diesel: 'Fast liquid refuelling at conventional fuel stations.',
    hydrogen: 'Dedicated high-pressure hydrogen refuelling station.'
  },
  {
    category: 'Local Emissions',
    boardcharge: 'Zero tailpipe emissions during bus operation.',
    diesel: 'Tailpipe CO₂, NOₓ, and particulate matter emissions at street level.',
    hydrogen: 'Zero tailpipe emissions (water vapour at fuel cell); upstream emissions depend on H₂ production.'
  },
  {
    category: 'Energy Recovery',
    boardcharge: 'High-power downhill regenerative braking captured rapidly by supercapacitor and battery.',
    diesel: 'No electrical energy recovery; downhill braking energy dissipated as heat in friction/retarder brakes.',
    hydrogen: 'Regenerative braking possible via hybrid buffer battery, typically smaller capacity than full BEV.'
  },
  {
    category: 'Infrastructure',
    boardcharge: 'Localized ground pads at selected high-priority stops, solar canopies, and stationary cabinets.',
    diesel: 'Mature, widespread commercial fuel distribution network.',
    hydrogen: 'Requires specialized electrolyzers, compressors, high-pressure storage, and H₂ dispensing corridors.'
  },
  {
    category: 'Renewable Integration',
    boardcharge: 'Direct solar PV → power conditioning → second-life stationary buffer → bus wireless pad.',
    diesel: 'Not directly compatible with local solar electricity.',
    hydrogen: 'Requires Electricity → Electrolyzer → H₂ Storage → Fuel Cell → Motor (multi-stage conversion).'
  },
  {
    category: 'Operational Complexity',
    boardcharge: 'Requires alignment sensing, selective stop scheduling, and hybrid BMS/EMC coordination.',
    diesel: 'Low operational planning complexity; mature maintenance ecosystem.',
    hydrogen: 'High pressure safety protocols, cryogenic/compression losses, and specialized depot servicing.'
  },
  {
    category: 'Circular Economy',
    boardcharge: 'Integrates screened second-life EV batteries for stationary stop buffering before recycling.',
    diesel: 'Linear fossil fuel consumption with single-use combustion.',
    hydrogen: 'Fuel cell catalyst recovery (platinum group metals) and tank end-of-life management required.'
  },
  {
    category: 'Limitations',
    boardcharge: 'Conceptual stage; wireless hardware efficiency, civil pad installation, and weather durability need field validation.',
    diesel: 'Fossil fuel price exposure, urban air pollution, and lack of regenerative recovery.',
    hydrogen: 'Multi-step conversion efficiency losses (electrolysis, compression, fuel cell) and sparse dispensing infrastructure.'
  }
];

export const Impact: React.FC = () => {
  return (
    <div className="relative min-h-screen pt-28 pb-24">
      <div className="bc-container space-y-16">
        <SectionHeader
          eyebrow="Qualitative Systems Comparison & Engineering Trade-Offs"
          title="IMPACT & TECHNOLOGY COMPARISON"
          subtitle="Objective qualitative comparison across proposed BoardCharge hybrid electric transit, conventional diesel buses, and hydrogen fuel-cell electric buses—without invented numerical performance claims."
        />

        <div className="rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md p-6 space-y-4">
          <div className="bc-tech uppercase text-[#39C95A]">
            Correct Hydrogen Fuel-Cell Pathway (Alternative Comparison Only)
          </div>
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#F5F5F5]">
            {[
              'Solar / Grid Electricity',
              'Electrolyzer',
              'Hydrogen Production',
              'Hydrogen Storage',
              'Fuel Cell',
              'Electric Motor'
            ].map((step, i, arr) => (
              <React.Fragment key={step}>
                <span className="rounded border border-white/15 bg-[#171717] px-3 py-1.5">{step}</span>
                {i < arr.length - 1 && <ArrowRight className="h-4 w-4 text-[#39C95A]" />}
              </React.Fragment>
            ))}
          </div>
          <p className="bc-support">
            Hydrogen is an <strong className="text-[#F5F5F5]">energy carrier, not a primary energy source</strong>.
            Water is not the fuel—electricity is required to split water via electrolysis, and
            electrolysis, compression, storage, and fuel-cell conversion each introduce conversion
            losses. Hydrogen fuel-cell buses are evaluated here strictly as an alternative
            comparison technology, not part of the BoardCharge architecture.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/15 bg-[#171717] bc-tech uppercase">
                <th className="p-5 text-[#A0A0A0]">Category</th>
                <th className="p-5 text-[#39C95A]">BoardCharge (Proposed Concept)</th>
                <th className="p-5 text-[#F5F5F5]">Conventional Diesel Bus</th>
                <th className="p-5 text-[#F5F5F5]">Hydrogen Fuel-Cell Electric Bus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.category} className="hover:bg-white/[0.02]">
                  <td className="p-5 font-display font-bold text-[#F5F5F5] align-top w-52">
                    {row.category}
                  </td>
                  <td className="p-5 text-[#F5F5F5]/90 align-top leading-relaxed">
                    {row.boardcharge}
                  </td>
                  <td className="p-5 text-[#A0A0A0] align-top leading-relaxed">{row.diesel}</td>
                  <td className="p-5 text-[#A0A0A0] align-top leading-relaxed">{row.hydrogen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="space-y-8 border-t border-white/10 pt-12">
          <div className="space-y-3">
            <span className="bc-tech uppercase text-[#A31C1B]">
              Engineering Selection &amp; Feasibility Filtering
            </span>
            <h2 className="bc-section-title text-[#F5F5F5]">
              WHY WE CHOSE A MORE PRACTICAL APPROACH
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <RejectedCard
              title="Rejected: Nuclear Battery-Powered Bus"
              reasons={[
                'Radioisotope-based nuclear batteries are specialized low-power sources designed for niche aerospace or remote sensor payloads.',
                'Their typical power density and output are unsuitable for the hundreds-of-kilowatts propulsion demands of a public transit bus.',
                'Radioactive materials introduce severe safety, regulatory licensing, crashworthiness, and public acceptance barriers in municipal transport.'
              ]}
            />
            <RejectedCard
              title="Rejected: Onboard Hydrogen Produced via Nuclear Batteries"
              reasons={[
                'Available power output from radioisotope cells is orders of magnitude too small to drive bus-scale water electrolysis.',
                'Where hydrogen transit is pursued, it relies on depot-scale grid or renewable electrolysis infrastructure rather than onboard radioisotope units.',
                'BoardCharge keeps hydrogen strictly as an external qualitative benchmark rather than mixing incompatible technologies.'
              ]}
            />
            <RejectedCard
              title="Rejected: Tesla Tower-Style Atmospheric Power Transmission"
              reasons={[
                'Long-range atmospheric transmission cannot deliver controlled, localized, efficient power to a moving or boarding public bus.',
                'Energy dispersal, coupling losses, high-voltage safety hazards, electromagnetic interference (EMI), and public infrastructure incompatibility make it unsuitable.',
                'Public road corridors require tightly coupled, shielded, localized energy transfer.'
              ]}
            />
            <div className="rounded-lg border border-[#39C95A]/55 bg-[#171717]/80 backdrop-blur-md p-6 space-y-3 hover:border-[#39C95A] transition-colors">
              <div className="flex items-center gap-2 bc-tech uppercase text-[#39C95A]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Selected Approach: Localized Resonant Inductive WPT</span>
              </div>
              <p className="bc-body text-[#F5F5F5]/90">
                BoardCharge adopts{' '}
                <strong className="text-[#F5F5F5]">
                  localized resonant inductive wireless charging
                </strong>{' '}
                at strategically selected bus stops. Wireless charging itself already exists; our
                research contribution is the route-specific charging planner and its integration
                with hybrid supercapacitor-battery storage, regenerative braking, solar canopies,
                and second-life stationary packs.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const RejectedCard: React.FC<{ title: string; reasons: string[] }> = ({ title, reasons }) => (
  <div className="rounded-lg border border-[#A31C1B]/55 bg-[#171717]/80 backdrop-blur-md p-6 space-y-3 hover:border-[#A31C1B] transition-colors">
    <div className="flex items-center gap-2 bc-tech uppercase text-[#A31C1B]">
      <ShieldAlert className="h-4 w-4 shrink-0" />
      <span>{title}</span>
    </div>
    <ul className="space-y-2 bc-support list-disc pl-5">
      {reasons.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ul>
  </div>
);
