import { Mail } from 'lucide-react';
import { normalizeUrl } from '../lib/defaults';
import type { SiteSettings } from '../types';
import { SOCIAL_META, SOCIAL_ORDER, SocialIcon } from './SocialIcons';
import { TolvexisLogo } from './TolvexisLogo';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="bg-[#04070E] border-t border-slate-800/80 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800/70">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <a href="#home" className="inline-block" aria-label={settings.brandName}>
              <TolvexisLogo variant="lockup" height={64} />
            </a>
            <p className="text-sm font-medium text-slate-200">{settings.tagline}</p>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              A 100% online web solutions software house building websites, mobile apps, UI/UX
              systems, e-commerce platforms, and custom software for global clients.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-white tracking-wide">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { label: 'Home', href: '#home' },
                { label: 'Services', href: '#services' },
                { label: 'Packages', href: '#packages' },
                { label: 'CEO Message', href: '#ceo' },
                { label: 'Careers', href: '#careers' },
                { label: 'Contact', href: '#contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Contact & Socials */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold text-white tracking-wide">Connect</h3>
            <a
              href={`mailto:${settings.officialEmail}`}
              className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-blue-400 transition-colors break-all"
            >
              <Mail className="w-4 h-4 shrink-0 text-blue-400" />
              <span>{settings.officialEmail}</span>
            </a>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {SOCIAL_ORDER.filter((key) => settings.socials[key].enabled).map((platform) => {
                const meta = SOCIAL_META[platform];
                const url = normalizeUrl(settings.socials[platform].url);
                if (url) {
                  return (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={meta.label}
                      title={meta.label}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0C1222] border border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/50 transition-colors"
                    >
                      <SocialIcon platform={platform} className="w-4 h-4" />
                    </a>
                  );
                }
                return (
                  <span
                    key={platform}
                    title={`${meta.label} (coming soon)`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#080D1A] border border-slate-800/70 text-slate-600"
                  >
                    <SocialIcon platform={platform} className="w-4 h-4" />
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Tolvexis. All rights reserved.</p>
          <p>{settings.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
