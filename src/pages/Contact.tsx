import React, { useState } from 'react';
import { TEAM_MEMBERS, TEAM_LINKS_CONFIG } from '../data/teamConfig';
import { SectionHeader } from '../components/common/SectionHeader';
import { Send, CheckCircle2, AlertCircle, Mail, Github, Presentation, Globe } from 'lucide-react';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const Contact: React.FC = () => {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedPreview, setSubmittedPreview] = useState<FormState | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedPreview(null);

    if (form.name.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailValid) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (form.subject.trim().length < 3) {
      setErrorMsg('Please enter a subject (at least 3 characters).');
      return;
    }
    if (form.message.trim().length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmittedPreview({ ...form });
  };

  return (
    <div className="relative min-h-screen pt-28 pb-24">
      <div className="bc-container space-y-16">
        <SectionHeader
          eyebrow="Connect With The Team"
          title="LET'S BUILD THE NEXT GENERATION OF ELECTRIC MOBILITY."
          subtitle="Have a question, technical suggestion, or collaboration idea? Connect with CODE GAVA."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <IdentityBox label="PROJECT" value="BOARDCHARGE" accent />
          <IdentityBox label="EVENT" value="WEFO 2026" />
          <IdentityBox label="CHALLENGE" value="02 — RESOURCE USE & CIRCULAR ECONOMY" />
          <IdentityBox label="TEAM" value="CODE GAVA" accent />
        </div>

        <section className="space-y-6">
          <div className="bc-tech uppercase text-[#39C95A]">Team CODE GAVA Members</div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md p-7 flex flex-col items-center text-center space-y-4 hover:border-[#39C95A]/60 transition-colors"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#39C95A]/60 bg-[#171717] font-display text-xl font-extrabold text-[#39C95A]">
                  {member.initials}
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-[#F5F5F5]">{member.name}</h3>
                  <p className="bc-support">{member.focusArea}</p>
                </div>
                <span className="rounded bg-[#171717] border border-white/10 px-3 py-1 bc-tech text-[#A0A0A0]">
                  CODE GAVA · WEFO 2026
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md p-8 space-y-5"
          >
            <div className="font-display text-lg font-bold text-[#F5F5F5]">
              Send Technical Feedback or Collaboration Inquiry
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-md border border-[#A31C1B]/60 bg-[#A31C1B]/20 px-4 py-3 text-sm text-[#F5F5F5]"
              >
                <AlertCircle className="h-4 w-4 text-[#A31C1B] shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {submittedPreview && (
              <div
                role="status"
                className="rounded-md border border-[#39C95A]/50 bg-[#39C95A]/10 p-4 text-sm space-y-1.5"
              >
                <div className="flex items-center gap-2 font-semibold text-[#39C95A]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Form Validated Locally (No Backend Server Connected)</span>
                </div>
                <p className="bc-support">
                  Because this hackathon prototype runs purely client-side without a backend mail
                  service, your message has NOT been transmitted over a network. Once team contact
                  channels are configured in{' '}
                  <code className="text-[#F5F5F5]">src/data/teamConfig.ts</code>, this form can
                  connect to an endpoint or mail handler.
                </p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label htmlFor="contact-name" className="block bc-tech text-[#A0A0A0] mb-1.5">
                  Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your full name"
                  className="w-full rounded-md border border-white/15 bg-[#171717] px-3.5 py-2.5 text-[#F5F5F5] focus:border-[#39C95A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block bc-tech text-[#A0A0A0] mb-1.5">
                  Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-white/15 bg-[#171717] px-3.5 py-2.5 text-[#F5F5F5] focus:border-[#39C95A] focus:outline-none"
                />
              </div>
            </div>

            <div className="text-sm">
              <label htmlFor="contact-subject" className="block bc-tech text-[#A0A0A0] mb-1.5">
                Subject *
              </label>
              <input
                id="contact-subject"
                type="text"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="Topic or inquiry subject"
                className="w-full rounded-md border border-white/15 bg-[#171717] px-3.5 py-2.5 text-[#F5F5F5] focus:border-[#39C95A] focus:outline-none"
              />
            </div>

            <div className="text-sm">
              <label htmlFor="contact-message" className="block bc-tech text-[#A0A0A0] mb-1.5">
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Write your technical question or feedback..."
                className="w-full rounded-md border border-white/15 bg-[#171717] px-3.5 py-2.5 text-[#F5F5F5] focus:border-[#39C95A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-[#39C95A] px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#171717] hover:bg-[#39C95A]/90 transition-colors"
            >
              <Send className="h-4 w-4" />
              Validate Inquiry
            </button>
          </form>

          <div className="lg:col-span-5 rounded-lg border border-white/15 bg-[#171717]/80 backdrop-blur-md p-8 space-y-5">
            <div className="font-display text-lg font-bold text-[#39C95A]">
              Project Channels
            </div>
            <div className="space-y-3 text-sm">
              <ChannelItem icon={Mail} label="Team Email" value={TEAM_LINKS_CONFIG.teamEmail} />
              <ChannelItem
                icon={Github}
                label="GitHub Repository"
                value={TEAM_LINKS_CONFIG.githubUrl}
              />
              <ChannelItem
                icon={Globe}
                label="Social Links"
                value={TEAM_LINKS_CONFIG.socialLinks}
              />
              <ChannelItem
                icon={Presentation}
                label="Presentation Link"
                value={TEAM_LINKS_CONFIG.presentationUrl}
              />
            </div>
            <p className="bc-support border-t border-white/10 pt-4">
              Editable in <code className="text-[#F5F5F5]">src/data/teamConfig.ts</code>.
              Placeholder links display &ldquo;Coming Soon&rdquo; until officially published by Team
              CODE GAVA for WEFO 2026.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const IdentityBox: React.FC<{ label: string; value: string; accent?: boolean }> = ({
  label,
  value,
  accent
}) => (
  <div className="rounded-md border border-white/15 bg-[#1e201f] p-4">
    <div className="text-[11px] text-[#A0A0A0]">{label}</div>
    <div className={`mt-1.5 font-bold ${accent ? 'text-[#39C95A]' : 'text-[#F5F5F5]'}`}>{value}</div>
  </div>
);

const ChannelItem: React.FC<{
  icon: React.FC<{ className?: string }>;
  label: string;
  value: string;
}> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#171717] px-4 py-3">
    <span className="flex items-center gap-2.5 text-[#A0A0A0]">
      <Icon className="h-4 w-4 text-[#39C95A]" />
      {label}
    </span>
    <span className="font-mono text-xs text-[#F5F5F5]">{value}</span>
  </div>
);
