import { motion } from 'framer-motion';
import { ArrowRight, Code2, Globe2, Layers, Smartphone } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/defaults';
import type { SiteSettings } from '../types';
import { WhatsAppIcon } from './SocialIcons';
import { TolvexisLogo } from './TolvexisLogo';

interface HeroProps {
  settings: SiteSettings;
}

const CAPABILITY_ORBITS = [
  {
    icon: Code2,
    label: 'Web Platforms',
    position: 'top-5 left-4 sm:left-6',
    delay: 0.3,
  },
  {
    icon: Smartphone,
    label: 'Mobile Apps',
    position: 'top-14 right-2 sm:right-4',
    delay: 0.45,
  },
  {
    icon: Layers,
    label: 'UI/UX Systems',
    position: 'bottom-14 left-2 sm:left-4',
    delay: 0.6,
  },
  {
    icon: Globe2,
    label: 'Global SEO',
    position: 'bottom-5 right-4 sm:right-6',
    delay: 0.75,
  },
];

export function Hero({ settings }: HeroProps) {
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappGreeting
  );

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24 border-b border-slate-800/70"
    >
      {/* Dynamic Hero Background (compositor-only GPU layers) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hero-grid absolute inset-0 opacity-75" />
        <div
          className="aura-a absolute -top-24 left-[12%] h-[420px] w-[420px] rounded-full blur-[110px]"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.45) 0%, transparent 70%)' }}
        />
        <div
          className="aura-b absolute top-16 right-[8%] h-[460px] w-[460px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.38) 0%, transparent 70%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060A13] to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm font-medium text-blue-400 mb-4 tracking-wide"
            >
              100% Online Software House · Serving Clients Worldwide
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(2.4rem, 4.4vw, 4rem)' }}
            >
              Global Web &amp; App Engineering for{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Ambitious Brands
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-lg sm:text-xl font-medium text-slate-200 tracking-tight"
            >
              {settings.tagline}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-400"
            >
              Tolvexis designs, builds, and maintains high-converting websites, mobile apps,
              e-commerce storefronts, and custom software—delivered by a remote-first engineering
              team with transparent milestones and direct founder oversight.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <a
                href="#packages"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 transition-all duration-200 shadow-[0_0_32px_rgba(59,130,246,0.3)] whitespace-nowrap shrink-0"
              >
                <span>View Packages</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-100 bg-[#0C1222]/90 border border-slate-700/80 hover:border-blue-500/60 hover:bg-[#111930] transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                <span>Chat on WhatsApp</span>
              </a>
            </motion.div>
          </div>

          {/* Right Column: Sleek Animated Orbital Emblem & Architecture Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex items-center justify-center"
          >
            <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center">
              {/* Outer subtle circular grid frame */}
              <div className="absolute inset-2 rounded-full border border-slate-800/80" />
              <div className="orbit-slow absolute inset-6 rounded-full border border-dashed border-blue-500/25">
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_16px_rgba(59,130,246,0.9)]" />
              </div>
              <div className="orbit-slow-reverse absolute inset-16 rounded-full border border-violet-500/25">
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-violet-500 shadow-[0_0_16px_rgba(124,58,237,0.9)]" />
              </div>

              {/* Ambient glow behind center emblem */}
              <div
                className="absolute w-52 h-52 rounded-full blur-[60px] opacity-45"
                style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }}
                aria-hidden="true"
              />

              {/* Center Emblem Card */}
              <div className="gradient-border-card w-44 h-44 sm:w-48 sm:h-48 shadow-2xl shadow-blue-950/50">
                <div className="w-full h-full rounded-[19px] bg-[#080D1A] flex flex-col items-center justify-center gap-2 p-5">
                  <TolvexisLogo variant="lockup" height={94} />
                </div>
              </div>

              {/* Floating Capability Nodes */}
              {CAPABILITY_ORBITS.map((node) => {
                const Icon = node.icon;
                return (
                  <motion.div
                    key={node.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: node.delay, ease: [0.16, 1, 0.3, 1] }}
                    className={`absolute ${node.position} flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0C1222]/95 border border-slate-700/70 backdrop-blur-md shadow-xl`}
                  >
                    <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-100 whitespace-nowrap">
                      {node.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Full-Width Proof Strip below split */}
        <div className="mt-16 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: '100% Online', label: 'Remote-first delivery across time zones' },
            { value: '6 Core Practices', label: 'Web, mobile, UI/UX, e-commerce, SEO & care' },
            { value: '7–10 Days', label: 'Starter website launch turnaround' },
            { value: 'Direct Access', label: 'Work straight with founders & engineers' },
          ].map((item) => (
            <div key={item.value} className="space-y-1">
              <p className="font-display font-semibold text-white text-lg tabular-nums">
                {item.value}
              </p>
              <p className="text-xs sm:text-sm text-slate-400 leading-snug">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
