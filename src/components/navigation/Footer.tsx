import React from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="relative z-10 border-t border-white/10 bg-[#141515]/90 backdrop-blur-md text-[#A0A0A0]">
    <div className="bc-container py-16">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <Zap className="h-5 w-5 text-[#39C95A]" />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#F5F5F5]">
              BOARD<span className="text-[#39C95A]">CHARGE</span>
            </span>
          </div>
          <p className="bc-support max-w-md">
            THE BUS CHARGES WHILE PASSENGERS BOARD. A proposed route-aware hybrid energy management
            system for electric buses operating on hilly and monsoon-affected roads in Kerala.
          </p>
          <p className="bc-tech text-[#39C95A] uppercase">
            Conceptual Engineering Simulation — Not Commercially Deployed
          </p>
        </div>

        <div className="md:col-span-4 space-y-3">
          <div className="bc-tech uppercase text-[#F5F5F5]">Platform Sections</div>
          <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
            <Link to="/" className="hover:text-[#39C95A] transition-colors">Home</Link>
            <Link to="/how-it-works" className="hover:text-[#39C95A] transition-colors">How It Works</Link>
            <Link to="/live-journey" className="hover:text-[#39C95A] transition-colors">Live Journey</Link>
            <Link to="/smart-planner" className="hover:text-[#39C95A] transition-colors">Smart Planner</Link>
            <Link to="/game" className="hover:text-[#39C95A] transition-colors">3D Driving Game</Link>
            <Link to="/impact" className="hover:text-[#39C95A] transition-colors">Impact</Link>
            <Link to="/research" className="hover:text-[#39C95A] transition-colors">Research Paper</Link>
            <Link to="/contact" className="hover:text-[#39C95A] transition-colors">Contact</Link>
          </div>
        </div>

        <div className="md:col-span-3 space-y-3">
          <div className="bc-tech uppercase text-[#F5F5F5]">WEFO 2026 Hackathon</div>
          <p className="text-sm text-[#A0A0A0]">Challenge 2 — Resource Use and Circular Economy</p>
          <p className="font-display text-base font-bold text-[#F5F5F5]">Team CODE GAVA</p>
          <p className="text-sm text-[#A0A0A0] leading-relaxed">
            Abel T Sunil · Ajin Krishna J · Vishnu Narayanan K · Gokul KG
          </p>
        </div>
      </div>

      <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <span>© 2026 Team CODE GAVA — BoardCharge Engineering Concept</span>
        <span className="bc-tech text-[#A0A0A0]">
          Palette: #171717 · #39C95A · #A31C1B
        </span>
      </div>
    </div>
  </footer>
);
