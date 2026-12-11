import React, { useState } from 'react';
import { PAPER_META, PAPER_SECTIONS } from '../components/research/researchContent';
import { VERIFIED_REFERENCES } from '../data/researchReferences';
import { generateResearchPdf } from '../components/research/researchPdfGenerator';
import { EnergyArchitectureDiagram } from '../components/energy/EnergyArchitectureDiagram';
import { SectionHeader } from '../components/common/SectionHeader';
import { Download, BookOpen, Cpu, ExternalLink } from 'lucide-react';

export const Research: React.FC = () => {
  const [viewMode, setViewMode] = useState<'academic' | 'interactive'>('academic');

  return (
    <div className="relative min-h-screen pt-28 pb-24">
      <div className="bc-container space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow="Technical Paper & Methodology"
            title="BOARDCHARGE RESEARCH PAPER"
            subtitle="Complete 22-section engineering specification separating existing technologies, proposed route-aware integration, mathematical models, and simulation assumptions."
          />

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-md border border-white/15 bg-[#1e201f] p-1">
              <button
                type="button"
                onClick={() => setViewMode('academic')}
                className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-display text-xs font-semibold transition-colors ${
                  viewMode === 'academic'
                    ? 'bg-[#39C95A] text-[#171717]'
                    : 'text-[#A0A0A0] hover:text-[#F5F5F5]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Academic Paper View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-display text-xs font-semibold transition-colors ${
                  viewMode === 'interactive'
                    ? 'bg-[#39C95A] text-[#171717]'
                    : 'text-[#A0A0A0] hover:text-[#F5F5F5]'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                Interactive Engineering View
              </button>
            </div>

            <button
              type="button"
              onClick={generateResearchPdf}
              className="inline-flex items-center gap-2 rounded-md bg-[#39C95A] px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#171717] hover:bg-[#39C95A]/90 transition-colors"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
          </div>
        </div>

        {viewMode === 'academic' ? (
          <article className="mx-auto max-w-5xl rounded-lg border border-white/20 bg-[#FAFAFA] text-[#171717] p-8 sm:p-12 lg:p-16 shadow-2xl space-y-8">
            <header className="border-b border-neutral-300 pb-8 space-y-4">
              <div className="font-mono text-xs uppercase tracking-widest text-[#2e8b48] font-semibold">
                {PAPER_META.affiliation}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-snug text-[#171717]">
                {PAPER_META.title}
              </h2>
              <p className="text-base italic text-neutral-600">{PAPER_META.subtitle}</p>
              <div className="text-sm font-semibold text-[#171717]">
                Authors: {PAPER_META.authors.join(' · ')}
              </div>
              <div className="rounded border border-[#A31C1B]/30 bg-[#A31C1B]/5 px-4 py-2.5 text-xs text-[#A31C1B]">
                {PAPER_META.statusNotice}
              </div>
            </header>

            <div className="space-y-8">
              {PAPER_SECTIONS.map((sec) => (
                <section key={sec.number} className="space-y-3">
                  <h3 className="font-display text-xl font-bold text-[#171717]">
                    {sec.number}. {sec.title}
                  </h3>
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="text-[15px] leading-[1.75] text-neutral-800">
                      {p}
                    </p>
                  ))}

                  {sec.equations && (
                    <div className="my-4 rounded border border-neutral-300 bg-neutral-100 p-4 space-y-2 font-mono text-xs text-[#171717]">
                      {sec.equations.map((eq, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-4">
                          <span>{eq}</span>
                          <span className="text-neutral-500">
                            (Eq. {sec.number}.{idx + 1})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.table && (
                    <div className="my-5 overflow-x-auto">
                      <div className="text-xs font-semibold text-neutral-700 mb-2">
                        {sec.table.caption}
                      </div>
                      <table className="w-full text-left border-collapse border border-neutral-300 text-xs">
                        <thead>
                          <tr className="bg-neutral-200 text-[#171717]">
                            {sec.table.headers.map((h) => (
                              <th key={h} className="border border-neutral-300 p-2.5 font-semibold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.table.rows.map((r, rIdx) => (
                            <tr key={rIdx} className="odd:bg-white even:bg-neutral-50">
                              {r.map((cell, cIdx) => (
                                <td key={cIdx} className="border border-neutral-300 p-2.5 text-neutral-800">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}

              <ol className="space-y-2.5 border-t border-neutral-200 pt-6 text-xs text-neutral-800">
                {VERIFIED_REFERENCES.map((ref, idx) => (
                  <li key={ref.id} className="leading-relaxed">
                    <span className="font-mono font-semibold">[{idx + 1}]</span>{' '}
                    {ref.authorsOrOrg} ({ref.year}). <em>{ref.title}</em>. {ref.publication}.{' '}
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#2e8b48] underline inline-flex items-center gap-0.5"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ) : (
          <div className="space-y-10">
            <div className="rounded-lg border border-[#39C95A]/40 bg-[#1e201f] p-6 space-y-4">
              <div className="bc-tech uppercase text-[#39C95A]">
                Figure 1 · Complete Hybrid &amp; Wireless System Architecture
              </div>
              <EnergyArchitectureDiagram />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {PAPER_SECTIONS.map((sec) => (
                <div
                  key={sec.number}
                  className="rounded-lg border border-white/15 bg-[#1e201f] p-6 space-y-3"
                >
                  <div className="bc-tech text-[#39C95A]">SECTION {sec.number.padStart(2, '0')}</div>
                  <h3 className="bc-subhead text-[#F5F5F5]">{sec.title}</h3>
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="bc-support leading-relaxed">
                      {p}
                    </p>
                  ))}
                  {sec.equations && (
                    <div className="rounded bg-[#171717] border border-[#39C95A]/30 p-3 font-mono text-xs text-[#39C95A] space-y-1">
                      {sec.equations.map((eq) => (
                        <div key={eq}>{eq}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-white/15 bg-[#1e201f] p-6 space-y-4">
              <div className="bc-tech uppercase text-[#39C95A]">Verified Reference Index</div>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                {VERIFIED_REFERENCES.map((ref, idx) => (
                  <a
                    key={ref.id}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-white/10 bg-[#171717] p-4 hover:border-[#39C95A]/60 transition-colors block"
                  >
                    <div className="font-mono text-[11px] text-[#39C95A]">
                      [{idx + 1}] {ref.category}
                    </div>
                    <div className="font-display text-sm font-bold text-[#F5F5F5] mt-1">
                      {ref.title}
                    </div>
                    <div className="text-[#A0A0A0] mt-1">
                      {ref.authorsOrOrg} ({ref.year})
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
