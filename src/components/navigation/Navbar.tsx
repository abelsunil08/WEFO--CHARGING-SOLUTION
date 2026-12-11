import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, Zap } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Live Journey', path: '/live-journey' },
  { label: 'Smart Planner', path: '/smart-planner' },
  { label: 'Game', path: '/game' },
  { label: 'Impact', path: '/impact' },
  { label: 'Research', path: '/research' },
  { label: 'Contact', path: '/contact' }
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#171717]/90 backdrop-blur-xl border-b border-[#39C95A]/15 shadow-lg shadow-black/40">
      <div className="bc-container flex items-center justify-between h-20">
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#39C95A]/55 bg-[#171717]/90 group-hover:bg-[#39C95A]/20 group-hover:shadow-[0_0_16px_rgba(57,201,90,0.35)] transition-all duration-300">
            <Zap className="h-5 w-5 text-[#39C95A]" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#F5F5F5]">
              BOARD<span className="text-[#39C95A]">CHARGE</span>
            </span>
            <span className="block font-mono text-[11px] tracking-[0.14em] text-[#A0A0A0]">
              CODE GAVA · WEFO 2026
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-2 xl:gap-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative px-3.5 py-2 rounded-md font-display text-[14px] font-semibold tracking-wide transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'text-[#39C95A] bg-[#39C95A]/10'
                    : 'text-[#E5E5E5] hover:text-[#39C95A] hover:bg-[#39C95A]/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#39C95A] shadow-[0_0_12px_rgba(57,201,90,0.75)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden rounded-md border border-white/15 bg-[#1e201f] p-2.5 text-[#F5F5F5] hover:border-[#39C95A]/50"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#171717] px-6 py-5">
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-md px-4 py-3 font-display text-sm font-semibold ${
                    isActive
                      ? 'bg-[#39C95A]/15 text-[#39C95A] border-l-2 border-[#39C95A]'
                      : 'text-[#F5F5F5]/90 hover:bg-[#1e201f]'
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
