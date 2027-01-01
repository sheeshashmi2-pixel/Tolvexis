import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TolvexisLogo } from './TolvexisLogo';

interface NavbarProps {
  brandName: string;
  topOffset?: number;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Packages', href: '#packages' },
  { label: 'CEO', href: '#ceo' },
  { label: 'Careers', href: '#careers' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ brandName, topOffset = 0 }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header
      style={{ top: topOffset }}
      className={`fixed inset-x-0 z-50 h-16 transition-[background-color,border-color,top] duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#060A13]/85 backdrop-blur-xl border-b border-slate-800/80'
          : 'bg-[#060A13]/40 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand mark + wordmark */}
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <TolvexisLogo variant="mark" height={28} />
          <span className="font-display">{brandName}</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
              <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-200 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#packages"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 transition-all duration-200 whitespace-nowrap shrink-0 shadow-[0_0_24px_rgba(59,130,246,0.28)]"
          >
            Get Started
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-800 text-slate-200 hover:text-white hover:border-slate-700 transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#060A13]/98 backdrop-blur-xl border-b border-slate-800 px-5 pt-4 pb-6">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-base font-medium text-slate-200 hover:text-white border-b border-slate-800/60 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <a
            href="#packages"
            onClick={() => setMobileOpen(false)}
            className="mt-5 w-full inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600"
          >
            Get Started
          </a>
        </div>
      )}
    </header>
  );
}
