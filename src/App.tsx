import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/navigation/Footer';
import { AnimatedBrandBackground } from './components/background/AnimatedBrandBackground';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const HowItWorks = lazy(() =>
  import('./pages/HowItWorks').then((m) => ({ default: m.HowItWorks }))
);
const LiveSimulation = lazy(() =>
  import('./pages/LiveSimulation').then((m) => ({ default: m.LiveSimulation }))
);
const SmartPlanner = lazy(() =>
  import('./pages/SmartPlanner').then((m) => ({ default: m.SmartPlanner }))
);
const Game = lazy(() => import('./pages/Game').then((m) => ({ default: m.Game })));
const Impact = lazy(() => import('./pages/Impact').then((m) => ({ default: m.Impact })));
const Research = lazy(() => import('./pages/Research').then((m) => ({ default: m.Research })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#171717]">
    <div className="h-10 w-10 rounded-full border-2 border-[#39C95A]/30 border-t-[#39C95A] animate-spin" />
    <span className="bc-tech uppercase text-[#39C95A]">Loading BoardCharge Experience</span>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/live-journey" element={<LiveSimulation />} />
            <Route path="/smart-planner" element={<SmartPlanner />} />
            <Route path="/game" element={<Game />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/research" element={<Research />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="relative flex min-h-screen flex-col bg-[#171717] text-[#F5F5F5]">
        <AnimatedBrandBackground />
        <Navbar />
        <main className="relative z-10 flex-1">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
