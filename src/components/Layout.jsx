import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Terminal } from 'lucide-react';
import gsap from 'gsap';

const NAV_LINKS = [
  { to: '/', label: 'Editor' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/common-bugs', label: 'Common Bugs' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
];

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !mainRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }
      );
    }, mainRef);

    return () => ctx.revert();
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D12] bg-mission-grid text-[#F1F5F9]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0D12]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 font-display font-bold text-lg tracking-tight text-[#F1F5F9] hover:text-[#4ADE80] transition-colors"
          >
            <span className="w-8 h-8 rounded-lg bg-[#131722] border border-white/15 flex items-center justify-center text-[#4ADE80]">
              <Terminal className="w-4 h-4" />
            </span>
            <span>BugBoundary</span>
          </NavLink>

          {/* Desktop Nav */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#131722] text-[#4ADE80] border border-[#4ADE80]/30'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/5'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-white/10 text-[#94A3B8] hover:text-[#F1F5F9]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-white/10 bg-[#0B0D12] px-4 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#131722] text-[#4ADE80] border border-[#4ADE80]/30'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/5'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main ref={mainRef} className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0B0D12]/80 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>
            <span className="font-display font-semibold text-[#F1F5F9]">BugBoundary</span> — Free
            beginner-friendly bug hunter. No sign-up required.
          </p>
          <div className="flex items-center gap-4">
            <NavLink to="/how-it-works" className="hover:text-[#F1F5F9] transition-colors">
              How It Works
            </NavLink>
            <NavLink to="/common-bugs" className="hover:text-[#F1F5F9] transition-colors">
              Common Bugs
            </NavLink>
            <NavLink to="/faq" className="hover:text-[#F1F5F9] transition-colors">
              FAQ
            </NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
